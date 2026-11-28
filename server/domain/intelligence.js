function trend(current, hourly) {
  if (current == null || hourly.length < 3) return { available: false, reason: 'Insufficient hourly forecast data.' };
  const target = hourly[Math.min(2, hourly.length - 1)].temperature;
  if (target == null) return { available: false, reason: 'Temperature data is unavailable.' };
  const delta = target - current;
  return { available: true, direction: Math.abs(delta) < 1 ? 'stable' : delta > 0 ? 'rising' : 'falling', magnitude: Math.round(Math.abs(delta) * 10) / 10, confidence: hourly.length >= 12 ? 'high' : 'medium', nextThreeHoursChange: Math.round(delta * 10) / 10 };
}

function rainInsight(hourly) {
  const candidates = hourly.filter((hour) => (hour.precipitation?.probability || 0) >= 30);
  if (!candidates.length) return { available: hourly.length > 0, expected: false, probability: hourly.length ? Math.max(...hourly.map((hour) => hour.precipitation?.probability || 0)) : null };
  const peak = candidates.reduce((best, item) => (item.precipitation.probability > best.precipitation.probability ? item : best));
  const probability = peak.precipitation.probability;
  return { available: true, expected: true, probability, start: candidates[0].timestamp, peak: peak.timestamp, severity: probability >= 70 ? 'high' : probability >= 50 ? 'moderate' : 'low' };
}

function windInsight(currentWind, hourly) {
  const speeds = hourly.map((hour) => hour.wind?.speed).filter((speed) => speed != null);
  if (!speeds.length) return { available: currentWind?.speed != null, current: currentWind?.speed ?? null, maximum: currentWind?.speed ?? null };
  const maximum = Math.max(currentWind?.speed || 0, ...speeds);
  return { available: true, current: currentWind?.speed ?? null, maximum, notable: maximum >= 10, peak: hourly.find((hour) => hour.wind?.speed === maximum)?.timestamp ?? null };
}

function activityWindows(weather, airQuality) {
  if (!weather.hourly.available) return { available: false, reason: 'Hourly forecast data is unavailable.', windows: [] };
  const periods = [{ label: 'morning', start: 6, end: 11 }, { label: 'afternoon', start: 12, end: 17 }, { label: 'evening', start: 18, end: 22 }];
  const offset = weather.timezone.offsetSeconds || 0;
  const windows = periods.map((period) => {
    const hours = weather.hourly.items.filter((hour) => { const local = new Date((hour.timestamp + offset) * 1000).getUTCHours(); return local >= period.start && local <= period.end; });
    if (!hours.length) return { period: period.label, available: false };
    const rain = Math.max(...hours.map((hour) => hour.precipitation?.probability || 0));
    const wind = Math.max(...hours.map((hour) => hour.wind?.speed || 0));
    const uv = Math.max(...hours.map((hour) => hour.uvIndex || 0));
    const reasons = [];
    if (rain >= 50) reasons.push('rain is likely'); if (wind >= 10) reasons.push('winds may be strong'); if (uv >= 6) reasons.push('UV is elevated'); if (airQuality?.aqi >= 4) reasons.push('air quality is poor');
    return { period: period.label, available: true, rating: reasons.length ? 'caution' : 'good', reason: reasons.length ? reasons.join(', ') : 'conditions look suitable for outdoor plans', conditions: { rainProbability: rain, maxWind: wind, maxUv: uv } };
  });
  return { available: true, windows };
}

function recommendations(weather, airQuality, rain, tempTrend) {
  const current = weather.current;
  if (!current) return [];
  const items = [];
  if (rain.expected) items.push({ type: 'umbrella', priority: rain.severity === 'high' ? 'high' : 'medium', text: `Rain is most likely around ${new Date((rain.peak + weather.timezone.offsetSeconds) * 1000).toLocaleTimeString('en-US', { hour: 'numeric', timeZone: 'UTC' })}; carry an umbrella.` });
  if (current.temperature <= 10) items.push({ type: 'jacket', priority: 'medium', text: 'A warm layer or jacket will be useful outdoors.' });
  if (current.temperature >= 32 || current.feelsLike >= 34) items.push({ type: 'hydration', priority: 'high', text: 'Warm conditions: bring water and pace outdoor activity.' });
  if (current.uvIndex >= 6) items.push({ type: 'sunscreen', priority: 'medium', text: 'UV is elevated; use sunscreen and seek shade when possible.' });
  if (airQuality?.aqi >= 4) items.push({ type: 'air-quality', priority: 'high', text: 'Air quality is poor; sensitive people should limit prolonged outdoor exertion.' });
  if (current.wind?.speed >= 10) items.push({ type: 'wind', priority: 'medium', text: 'Strong wind can affect cycling and lightweight outdoor gear.' });
  if (tempTrend.available && tempTrend.direction === 'falling' && tempTrend.magnitude >= 4) items.push({ type: 'commute', priority: 'low', text: 'Temperatures are dropping noticeably; plan an extra layer for the return trip.' });
  return items.slice(0, 5);
}

function narrative(weather, activity, rain, tempTrend) {
  const current = weather.current;
  if (!current) return { available: false };
  const summary = `${Math.round(current.temperature)}°C and ${current.condition.toLowerCase()} right now${rain.expected ? ', with rain chances increasing later' : ''}.`;
  const highlights = [rain.expected ? `${rain.probability}% peak rain chance.` : 'No meaningful rain signal in the available forecast.', tempTrend.available ? `Temperatures are ${tempTrend.direction}.` : null].filter(Boolean);
  const bestOutdoorWindow = activity.windows?.find((window) => window.rating === 'good') || null;
  return { available: true, summary, highlights, changes: tempTrend.available ? [{ type: 'temperature', ...tempTrend }] : [], bestOutdoorWindow, rainWindow: rain.expected ? { start: rain.start, peak: rain.peak, severity: rain.severity } : null };
}

function buildIntelligence(weather, airQuality) {
  const hourly = weather.hourly.items || [];
  const temperatureTrend = trend(weather.current?.temperature, hourly);
  const rain = rainInsight(hourly);
  const wind = windInsight(weather.current?.wind, hourly);
  const activity = activityWindows(weather, airQuality);
  const heatCold = weather.current ? { available: true, condition: weather.current.temperature >= 32 ? 'hot' : weather.current.temperature <= 5 ? 'cold' : 'moderate' } : { available: false };
  return { temperatureTrend, rainInsight: rain, windInsight: wind, heatColdInsight: heatCold, outdoorActivity: activity, recommendations: recommendations(weather, airQuality, rain, temperatureTrend), weatherNarrative: narrative(weather, activity, rain, temperatureTrend) };
}

module.exports = { buildIntelligence, trend, rainInsight };
