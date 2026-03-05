/**
 * Outfit recommendation engine
 */

export function getOutfitRecommendation(weather) {
  if (!weather?.current) return [];

  const { temp, humidity, wind_speed, weather: conditions, uvi } = weather.current;
  const hourly = weather.hourly || [];
  const pop = hourly.length > 0
    ? Math.max(...hourly.slice(0, 12).map((h) => h.pop || 0))
    : 0;

  const recommendations = [];

  // Temperature-based
  if (temp < 0) {
    recommendations.push({
      icon: '🧥',
      text: 'Heavy winter coat, gloves, and a scarf — it\'s freezing out there!',
      priority: 'high',
    });
  } else if (temp < 10) {
    recommendations.push({
      icon: '🧥',
      text: 'Wear a warm jacket and consider layering up.',
      priority: 'medium',
    });
  } else if (temp < 15) {
    recommendations.push({
      icon: '🧥',
      text: 'A light jacket or hoodie would be ideal today.',
      priority: 'low',
    });
  } else if (temp > 35) {
    recommendations.push({
      icon: '🩳',
      text: 'Extreme heat! Light, loose clothing and stay hydrated.',
      priority: 'high',
    });
  } else if (temp > 28) {
    recommendations.push({
      icon: '👕',
      text: 'Light breathable clothing recommended — it\'s warm out.',
      priority: 'low',
    });
  }

  // Rain
  if (pop > 0.5) {
    recommendations.push({
      icon: '☂️',
      text: `${Math.round(pop * 100)}% chance of rain — carry an umbrella!`,
      priority: 'high',
    });
  } else if (pop > 0.3) {
    recommendations.push({
      icon: '🌂',
      text: 'Slight chance of rain — an umbrella might come in handy.',
      priority: 'low',
    });
  }

  // UV
  if (uvi > 7) {
    recommendations.push({
      icon: '🧴',
      text: `UV index is ${Math.round(uvi)} — apply sunscreen and wear sunglasses!`,
      priority: 'high',
    });
  } else if (uvi > 4) {
    recommendations.push({
      icon: '🕶️',
      text: 'Moderate UV — sunglasses recommended.',
      priority: 'medium',
    });
  }

  // Wind
  if (wind_speed > 10) {
    recommendations.push({
      icon: '💨',
      text: 'Strong winds today — secure loose items and brace yourself.',
      priority: 'medium',
    });
  }

  // Humidity
  if (humidity > 80 && temp > 25) {
    recommendations.push({
      icon: '💧',
      text: 'High humidity — moisture-wicking fabrics are your friend.',
      priority: 'low',
    });
  }

  // Snow
  const isSnow = conditions?.some((c) => c.id >= 600 && c.id < 700);
  if (isSnow) {
    recommendations.push({
      icon: '🥾',
      text: 'Snow expected — waterproof boots and warm layers!',
      priority: 'high',
    });
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return recommendations.slice(0, 4); // max 4 recommendations
}

/**
 * Get a general weather summary sentence
 */
export function getWeatherSummary(weather) {
  if (!weather?.current) return '';

  const { temp, weather: conditions } = weather.current;
  const desc = conditions?.[0]?.description || 'clear';
  const hourly = weather.hourly || [];
  const maxPop = hourly.length > 0
    ? Math.max(...hourly.slice(0, 12).map((h) => h.pop || 0))
    : 0;

  let summary = `Currently ${Math.round(temp)}° with ${desc}.`;

  if (maxPop > 0.5) {
    summary += ` Expect rain later with ${Math.round(maxPop * 100)}% probability.`;
  }

  return summary;
}
