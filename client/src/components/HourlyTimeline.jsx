import { memo, useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { formatHour, formatTemp, getWeatherIconUrl } from '../utils/weather';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip);

function HourlyTimeline({ hourly, timezoneOffset = 0 }) {
  if (!hourly || hourly.length === 0) return null;

  const hours = hourly.slice(0, 24);

  const labels = hours.map((h) => formatHour(h.dt, timezoneOffset));
  const temps = hours.map((h) => Math.round(h.temp));
  const pops = hours.map((h) => Math.round((h.pop || 0) * 100));

  const tempData = {
    labels,
    datasets: [
      {
        data: temps,
        borderColor: '#3391ff',
        backgroundColor: (ctx) => {
          const chart = ctx.chart;
          const { ctx: canvasCtx, chartArea } = chart;
          if (!chartArea) return 'rgba(51,145,255,0.1)';
          const gradient = canvasCtx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(51,145,255,0.3)');
          gradient.addColorStop(1, 'rgba(51,145,255,0.02)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#3391ff',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 2,
        borderWidth: 2,
      },
    ],
  };

  const tempOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      tooltip: {
        backgroundColor: 'rgba(10,14,26,0.9)',
        borderColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1,
        titleColor: '#ffffff',
        bodyColor: '#8ecdff',
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
        callbacks: {
          title: (items) => items[0].label,
          label: (item) => `${formatTemp(item.raw)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 10 }, maxTicksLimit: 12 },
        border: { display: false },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: {
          color: 'rgba(255,255,255,0.4)',
          font: { size: 10 },
          callback: (v) => `${v}°`,
        },
        border: { display: false },
      },
    },
  };

  const popData = {
    labels,
    datasets: [
      {
        data: pops,
        backgroundColor: 'rgba(96,165,250,0.4)',
        borderColor: 'rgba(96,165,250,0.6)',
        borderWidth: 1,
        borderRadius: 4,
        barThickness: 8,
      },
    ],
  };

  const popOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        backgroundColor: 'rgba(10,14,26,0.9)',
        borderColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        displayColors: false,
        callbacks: {
          label: (item) => `${item.raw}% precipitation`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { display: false },
        border: { display: false },
      },
      y: {
        max: 100,
        grid: { color: 'rgba(255,255,255,0.03)' },
        ticks: {
          color: 'rgba(255,255,255,0.3)',
          font: { size: 9 },
          callback: (v) => `${v}%`,
          stepSize: 50,
        },
        border: { display: false },
      },
    },
  };

  // Horizontal scrollable icons row
  const scrollRef = useRef(null);

  return (
    <div className="animate-slide-up">
      <h3 className="text-white/60 text-sm font-medium tracking-wide uppercase mb-4">
        Hourly Forecast
      </h3>

      {/* Scrollable hourly icons */}
      <div ref={scrollRef} className="horizontal-scroll mb-4">
        {hours.filter((_, i) => i % 2 === 0).map((h) => (
          <div key={h.dt} className="glass-card px-3 py-2 text-center min-w-[72px]">
            <div className="text-xs text-white/50">{formatHour(h.dt, timezoneOffset)}</div>
            <img
              src={getWeatherIconUrl(h.weather[0]?.icon || '01d')}
              alt=""
              className="w-8 h-8 mx-auto"
              loading="lazy"
            />
            <div className="text-sm font-semibold text-white">{formatTemp(h.temp)}</div>
          </div>
        ))}
      </div>

      {/* Temperature chart */}
      <div className="glass-card p-4">
        <div className="text-xs text-white/40 mb-2">Temperature</div>
        <div className="h-40">
          <Line data={tempData} options={tempOptions} />
        </div>

        <div className="text-xs text-white/40 mt-4 mb-2">Precipitation Probability</div>
        <div className="h-20">
          <Bar data={popData} options={popOptions} />
        </div>
      </div>
    </div>
  );
}

export default memo(HourlyTimeline);
