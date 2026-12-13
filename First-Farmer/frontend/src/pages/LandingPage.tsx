import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Sparkles,
  BookOpen,
  Wheat,
  Bug,
  Scissors,
  PackageCheck,
  CloudSun,
  ShieldAlert,
  ChevronRight,
  Compass,
  Award,
  Layers,
  ArrowRight,
  Leaf,
  Gauge,
  Languages,
  CheckCircle2,
  Quote,
  TrendingUp,
  GraduationCap,
  BotMessageSquare,
  Droplets,
} from 'lucide-react';
import { useTranslation } from '../locales';
import { api } from '../services/api';
import { Crop } from '../types';
import { BotanicalShaderCanvas } from '../components/shaders/BotanicalShaderCanvas';

const SHOWCASE_CROPS: Crop[] = [
  {
  id: -1,
  name: 'Rice',
  scientific_name: 'Oryza sativa',
  category: 'Cereal',
  description: 'The staple grain of monsoon-fed lowlands, with transplanting, water and nutrient schedules tuned for high-yield paddy.',
  suitable_regions: 'South & East India',
  soil_requirements: 'Clay loam',
  climate_requirements: 'Warm, humid',
  season: 'Kharif',
  water_requirement: 'High',
  difficulty_level: 'Moderate',
  is_published: true,
  created_at: '',
  updated_at: '',
  },
  {
  id: -2,
  name: 'Tomato',
  scientific_name: 'Solanum lycopersicum',
  category: 'Vegetable',
  description: 'A high-value protected and open-field crop with precise staking, fertigation and integrated pest management.',
  suitable_regions: 'Nationwide',
  soil_requirements: 'Loamy',
  climate_requirements: 'Mild, sunny',
  season: 'Rabi',
  water_requirement: 'Medium',
  difficulty_level: 'Moderate',
  is_published: true,
  created_at: '',
  updated_at: '',
  },
  {
  id: -3,
  name: 'Banana',
  scientific_name: 'Musa paradisiaca',
  category: 'Fruit',
  description: 'A perennial value chain powerhouse — from fresh bunches to chips, flour, fibre and organic inputs.',
  suitable_regions: 'Tropical belts',
  soil_requirements: 'Alluvial',
  climate_requirements: 'Warm, humid',
  season: 'Year-round',
  water_requirement: 'High',
  difficulty_level: 'Beginner',
  is_published: true,
  created_at: '',
  updated_at: '',
  },
  {
  id: -4,
  name: 'Ragi',
  scientific_name: 'Eleusine coracana',
  category: 'Millet',
  description: 'A climate-resilient nutri-cereal requiring minimal water, ideal for dryland rotations and millet value addition.',
  suitable_regions: 'Deccan plateau',
  soil_requirements: 'Red soil',
  climate_requirements: 'Semi-arid',
  season: 'Kharif',
  water_requirement: 'Low',
  difficulty_level: 'Beginner',
  is_published: true,
  created_at: '',
  updated_at: '',
  },
];

