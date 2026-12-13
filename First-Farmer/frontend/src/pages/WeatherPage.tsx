import React, { useEffect, useState } from 'react';
import {
  CloudSun,
  Search,
  Droplet,
  Wind,
  Thermometer,
  CloudRain,
  Info,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from '../locales';
import { api } from '../services/api';
import { WeatherData } from '../types';
import { PageBanner } from '../components/ui/PageBanner';
import { WeatherAtmosphereShader } from '../components/shaders/WeatherAtmosphereShader';

export const WeatherPage: React.FC = () => {
  const { t } = useTranslation();

  const [locationInput, setLocationInput] = useState('Coimbatore');
  const [activeLocation, setActiveLocation] = useState('Coimbatore');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  fetchWeather(activeLocation);
  }, [activeLocation]);

  const fetchWeather = async (loc: string) => {
  try {
  setLoading(true);
  setError(null);
  const data = await api.getCached<WeatherData>(`/weather?location=${encodeURIComponent(loc)}`, 300_000);
  setWeather(data);
  } catch (err: any) {
  setError(err.detail || 'Could not fetch weather data for the specified location.');
  } finally {
  setLoading(false);
  }
  };

  const handleSearch = (e: React.FormEvent) => {
  e.preventDefault();
  if (locationInput.trim()) {
  setActiveLocation(locationInput.trim());
  }
  };

  const popularLocations = ['Coimbatore', 'Madurai', 'Bengaluru', 'Pune', 'Ludhiana', 'Varanasi'];

  return (
  <div className="space-y-8 pb-8">
  <PageBanner
  badge="Agro-Meteorological Advisory"
  title={t.weather}
  description="Track ambient temperature, relative humidity, wind velocity, and rainfall patterns to schedule foliar spraying, sowing, and irrigation."
  icon={CloudSun}
  preset="teal"
  />

  {/* Location Search Bar */}
  <div className="glass-surface p-5 rounded-3xl space-y-3">
  <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
  <div className="relative flex-1">
  <Search className="w-5 h-5 text-monsoon-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  <input
  type="text"
  value={locationInput}
  onChange={(e) => setLocationInput(e.target.value)}
  placeholder="Enter agricultural district or city (e.g. Coimbatore, Ludhiana, Pune)..."
  className="agri-input pl-11"
  />
  </div>
  <button
  type="submit"
  className="px-6 py-2.5 btn-canopy text-sm"
  >
  Check Weather
  </button>
  </form>

  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
  <span className="text-agri-muted font-bold">Quick Locations:</span>
  {popularLocations.map((loc) => (
  <button
  key={loc}
  type="button"
  onClick={() => {
  setLocationInput(loc);
  setActiveLocation(loc);
  }}
  className={`px-3 py-1 rounded-full font-bold transition-all ${
  activeLocation === loc
  ? 'bg-monsoon-600 text-white shadow-xs'
  : 'bg-monsoon-100/80 hover:bg-monsoon-200 text-monsoon-700'
  }`}
  >
  {loc}
  </button>
  ))}
  </div>
  </div>

  {/* Error Banner */}
  {error && (
  <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-agri-error">
  {error}
  </div>
  )}

  {/* Weather Content */}
  {loading ? (
  <div className="flex items-center justify-center min-h-[40vh]">
  <div className="animate-spin rounded-full h-11 w-11 border-4 border-monsoon-200 border-t-monsoon-600" />
  </div>
  ) : weather ? (
  <div className="space-y-6">
  {weather.is_sample_data && (
  <div className="p-4 bg-harvest-50 border border-harvest-200 rounded-2xl flex items-start space-x-3 text-xs text-harvest-700">
  <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-harvest-600" />
  <div>
  <p className="font-extrabold">Sample Educational Weather Mode Active</p>
  <p className="mt-0.5 text-agri-text">
  {weather.notice_message ||
  'OpenWeather API key is not configured in backend/.env. Displaying realistic educational simulation data to illustrate agricultural impacts.'}
  </p>
  </div>
  </div>
  )}

  {/* Atmospheric Shader Hero Weather Card */}
  <div className="glass-surface rounded-3xl overflow-hidden shadow-botanical-lg">
  <div className="relative p-6 sm:p-8 text-white overflow-hidden">
  <div className="absolute inset-0">
  <WeatherAtmosphereShader
  condition={weather.condition}
  temperature={weather.temperature}
  />
  </div>
  <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/25 to-transparent pointer-events-none" />

  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
  <div>
  <span className="text-[11px] font-extrabold uppercase tracking-wider text-harvest-200 bg-white/15 px-3 py-1 rounded-full border border-white/25">
  Live Atmospheric Shader • Current Agro-Weather
  </span>
  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-3">
  {weather.location}, {weather.country}
  </h2>
  <p className="text-xs text-white/80 mt-1 flex items-center space-x-2">
  <span>Provider: {weather.provider}</span>
  <span>•</span>
  <span>Updated: {weather.updated_at}</span>
  </p>
  </div>

  <div className="text-left md:text-right bg-white/15 border border-white/20 px-5 py-4 rounded-2xl">
  <div className="text-4xl sm:text-5xl font-black text-white drop-shadow-sm">
  {Math.round(weather.temperature)}°C
  </div>
  <span className="text-xs font-bold text-harvest-200 block mt-0.5">
  Feels like {Math.round(weather.feels_like)}°C • {weather.condition}
  </span>
  </div>
  </div>
  </div>

  {/* Metrics Grid */}
  <div className="p-6 sm:p-8 space-y-6">
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
  <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200/80">
  <div className="flex items-center space-x-1.5 text-xs text-sky-800 font-extrabold mb-1">
  <Droplet className="w-4 h-4 text-sky-600" />
  <span>Humidity</span>
  </div>
  <div className="text-2xl font-black text-agri-text">{weather.humidity}%</div>
  <span className="text-[10px] text-agri-muted">Relative humidity</span>
  </div>

  <div className="p-4 rounded-2xl bg-monsoon-50/80 border border-monsoon-200/80">
  <div className="flex items-center space-x-1.5 text-xs text-monsoon-700 font-extrabold mb-1">
  <Wind className="w-4 h-4 text-monsoon-600" />
  <span>Wind Speed</span>
  </div>
  <div className="text-2xl font-black text-agri-text">{weather.wind_speed} km/h</div>
  <span className="text-[10px] text-agri-muted">
  {weather.wind_speed > 15 ? 'Breezy (Avoid sprays)' : 'Calm / Gentle'}
  </span>
  </div>

  <div className="p-4 rounded-2xl bg-canopy-50/80 border border-canopy-200/80">
  <div className="flex items-center space-x-1.5 text-xs text-canopy-800 font-extrabold mb-1">
  <CloudRain className="w-4 h-4 text-canopy-600" />
  <span>Precipitation</span>
  </div>
  <div className="text-2xl font-black text-agri-text">{weather.precipitation} mm</div>
  <span className="text-[10px] text-agri-muted">Rainfall accumulation</span>
  </div>

  <div className="p-4 rounded-2xl bg-harvest-50/80 border border-harvest-200/80">
  <div className="flex items-center space-x-1.5 text-xs text-harvest-700 font-extrabold mb-1">
  <Thermometer className="w-4 h-4 text-harvest-600" />
  <span>Thermal Index</span>
  </div>
  <div className="text-2xl font-black text-agri-text">{weather.temperature}°C</div>
  <span className="text-[10px] text-agri-muted">Evapotranspiration rate</span>
  </div>
  </div>

  {/* Field Advisory */}
  <div className="space-y-2">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <Sparkles className="w-4 h-4 text-canopy-600" />
  <span>Agricultural Field Advisory</span>
  </h3>
  <div className="p-4 bg-gradient-to-r from-canopy-50 to-monsoon-50 rounded-2xl border border-canopy-200 text-xs text-agri-text leading-relaxed">
  {weather.agricultural_advisory}
  </div>
  </div>
  </div>
  </div>

  {/* 5-Step Forecast */}
  {weather.forecast && weather.forecast.length > 0 && (
  <div className="glass-surface rounded-3xl p-6 sm:p-8 space-y-4">
  <h3 className="font-display text-lg font-bold text-agri-text flex items-center space-x-2">
  <Calendar className="w-5 h-5 text-monsoon-600" />
  <span>Upcoming Agro-Forecast Periods</span>
  </h3>

  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
  {weather.forecast.map((fc, idx) => (
  <div
  key={idx}
  className="p-4 rounded-2xl bg-gradient-to-b from-white to-monsoon-50/60 border border-agri-border text-center space-y-1.5 shadow-xs hover:border-monsoon-400 transition-colors"
  >
  <span className="text-[11px] font-extrabold text-agri-muted block">{fc.time}</span>
  <span className="text-2xl font-black text-gradient-canopy block">
  {Math.round(fc.temperature)}°C
  </span>
  <span className="text-xs font-bold text-monsoon-700 block">{fc.condition}</span>
  <div className="text-[10px] text-agri-muted pt-1.5 border-t border-agri-border/70">
  <p>Hum: {fc.humidity}%</p>
  {fc.rainfall_prob !== undefined && <p>Rain: {fc.rainfall_prob}%</p>}
  </div>
  </div>
  ))}
  </div>
  </div>
  )}
  </div>
  ) : null}
  </div>
  );
};
