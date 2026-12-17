const DEFAULT_DATA_URL = 'https://cdn.airupt.dev/gtav/map/v5/';
const DEFAULT_HOUR = 13.5;
const DEFAULT_WEATHER = 'EXTRASUNNY';

export function parseHour(value) {
  if (!value) return DEFAULT_HOUR;
  const [h, m = '0'] = value.split(':');
  const hour = Number(h) + Number(m) / 60;
  return Number.isFinite(hour) ? hour : DEFAULT_HOUR;
}

export function readConfig(search = location.search, base = location.href) {
  const params = new URLSearchParams(search);
  return {
    dataUrl: new URL(params.get('data') || import.meta.env.VITE_MAP_URL || DEFAULT_DATA_URL, base).href,
    hour: parseHour(params.get('time')),
    weather: (params.get('weather') || DEFAULT_WEATHER).toUpperCase(),
    shadows: params.get('shadows') !== '0',
    capture: params.has('capture'),
  };
}