const MODULES = [
  {
  titleKey: 'cropRecommendation',
  desc: 'Scientific rule-based matching for your soil, season and water availability — with transparent scoring you can learn from.',
  icon: Sparkles,
  to: '/recommendations',
  badge: 'Suitability Engine',
  accent: '#158c4d',
  accent2: '#0d9488',
  soft: 'rgba(21,140,77,0.10)',
  chip: 'bg-canopy-100 text-canopy-800',
  },
  {
  titleKey: 'cultivationGuide',
  desc: 'Step-by-step agronomy: land preparation, seed treatment, irrigation windows and nutrient timing.',
  icon: Wheat,
  to: '/cultivation',
  badge: 'Field Agronomy',
  accent: '#d97706',
  accent2: '#ea580c',
  soft: 'rgba(217,119,6,0.10)',
  chip: 'bg-harvest-100 text-harvest-700',
  },
  {
  titleKey: 'pestAndDisease',
  desc: 'Identify symptoms, environmental triggers and Integrated Pest Management actions before losses begin.',
  icon: Bug,
  to: '/pests-diseases',
  badge: 'IPM Defense',
  accent: '#e11d48',
  accent2: '#ea580c',
  soft: 'rgba(225,29,72,0.09)',
  chip: 'bg-rose-100 text-rose-800',
  },
  {
  titleKey: 'harvestingGuide',
  desc: 'Physiological maturity indicators, harvest technique, moisture thresholds and gentle handling.',
  icon: Scissors,
  to: '/harvesting',
  badge: 'Maturity Timing',
  accent: '#0284c7',
  accent2: '#0d9488',
  soft: 'rgba(2,132,199,0.09)',
  chip: 'bg-sky-100 text-sky-800',
  },
  {
  titleKey: 'postHarvest',
  desc: 'Processing methods, commercial products, by-product valorization and storage that multiply farmgate value.',
  icon: PackageCheck,
  to: '/post-harvest',
  badge: 'Value Addition',
  accent: '#7e22ce',
  accent2: '#4f46e5',
  soft: 'rgba(126,34,206,0.09)',
  chip: 'bg-plum-100 text-plum-600',
  },
  {
  titleKey: 'weather',
  desc: 'Agro-meteorological advisories connecting temperature, wind and rain to spraying and irrigation decisions.',
  icon: CloudSun,
  to: '/weather',
  badge: 'Agro-Weather',
  accent: '#0f766e',
  accent2: '#158c4d',
  soft: 'rgba(15,118,110,0.10)',
  chip: 'bg-monsoon-100 text-monsoon-700',
  },
];

const JOURNEY = [
  {
  step: '01',
  title: 'Crop Selection',
  desc: 'Evaluate soil, season and rainfall to shortlist high-suitability crops.',
  accent: '#158c4d',
  accent2: '#0d9488',
  soft: 'from-canopy-50 to-monsoon-50 border-canopy-200',
  icon: Compass,
  },
  {
  step: '02',
  title: 'Nursery & Sowing',
  desc: 'Master seed treatment, spacing, furrow depth and land tilth.',
  accent: '#d97706',
  accent2: '#ea580c',
  soft: 'from-harvest-50 to-terracotta-50 border-harvest-200',
  icon: Sprout,
  },
  {
  step: '03',
  title: 'Health Defense',
  desc: 'Spot fungal blights or insect pressure before economic injury.',
  accent: '#e11d48',
  accent2: '#c2410c',
  soft: 'from-rose-50 to-orange-50 border-rose-200',
  icon: Bug,
  },
  {
  step: '04',
  title: 'Maturity & Harvest',
  desc: 'Reap at peak moisture and colour to protect grain quality.',
  accent: '#0284c7',
  accent2: '#0f766e',
  soft: 'from-sky-50 to-monsoon-50 border-sky-200',
  icon: Scissors,
  },
  {
  step: '05',
  title: 'Value Addition',
  desc: 'Turn raw produce into flours, oils, sauces and packaged goods.',
  accent: '#7e22ce',
  accent2: '#4f46e5',
  soft: 'from-plum-50 to-indigo-50 border-plum-200',
  icon: PackageCheck,
  },
];

const MARQUEE_ITEMS = [
  'Rice',
  'Wheat',
  'Tomato',
  'Banana',
  'Ragi',
  'Maize',
  'Cotton',
  'Groundnut',
  'Sugarcane',
  'Pulses',
  'Millets',
  'Vegetables',
];

const seasonPillStyle = (season: string) => {
  const s = season.toLowerCase();
  if (s.includes('kharif')) return 'bg-canopy-700/90 text-white border-canopy-300/40';
  if (s.includes('rabi')) return 'bg-harvest-400/95 text-canopy-950 border-harvest-200';
  if (s.includes('zaid')) return 'bg-terracotta-500/90 text-white border-terracotta-200/40';
  return 'bg-monsoon-600/90 text-white border-monsoon-200/40';
};

