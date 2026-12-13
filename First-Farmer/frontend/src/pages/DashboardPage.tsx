import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Sparkles,
  BookOpen,
  CloudSun,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  TrendingUp,
  Wind,
  Droplets,
  PackageCheck,
  ArrowUpRight,
  Gauge,
  Leaf,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../locales';
import { api } from '../services/api';
import { Crop, DashboardStats, Bookmark as BookmarkType, WeatherData, CropProduct } from '../types';
import { PageBanner } from '../components/ui/PageBanner';
import { WeatherAtmosphereShader } from '../components/shaders/WeatherAtmosphereShader';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useTranslation();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [products, setProducts] = useState<CropProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const fetchDashboardData = async () => {
  try {
  const [statsData, cropsData, bmarksData, weatherData, prodsData] = await Promise.all([
  api.get<DashboardStats>('/progress/stats'),
  api.getCached<Crop[]>('/crops'),
  api.get<BookmarkType[]>('/bookmarks').catch(() => []),
  api.getCached<WeatherData>('/weather?location=Coimbatore', 300_000).catch(() => null),
  api.getCached<CropProduct[]>('/products').catch(() => []),
  ]);

  setStats(statsData);
  setCrops(cropsData);
  setBookmarks(bmarksData);
  setWeather(weatherData);
  setProducts(prodsData.slice(0, 3));
  } catch (err) {
  console.error('Error fetching dashboard info', err);
  } finally {
  setLoading(false);
  }
  };

  fetchDashboardData();
  }, []);

  const chartData = [
  { name: 'Library Crops', count: stats?.total_crops_in_library || 10, color: '#158c4d' },
  { name: 'Saved Crops', count: stats?.saved_crops_count || 0, color: '#0d9488' },
  { name: 'Completed', count: stats?.completed_modules_count || 0, color: '#22ae62' },
  { name: 'In Progress', count: stats?.in_progress_modules_count || 0, color: '#f59e0b' },
  ];

  const metrics = [
  {
  label: t.cropsAvailable,
  value: stats?.total_crops_in_library || crops.length,
  sub: 'Verified agro-climatic guides',
  icon: BookOpen,
  accent: '#158c4d',
  accent2: '#0d9488',
  soft: 'from-canopy-50 to-jade-50',
  trend: '+2 this term',
  },
  {
  label: t.savedCrops,
  value: stats?.saved_crops_count || bookmarks.length,
  sub: 'Saved for active study',
  icon: Bookmark,
  accent: '#0e9084',
  accent2: '#0284c7',
  soft: 'from-monsoon-50 to-sky-50',
  trend: 'Personal library',
  },
  {
  label: t.completedModules,
  value: stats?.completed_modules_count || 0,
  sub: 'Mastered learning modules',
  icon: CheckCircle2,
  accent: '#d97706',
  accent2: '#ea580c',
  soft: 'from-harvest-50 to-terracotta-50',
  trend: 'Field ready',
  },
  {
  label: t.overallProgress,
  value: `${stats?.overall_progress_percentage || 0}%`,
  sub: 'Curriculum completion',
  icon: TrendingUp,
  accent: '#7e22ce',
  accent2: '#4f46e5',
  soft: 'from-plum-50 to-indigo-50',
  trend: 'Keep growing',
  progress: stats?.overall_progress_percentage || 0,
  },
  ];

  if (loading) {
  return (
  <div className="flex min-h-[60vh] items-center justify-center">
  <div className="flex flex-col items-center gap-3">
  <div className="relative flex h-14 w-14 items-center justify-center">
  <div className="absolute inset-0 rounded-full border-4 border-canopy-100" />
  <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-canopy-600" />
  <Sprout className="h-5 w-5 text-canopy-600" />
  </div>
  <p className="text-xs font-bold uppercase tracking-[0.16em] text-agri-muted">Loading your field dashboard…</p>
  </div>
  </div>
  );
  }

  return (
  <div className="space-y-7 pb-8">
  <PageBanner
  badge="Agriculture Learning Portal"
  title={`${t.welcomeBack}, ${user?.full_name || 'Farmer Vidyarthi'}!`}
  description="Track your crop understanding, explore cultivation steps, and discover high-value post-harvest opportunities."
  icon={Sprout}
  preset="aurora"
  rightSlot={
  <div className="flex flex-wrap items-center gap-2.5">
  <Link to="/recommendations" className="btn-gold px-4 py-2.5 text-xs sm:text-sm">
  <Sparkles className="h-4 w-4" />
  <span>{t.cropRecommendation}</span>
  </Link>
  <Link to="/crops" className="btn-glass px-4 py-2.5 text-xs sm:text-sm">
  <BookOpen className="h-4 w-4 text-canopy-200" />
  <span>Library</span>
  </Link>
  </div>
  }
  />

  {/* Metric Cards */}
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
  {metrics.map((metric) => {
  const Icon = metric.icon;
  return (
  <div
  key={metric.label}
  className="group relative overflow-hidden rounded-2xl glass-surface p-5 transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
  >
  <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${metric.accent}, ${metric.accent2})` }} />
  <div
  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-60 blur-2xl transition-opacity group-hover:opacity-100"
  style={{ background: metric.accent2, opacity: 0.12 }}
  />
  <div className="relative">
  <div className="mb-3 flex items-start justify-between">
  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-agri-muted">
  {metric.label}
  </span>
  <div
  className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm ring-1 ring-white/40 transition-transform group-hover:scale-105"
  style={{ background: `linear-gradient(135deg, ${metric.accent}, ${metric.accent2})` }}
  >
  <Icon className="h-[18px] w-[18px]" />
  </div>
  </div>

  <div className={`bg-gradient-to-r ${metric.soft} bg-clip-text text-3xl font-black tracking-tight text-transparent`}>
  <span className="text-agri-text">{metric.value}</span>
  </div>

  <p className="mt-1 text-[11px] font-medium text-agri-muted">{metric.sub}</p>

  {typeof metric.progress === 'number' ? (
  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canopy-100">
  <div
  className="h-full rounded-full transition-all duration-700"
  style={{
  width: `${metric.progress}%`,
  background: `linear-gradient(90deg, ${metric.accent}, ${metric.accent2})`,
  }}
  />
  </div>
  ) : (
  <div className="mt-3 flex items-center gap-1.5 text-[10px] font-bold text-agri-muted/70">
  <Leaf className="h-3 w-3 text-canopy-500" />
  {metric.trend}
  </div>
  )}
  </div>
  </div>
  );
  })}
  </div>

  {/* Chart + Weather */}
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
  <div className="rounded-[1.5rem] glass-surface p-6 lg:col-span-2">
  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
  <div>
  <div className="mb-1 flex items-center gap-2">
  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-canopy-100 text-canopy-700">
  <Gauge className="h-3.5 w-3.5" />
  </span>
  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-canopy-600">
  Activity pulse
  </span>
  </div>
  <h3 className="font-display text-lg font-bold text-agri-text">My agriculture learning activity</h3>
  <p className="text-xs text-agri-muted">Database activity metric tracking your curriculum completion.</p>
  </div>
  <Link
  to="/my-progress"
  className="inline-flex items-center gap-1 rounded-lg border border-canopy-200 bg-canopy-50 px-3 py-1.5 text-[11px] font-bold text-canopy-700 transition-colors hover:bg-canopy-100"
  >
  View modules
  <ArrowUpRight className="h-3.5 w-3.5" />
  </Link>
  </div>

  <div className="h-64 w-full">
  <ResponsiveContainer width="100%" height="100%">
  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
  <CartesianGrid strokeDasharray="3 6" stroke="#DCEBE0" vertical={false} />
  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B6356', fontWeight: 600 }} axisLine={false} tickLine={false} />
  <YAxis tick={{ fontSize: 11, fill: '#4B6356' }} axisLine={false} tickLine={false} />
  <Tooltip
  cursor={{ fill: 'rgba(39,155,94,0.06)' }}
  contentStyle={{
  backgroundColor: 'rgba(255,255,255,0.97)',
  borderColor: '#CFE3D6',
  borderRadius: '14px',
  fontSize: '12px',
  boxShadow: '0 18px 40px -18px rgba(11, 48, 30, 0.28)',
  }}
  />
  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={54}>
  {chartData.map((entry, index) => (
  <Cell key={`cell-${index}`} fill={entry.color} />
  ))}
  </Bar>
  </BarChart>
  </ResponsiveContainer>
  </div>
  </div>

  {/* Weather shader card */}
  <div className="shader-frame relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[1.5rem] text-white shadow-botanical-lg">
  <div className="absolute inset-0">
  <WeatherAtmosphereShader
  condition={weather?.condition || 'Clear'}
  temperature={weather?.temperature ?? 28}
  />
  </div>
  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/5" />
  <div className="absolute inset-0 noise-overlay-dark" />
  <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full border border-white/20" />
  <div className="pointer-events-none absolute -right-7 -top-9 h-36 w-36 rounded-full border border-dashed border-white/25" />

  <div className="relative z-10 flex flex-1 flex-col justify-between p-6">
  <div>
  <div className="mb-3 flex items-center justify-between">
  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/85">
  <span className="h-1.5 w-1.5 rounded-full bg-canopy-300 animate-pulse" />
  Agri Weather
  </span>
  <CloudSun className="h-5 w-5 text-harvest-300" />
  </div>

  {weather ? (
  <div className="space-y-3">
  <div className="flex items-baseline gap-2.5">
  <span className="font-display text-4xl font-black text-white drop-shadow-sm">
  {Math.round(weather.temperature)}°
  </span>
  <span className="text-xs font-semibold text-white/80">
  {weather.location}, {weather.country}
  </span>
  </div>

  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
  <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/25 px-2 py-1">
  <Droplets className="h-3 w-3 text-monsoon-200" />
  {weather.humidity}%
  </span>
  <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/25 px-2 py-1">
  <Wind className="h-3 w-3 text-canopy-200" />
  {weather.wind_speed} km/h
  </span>
  <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/25 px-2 py-1">
  <CloudSun className="h-3 w-3 text-harvest-200" />
  {weather.condition}
  </span>
  </div>

  <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-[11px] leading-relaxed text-white/85">
  <p className="mb-0.5 font-bold text-harvest-200">Field advisory</p>
  <p className="line-clamp-3">{weather.agricultural_advisory}</p>
  </div>

  {weather.is_sample_data && (
  <p className="text-[9px] italic text-white/55">Educational simulation data.</p>
  )}
  </div>
  ) : (
  <div className="py-8 text-center text-xs text-white/80">
  Weather advisory service currently unavailable.
  </div>
  )}
  </div>

  <Link
  to="/weather"
  className="mt-4 flex items-center justify-between border-t border-white/20 pt-3 text-[11px] font-bold text-harvest-200 transition-colors hover:text-white"
  >
  <span>Detailed 5-day agro forecast</span>
  <ArrowRight className="h-4 w-4" />
  </Link>
  </div>
  </div>
  </div>

  {/* Bookmarks + Products */}
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
  <div className="rounded-[1.5rem] glass-surface p-6">
  <div className="mb-4 flex items-center justify-between">
  <h3 className="flex items-center gap-2 font-display text-base font-bold text-agri-text">
  <Bookmark className="h-4 w-4 text-canopy-600" />
  Bookmarked crops for study
  </h3>
  <Link to="/my-progress" className="text-[11px] font-bold text-canopy-700 hover:underline">
  Manage
  </Link>
  </div>

  {bookmarks.length === 0 ? (
  <div className="rounded-2xl border border-dashed border-canopy-300 bg-canopy-50/60 p-8 text-center">
  <Bookmark className="mx-auto mb-2 h-8 w-8 text-canopy-500" />
  <p className="text-sm font-bold text-agri-text">No saved crops yet</p>
  <p className="mx-auto mt-1 max-w-xs text-xs text-agri-muted">
  Browse the crop library and bookmark crops you want to cultivate or study in depth.
  </p>
  <Link
  to="/crops"
  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-canopy-700 hover:underline"
  >
  Go to crop library
  <ArrowRight className="h-3.5 w-3.5" />
  </Link>
  </div>
  ) : (
  <div className="space-y-2.5">
  {bookmarks.slice(0, 4).map((b) => (
  <Link
  key={b.id}
  to={`/crops/${b.crop_id}`}
  className="group flex items-center justify-between rounded-2xl border border-agri-border bg-white/80 p-3 transition-all hover:-translate-y-0.5 hover:border-canopy-300 hover:bg-canopy-50/60 hover:shadow-sm"
  >
  <div className="flex items-center gap-3">
  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-canopy-700 to-monsoon-500 text-xs font-bold text-white shadow-sm">
  {b.crop?.name?.[0] || 'C'}
  </div>
  <div>
  <h4 className="text-sm font-bold text-agri-text">{b.crop?.name}</h4>
  <p className="text-[11px] text-agri-muted">
  {b.crop?.category} • {b.crop?.season}
  </p>
  </div>
  </div>
  <span className="flex items-center gap-1 text-[11px] font-bold text-canopy-700 transition-transform group-hover:translate-x-0.5">
  Open
  <ArrowRight className="h-3.5 w-3.5" />
  </span>
  </Link>
  ))}
  </div>
  )}
  </div>

  <div className="rounded-[1.5rem] glass-surface p-6">
  <div className="mb-4 flex items-center justify-between">
  <h3 className="flex items-center gap-2 font-display text-base font-bold text-agri-text">
  <PackageCheck className="h-4 w-4 text-plum-600" />
  Featured value-added products
  </h3>
  <Link to="/post-harvest" className="text-[11px] font-bold text-plum-600 hover:underline">
  Explore all
  </Link>
  </div>

  <div className="space-y-3">
  {products.length === 0 && (
  <div className="rounded-2xl border border-dashed border-plum-200 bg-plum-50/50 p-6 text-center text-xs text-agri-muted">
  Value-added product ideas will appear here as the library grows.
  </div>
  )}
  {products.map((p) => (
  <div
  key={p.id}
  className="group flex flex-col justify-between rounded-2xl border border-agri-border bg-white/80 p-3.5 transition-colors hover:border-plum-400/50 hover:shadow-sm"
  >
  <div className="flex items-start justify-between">
  <div>
  <span className="rounded-md bg-plum-100 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-plum-600">
  {p.product_category}
  </span>
  <h4 className="mt-1.5 text-sm font-bold text-agri-text">{p.product_name}</h4>
  <p className="mt-0.5 line-clamp-1 text-xs text-agri-muted">{p.processing_overview}</p>
  </div>
  <Link
  to={`/post-harvest?crop_id=${p.crop_id}`}
  className="ml-3 flex flex-shrink-0 items-center gap-1 text-[11px] font-bold text-plum-600 hover:underline"
  >
  View
  <ArrowRight className="h-3.5 w-3.5" />
  </Link>
  </div>
  </div>
  ))}
  </div>
  </div>
  </div>
  </div>
  );
};