export const LandingPage: React.FC = () => {
  const { t } = useTranslation();
  const [featuredCrops, setFeaturedCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const fetchCrops = async () => {
  try {
  const crops = await api.getCached<Crop[]>('/crops');
  setFeaturedCrops(crops.slice(0, 4));
  } catch (err) {
  console.error('Failed to load featured crops', err);
  } finally {
  setLoading(false);
  }
  };
  fetchCrops();
  }, []);

  const cropsToShow = featuredCrops.length > 0 ? featuredCrops : SHOWCASE_CROPS;

  return (
  <div className="space-y-14 pb-6">
  {/* ================================ HERO ================================ */}
  <section className="shader-frame relative overflow-hidden rounded-[2rem] border border-canopy-400/25 text-white shadow-botanical-lg">
  <div className="absolute inset-0">
  <BotanicalShaderCanvas preset="canopy" intensity={1.18} />
  </div>

  {/* Directional scrims + grain */}
  <div className="absolute inset-0 bg-gradient-to-r from-canopy-950/85 via-canopy-950/55 to-canopy-950/10" />
  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/5" />
  <div className="absolute inset-0 noise-overlay-dark" />

  {/* Concentric botanical rings */}
  <div className="pointer-events-none absolute -right-28 -top-32 h-[28rem] w-[28rem] rounded-full border border-white/15" />
  <div className="pointer-events-none absolute -right-16 -top-20 h-[22rem] w-[22rem] rounded-full border border-dashed border-white/15" />
  <div className="pointer-events-none absolute -right-8 -bottom-24 h-72 w-72 rounded-full bg-harvest-400/10 blur-3xl" />

  <div className="relative z-10 grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12">
  <div className="space-y-6 lg:col-span-7">
  <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-harvest-200 shadow-sm">
  <span className="relative flex h-2 w-2">
  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-harvest-300 opacity-70" />
  <span className="relative inline-flex h-2 w-2 rounded-full bg-harvest-300" />
  </span>
  <Sprout className="h-3.5 w-3.5" />
  <span>Field-to-Market Learning · ICAR Aligned</span>
  </div>

  <h1 className="font-display text-[2.35rem] font-extrabold leading-[1.03] tracking-tightest drop-shadow-sm sm:text-5xl lg:text-[3.55rem]">
  <span className="block text-white">Cultivate clarity.</span>
  <span className="mt-1 block">
  <span className="text-gradient-sunlit">From soil to shelf.</span>
  </span>
  </h1>

  <p className="max-w-xl text-sm leading-relaxed text-canopy-100/90 sm:text-base">
  {t.heroDesc}
  </p>

  <div className="flex flex-wrap items-center gap-3 pt-1">
  <Link to="/crops" className="btn-gold px-6 py-3 text-sm shadow-glow-gold">
  <BookOpen className="h-[18px] w-[18px]" />
  <span>{t.exploreCrops}</span>
  <ChevronRight className="h-4 w-4" />
  </Link>
  <Link to="/recommendations" className="btn-glass px-6 py-3 text-sm">
  <Sparkles className="h-[18px] w-[18px] text-harvest-300" />
  <span>{t.cropRecommendation}</span>
  </Link>
  </div>

  <div className="grid max-w-xl grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
  {[
  { value: '10+', label: 'Major crops' },
  { value: '5', label: 'Field stages' },
  { value: '3', label: 'Languages' },
  { value: '24/7', label: 'AI assistant' },
  ].map((stat) => (
  <div key={stat.label} className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
  <div className="text-lg font-black leading-none text-harvest-200">{stat.value}</div>
  <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white/60">{stat.label}</div>
  </div>
  ))}
  </div>
  </div>

  {/* Field intelligence panel */}
  <div className="relative lg:col-span-5">
  <div className="absolute -left-5 top-8 hidden h-20 w-20 rounded-full bg-harvest-400/20 blur-2xl lg:block" />
  <div className="relative overflow-hidden rounded-[1.6rem] border border-white/20 bg-white/10 p-5 shadow-2xl">
  <div className="absolute inset-0 shield-pattern opacity-30" />
  <div className="relative">
  <div className="mb-4 flex items-center justify-between">
  <div className="flex items-center gap-2">
  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-harvest-200 ring-1 ring-white/20">
  <Gauge className="h-4 w-4" />
  </span>
  <div>
  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-harvest-200">Field Intelligence</p>
  <p className="text-[10px] text-white/55">Live curriculum map</p>
  </div>
  </div>
  <span className="inline-flex items-center gap-1 rounded-full border border-canopy-300/30 bg-canopy-400/15 px-2 py-0.5 text-[9px] font-bold text-canopy-200">
  <span className="h-1.5 w-1.5 rounded-full bg-canopy-300 animate-pulse" />
  Online
  </span>
  </div>

  <div className="space-y-3">
  {[
  { label: 'Soil & climate match', value: 94, color: '#49bc7d', icon: Compass },
  { label: 'Pest risk signals', value: 82, color: '#fbbf24', icon: Bug },
  { label: 'Value-addition pathways', value: 88, color: '#2dd4bf', icon: TrendingUp },
  ].map((row) => {
  const Icon = row.icon;
  return (
  <div key={row.label} className="rounded-xl border border-white/10 bg-black/15 p-3">
  <div className="mb-1.5 flex items-center justify-between text-[10px]">
  <span className="flex items-center gap-1.5 font-bold text-white/80">
  <Icon className="h-3 w-3" style={{ color: row.color }} />
  {row.label}
  </span>
  <span className="font-black text-white/90">{row.value}%</span>
  </div>
  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
  <div
  className="h-full rounded-full"
  style={{
  width: `${row.value}%`,
  background: `linear-gradient(90deg, ${row.color}, rgba(255,255,255,0.7))`,
  }}
  />
  </div>
  </div>
  );
  })}
  </div>

  <div className="mt-4 flex flex-wrap gap-1.5">
  {['Rice', 'Tomato', 'Banana', 'Ragi'].map((crop) => (
  <span key={crop} className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[9px] font-bold text-white/75">
  {crop}
  </span>
  ))}
  <span className="rounded-full border border-harvest-300/25 bg-harvest-400/15 px-2 py-0.5 text-[9px] font-bold text-harvest-200">
  + more
  </span>
  </div>
  </div>
  </div>

  <div className="absolute -bottom-4 -right-3 hidden items-center gap-2 rounded-xl border border-white/25 bg-canopy-900/80 px-3 py-2 text-[10px] font-bold text-harvest-200 shadow-xl sm:flex">
  <Award className="h-3.5 w-3.5" />
  Verified agronomy
  </div>
  </div>
  </div>

  <div className="relative z-10 flex items-center justify-between border-t border-white/10 px-6 py-3.5 sm:px-10 lg:px-12">
  <div className="flex items-center gap-2 text-[10px] font-semibold text-white/55">
  <span className="scroll-hint scale-75" />
  <span>Scroll to explore the curriculum</span>
  </div>
  <span className="hidden items-center gap-1.5 text-[10px] font-bold text-harvest-200/80 sm:flex">
  <Languages className="h-3.5 w-3.5" />
  English · தமிழ் · हिन्दी
  </span>
  </div>
  </section>

  {/* =========================== CROP MARQUEE =========================== */}
  <section className="marquee-mask -mx-1 overflow-hidden">
  <div className="marquee-track items-center gap-3 py-1">
  {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
  <span
  key={`${item}-${idx}`}
  className="inline-flex items-center gap-2 rounded-full border border-canopy-200/70 bg-white/65 px-4 py-1.5 text-[11px] font-bold text-canopy-800 shadow-sm"
  >
  <Leaf className="h-3 w-3 text-canopy-500" />
  {item}
  </span>
  ))}
  </div>
  </section>

  {/* ============================ MODULES ============================== */}
  <section className="space-y-6">
  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
  <div className="max-w-2xl">
  <span className="eyebrow">Interactive curriculum</span>
  <h2 className="section-title mt-2">Six modules. One complete field education.</h2>
  <p className="mt-2 text-sm leading-relaxed text-agri-muted">
  Move from choosing the right crop to turning it into a market-ready product — with guidance
  grounded in verified agronomic practice.
  </p>
  </div>
  <Link
  to="/crops"
  className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-canopy-200 bg-white/70 px-4 py-2 text-xs font-bold text-canopy-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-canopy-400"
  >
  Browse the library
  <ArrowRight className="h-3.5 w-3.5" />
  </Link>
  </div>

  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
  {MODULES.map((mod, idx) => {
  const Icon = mod.icon;
  return (
  <Link
  key={mod.titleKey}
  to={mod.to}
  className="group relative overflow-hidden rounded-[1.4rem] glass-surface p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-canopy-300 hover:shadow-lift"
  >
  <div
  className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
  style={{ background: mod.soft }}
  />
  <div className="absolute inset-x-0 top-0 h-1 opacity-90" style={{ background: `linear-gradient(90deg, ${mod.accent}, ${mod.accent2})` }} />

  <div className="relative">
  <div className="mb-5 flex items-start justify-between">
  <div
  className="icon-tile h-12 w-12 rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
  style={{ background: `linear-gradient(135deg, ${mod.accent}, ${mod.accent2})` }}
  >
  <Icon className="h-6 w-6" />
  </div>
  <div className="flex flex-col items-end gap-1.5">
  <span className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider ${mod.chip}`}>
  {mod.badge}
  </span>
  <span className="text-[10px] font-black tabular-nums text-agri-muted/40">
  0{idx + 1}
  </span>
  </div>
  </div>

  <h3 className="text-lg font-extrabold text-agri-text transition-colors group-hover:text-canopy-800">
  {t[mod.titleKey as keyof typeof t] as string}
  </h3>
  <p className="mt-2 text-[13px] leading-relaxed text-agri-muted">{mod.desc}</p>

  <div className="mt-5 flex items-center justify-between border-t border-agri-border/70 pt-3.5">
  <span className="text-[11px] font-extrabold text-canopy-700">Open learning guide</span>
  <span
  className="flex h-7 w-7 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:translate-x-0.5"
  style={{ background: `linear-gradient(135deg, ${mod.accent}, ${mod.accent2})` }}
  >
  <ChevronRight className="h-3.5 w-3.5" />
  </span>
  </div>
  </div>
  </Link>
  );
  })}
  </div>
  </section>

  {/* ============================ LIFECYCLE ============================ */}
  <section className="relative overflow-hidden rounded-[1.75rem] glass-surface p-6 sm:p-8">
  <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-harvest-200/30 blur-2xl" />
  <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-canopy-200/30 blur-2xl" />

  <div className="relative">
  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
  <div>
  <span className="eyebrow eyebrow-gold">End-to-end curriculum</span>
  <h2 className="section-title mt-2">The complete agricultural cycle</h2>
  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-agri-muted">
  Follow the full journey from seed selection to shelf-ready products, with each stage
  unpacked into practical, field-tested steps.
  </p>
  </div>
  <span className="inline-flex items-center gap-1.5 rounded-full border border-harvest-200 bg-harvest-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-harvest-700">
  <Layers className="h-3.5 w-3.5" />
  5 integrated stages
  </span>
  </div>

  <div className="relative mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
  <div className="pointer-events-none absolute left-[8%] right-[8%] top-9 hidden h-px bg-gradient-to-r from-canopy-300 via-harvest-300 to-plum-300 lg:block" />
  {JOURNEY.map((step) => {
  const Icon = step.icon;
  return (
  <div
  key={step.step}
  className={`group relative rounded-2xl border bg-gradient-to-br ${step.soft} p-4 transition-transform duration-300 hover:-translate-y-1.5`}
  >
  <div className="mb-3 flex items-center justify-between">
  <div
  className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black text-white shadow-sm ring-1 ring-white/50"
  style={{ background: `linear-gradient(135deg, ${step.accent}, ${step.accent2})` }}
  >
  {step.step}
  </div>
  <Icon className="h-4 w-4 text-canopy-600/50 transition-colors group-hover:text-canopy-700" />
  </div>
  <h4 className="text-sm font-extrabold text-agri-text">{step.title}</h4>
  <p className="mt-1.5 text-[11px] leading-relaxed text-agri-muted">{step.desc}</p>
  </div>
  );
  })}
  </div>
  </div>
  </section>

  {/* ========================= FIELD-TO-MARKET ========================= */}
  <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
  <div className="shader-frame relative min-h-[360px] overflow-hidden rounded-[1.75rem] border border-canopy-500/30 shadow-botanical-lg">
  <div className="absolute inset-0">
  <BotanicalShaderCanvas preset="harvest" intensity={1.12} interactive={false} />
  </div>
  <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/80 via-canopy-950/20 to-transparent" />
  <div className="absolute inset-0 noise-overlay-dark" />

  <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
  <div className="flex items-center justify-between">
  <span className="chip-dark">
  <Sparkles className="h-3 w-3" />
  Live field lens
  </span>
  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-harvest-200">
  <Wheat className="h-4 w-4" />
  </span>
  </div>

  <div className="space-y-3">
  <h3 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
  Not just theory.
  <br />
  <span className="text-gradient-sunlit">A field decision system.</span>
  </h3>
  <p className="max-w-md text-xs leading-relaxed text-white/75">
  Every guide connects to real choices — what to sow, when to spray, how to harvest and
  where the next value chain begins.
  </p>
  </div>

  <div className="grid grid-cols-3 gap-2">
  {[
  { label: 'Yield literacy', value: '94%', icon: TrendingUp },
  { label: 'Water logic', value: '88%', icon: Droplets },
  { label: 'Market paths', value: '12+', icon: PackageCheck },
  ].map((stat) => {
  const Icon = stat.icon;
  return (
  <div key={stat.label} className="rounded-xl border border-white/15 bg-white/10 p-3">
  <Icon className="mb-1.5 h-3.5 w-3.5 text-harvest-200" />
  <p className="text-lg font-black leading-none text-white">{stat.value}</p>
  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.1em] text-white/55">{stat.label}</p>
  </div>
  );
  })}
  </div>
  </div>
  </div>

  <div className="glass-surface flex flex-col justify-between rounded-[1.75rem] p-6 sm:p-8">
  <div>
  <span className="eyebrow">Why First Farmer</span>
  <h2 className="section-title mt-2">Designed for the next generation of growers.</h2>
  <p className="mt-2 text-sm leading-relaxed text-agri-muted">
  Built as an educational companion for students, beginners and progressive agri-entrepreneurs
  who want practical clarity — not generic advice.
  </p>

  <div className="mt-6 space-y-3.5">
  {[
  {
  icon: Compass,
  title: 'Transparent crop suitability',
  desc: 'See exactly which parameters matched and what to reconsider.',
  color: '#158c4d',
  },
  {
  icon: ShieldAlert,
  title: 'IPM-first crop protection',
  desc: 'Identify pressure early and act with integrated, safer practices.',
  color: '#d97706',
  },
  {
  icon: GraduationCap,
  title: 'Learning that tracks itself',
  desc: 'Save crops, complete modules and follow your curriculum progress.',
  color: '#0d9488',
  },
  {
  icon: BotMessageSquare,
  title: 'An assistant that stays on topic',
  desc: 'Ask field questions and get answers grounded in the knowledge base.',
  color: '#7e22ce',
  },
  ].map((item) => {
  const Icon = item.icon;
  return (
  <div key={item.title} className="flex items-start gap-3">
  <span
  className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
  style={{ background: `linear-gradient(135deg, ${item.color}, #0d9488)` }}
  >
  <Icon className="h-4 w-4" />
  </span>
  <div>
  <h4 className="text-[13px] font-extrabold text-agri-text">{item.title}</h4>
  <p className="mt-0.5 text-[11px] leading-relaxed text-agri-muted">{item.desc}</p>
  </div>
  </div>
  );
  })}
  </div>
  </div>

  <div className="mt-6 flex items-center justify-between border-t border-agri-border/70 pt-4">
  <div className="flex items-center gap-1.5 text-[10px] font-bold text-agri-muted">
  <CheckCircle2 className="h-3.5 w-3.5 text-canopy-600" />
  Free · Educational · Multilingual
  </div>
  <Link
  to="/recommendations"
  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-canopy-700 transition-colors hover:text-canopy-900"
  >
  Try the suitability engine
  <ArrowRight className="h-3.5 w-3.5" />
  </Link>
  </div>
  </div>
  </section>

  {/* ============================== STATS ============================== */}
  <section className="relative overflow-hidden rounded-[1.5rem] border border-canopy-800/40 bg-gradient-to-r from-canopy-950 via-canopy-900 to-monsoon-800 p-6 text-white shadow-botanical-lg sm:p-8">
  <div className="pointer-events-none absolute inset-0 shield-pattern opacity-30" />
  <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-harvest-400/10 blur-3xl" />
  <div className="relative grid grid-cols-2 gap-6 lg:grid-cols-4">
  {[
  { value: '10+', label: 'Major crops', sub: 'Rice to millets' },
  { value: '5', label: 'Lifecycle stages', sub: 'Seed to shelf' },
  { value: '3', label: 'Languages', sub: 'English · Tamil · Hindi' },
  { value: '100%', label: 'Educational', sub: 'Free to explore' },
  ].map((stat) => (
  <div key={stat.label} className="border-l border-white/10 pl-4 first:border-l-0 first:pl-0 lg:border-l lg:pl-5 lg:first:border-l-0 lg:first:pl-0">
  <div className="font-display text-3xl font-extrabold text-harvest-200 sm:text-4xl">{stat.value}</div>
  <div className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/80">{stat.label}</div>
  <div className="mt-0.5 text-[10px] text-white/45">{stat.sub}</div>
  </div>
  ))}
  </div>
  </section>

  {/* ========================== FEATURED CROPS ========================== */}
  <section className="space-y-6">
  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
  <div>
  <span className="eyebrow eyebrow-gold">Botanical showcase</span>
  <h2 className="section-title mt-2">Featured crops in the library</h2>
  <p className="mt-2 max-w-xl text-sm leading-relaxed text-agri-muted">
  Explore agronomy, pest profiles and post-harvest derivatives for the crops that shape
  India's fields and markets.
  </p>
  </div>
  <Link
  to="/crops"
  className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl bg-canopy-100 px-4 py-2 text-xs font-bold text-canopy-800 transition-colors hover:bg-canopy-200"
  >
  View all crops
  <ChevronRight className="h-3.5 w-3.5" />
  </Link>
  </div>

  {loading && featuredCrops.length === 0 ? (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
  {[1, 2, 3, 4].map((n) => (
  <div key={n} className="skeleton h-72 rounded-[1.4rem]" />
  ))}
  </div>
  ) : (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
  {cropsToShow.map((crop, idx) => (
  <Link
  key={`${crop.id}-${idx}`}
  to={crop.id > 0 ? `/crops/${crop.id}` : '/crops'}
  className="group flex flex-col overflow-hidden rounded-[1.4rem] glass-surface transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift"
  >
  <div className="relative h-44 overflow-hidden bg-gradient-to-br from-canopy-100 via-monsoon-100 to-harvest-100">
  {crop.image_path ? (
  <img
  src={crop.image_path}
  alt={crop.name}
  loading="lazy"
  decoding="async"
  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
  />
  ) : (
  <div className="relative flex h-full w-full items-center justify-center">
  <div className="absolute inset-0 shield-pattern opacity-30" />
  <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/30 blur-2xl" />
  <span className="relative font-display text-7xl font-black text-canopy-700/20">{crop.name[0]}</span>
  <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/60 text-canopy-700 ring-1 ring-white/70">
  <Sprout className="h-5 w-5" />
  </div>
  </div>
  )}
  <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/70 via-transparent to-transparent" />
  <span
  className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-sm ${seasonPillStyle(
  crop.season
  )}`}
  >
  {crop.season}
  </span>
  <span className="absolute bottom-3 left-3 rounded-md bg-black/35 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-harvest-200">
  {crop.category}
  </span>
  </div>

  <div className="flex flex-1 flex-col justify-between p-4">
  <div>
  <h3 className="text-base font-extrabold text-agri-text transition-colors group-hover:text-canopy-700">
  {crop.name}
  </h3>
  {crop.scientific_name && (
  <p className="text-[10px] italic text-agri-muted/75">{crop.scientific_name}</p>
  )}
  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-agri-muted">
  {crop.description}
  </p>
  </div>
  <div className="mt-3 flex items-center justify-between border-t border-agri-border/70 pt-3 text-[11px] font-bold">
  <span className="rounded-md border border-canopy-200 bg-canopy-50 px-2 py-0.5 text-canopy-700">
  {crop.difficulty_level}
  </span>
  <span className="flex items-center gap-1 text-canopy-700 transition-transform group-hover:translate-x-0.5">
  Learn guide
  <ChevronRight className="h-3 w-3" />
  </span>
  </div>
  </div>
  </Link>
  ))}
  </div>
  )}
  </section>

  {/* ============================== QUOTE ============================== */}
  <section className="relative overflow-hidden rounded-[1.75rem] glass-surface p-6 sm:p-8">
  <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-canopy-200/40 blur-2xl" />
  <div className="relative flex flex-col items-start gap-5 md:flex-row md:items-center">
  <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-canopy-800 to-monsoon-600 text-harvest-200 shadow-glow-emerald">
  <Quote className="h-6 w-6" />
  </div>
  <div className="flex-1">
  <p className="font-display text-lg font-semibold leading-relaxed text-agri-text sm:text-xl">
  “Agriculture is not just a subject. It is the oldest applied science — and the most
  rewarding one to learn with clear, local, verified guidance.”
  </p>
  <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-agri-muted">
  <span className="text-canopy-700">First Farmer Curriculum</span>
  <span className="divider-dot" />
  <span>Field-to-Market Learning</span>
  <span className="divider-dot" />
  <span>ICAR Aligned</span>
  </div>
  </div>
  <div className="hidden flex-shrink-0 items-center gap-1.5 rounded-xl border border-harvest-200 bg-harvest-50 px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-harvest-700 sm:flex">
  <Award className="h-4 w-4" />
  Learn with intent
  </div>
  </div>
  </section>

  {/* =============================== CTA =============================== */}
  <section className="shader-frame relative overflow-hidden rounded-[2rem] border border-monsoon-400/25 text-white shadow-botanical-lg">
  <div className="absolute inset-0">
  <BotanicalShaderCanvas preset="aurora" intensity={1.2} interactive={false} />
  </div>
  <div className="absolute inset-0 bg-gradient-to-r from-canopy-950/80 via-canopy-950/45 to-transparent" />
  <div className="absolute inset-0 noise-overlay-dark" />
  <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-dashed border-white/20" />

  <div className="relative z-10 flex flex-col items-start justify-between gap-6 p-7 sm:p-10 md:flex-row md:items-center">
  <div className="max-w-xl space-y-3">
  <span className="chip-dark">
  <Sparkles className="h-3 w-3" />
  Start your field journey
  </span>
  <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
  Ready to grow your
  <span className="ml-2 text-gradient-sunlit">field intelligence?</span>
  </h2>
  <p className="text-sm leading-relaxed text-canopy-100/80">
  Explore the library, run a suitability check, or ask the assistant your first question.
  No jargon. Just practical agricultural clarity.
  </p>
  </div>
  <div className="flex flex-wrap gap-3">
  <Link to="/crops" className="btn-gold px-6 py-3 text-sm">
  <BookOpen className="h-4 w-4" />
  Start learning
  </Link>
  <Link to="/register" className="btn-glass px-6 py-3 text-sm">
  Create free account
  <ArrowRight className="h-4 w-4" />
  </Link>
  </div>
  </div>
  </section>

  {/* ============================ DISCLAIMER ============================ */}
  <section className="glass-surface flex items-start gap-3.5 rounded-2xl border-l-4 border-l-harvest-500 p-5 sm:p-6">
  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-harvest-100 text-harvest-700">
  <ShieldAlert className="h-5 w-5" />
  </div>
  <div className="text-xs leading-relaxed text-agri-muted">
  <p className="mb-1 text-sm font-extrabold text-agri-text">{t.disclaimerTitle}</p>
  <p>{t.disclaimerText}</p>
  </div>
  </section>
  </div>
  );
};
