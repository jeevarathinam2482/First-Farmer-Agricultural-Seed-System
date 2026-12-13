import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ShieldAlert, Leaf, Sparkles, Globe2, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../locales';

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  const learnLinks = [
  { to: '/crops', label: 'Crop Learning Library' },
  { to: '/recommendations', label: 'Suitability Models' },
  { to: '/cultivation', label: 'Cultivation Guides' },
  { to: '/pests-diseases', label: 'Integrated Pest Management' },
  ];

  const fieldLinks = [
  { to: '/harvesting', label: 'Harvest Maturity' },
  { to: '/post-harvest', label: 'Value Addition' },
  { to: '/weather', label: 'Agro Weather' },
  { to: '/chatbot', label: 'Field Assistant' },
  ];

  return (
  <footer className="relative mt-14 overflow-hidden border-t border-canopy-700/60 bg-gradient-to-br from-canopy-950 via-canopy-900 to-[#082a20] text-white/85">
  <div className="h-[3px] w-full bg-gradient-to-r from-canopy-500 via-harvest-400 to-monsoon-400" />

  {/* Atmosphere */}
  <div className="pointer-events-none absolute inset-0">
  <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-canopy-500/15 blur-3xl" />
  <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-harvest-500/10 blur-3xl" />
  <div className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-monsoon-500/10 blur-3xl" />
  <div className="absolute inset-0 shield-pattern opacity-20" />
  <div className="noise-overlay-dark absolute inset-0" />
  </div>

  <div className="relative z-10 mx-auto max-w-[1560px] px-4 py-12 sm:px-6 lg:px-8">
  <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
  {/* Brand */}
  <div className="md:col-span-4">
  <div className="mb-3 flex items-center gap-2.5 font-bold text-lg text-white">
  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-canopy-500 to-monsoon-500 shadow-glow-emerald ring-1 ring-white/25">
  <Sprout className="h-6 w-6 text-harvest-200" />
  </div>
  <div>
  <span className="block font-display text-xl font-bold tracking-tight">{t.appName}</span>
  <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-canopy-300">
  Agriculture Learning System
  </span>
  </div>
  </div>
  <p className="mb-4 max-w-sm text-xs leading-relaxed text-canopy-100/85">
  {t.tagline} A complete field-to-market curriculum for students, beginners, and progressive agri-entrepreneurs.
  </p>

  <div className="flex flex-wrap gap-2">
  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-canopy-100">
  <Globe2 className="h-3 w-3 text-harvest-300" />
  EN · தமிழ் · हिन्दी
  </span>
  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-canopy-100">
  <Sparkles className="h-3 w-3 text-harvest-300" />
  WebGL Shaders
  </span>
  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-canopy-100">
  <ShieldCheck className="h-3 w-3 text-canopy-300" />
  ICAR Aligned
  </span>
  </div>
  </div>

  {/* Learn */}
  <div className="md:col-span-2">
  <h4 className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-harvest-200">
  <span className="h-1 w-1 rounded-full bg-harvest-300" />
  Learn
  </h4>
  <ul className="space-y-2.5 text-[11px] text-white/70">
  {learnLinks.map((link) => (
  <li key={link.to}>
  <Link
  to={link.to}
  className="group inline-flex items-center gap-1 transition-colors hover:text-harvest-200"
  >
  <span>{link.label}</span>
  <ArrowUpRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
  </Link>
  </li>
  ))}
  </ul>
  </div>

  {/* Field */}
  <div className="md:col-span-2">
  <h4 className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-canopy-200">
  <span className="h-1 w-1 rounded-full bg-canopy-300" />
  Field
  </h4>
  <ul className="space-y-2.5 text-[11px] text-white/70">
  {fieldLinks.map((link) => (
  <li key={link.to}>
  <Link
  to={link.to}
  className="group inline-flex items-center gap-1 transition-colors hover:text-harvest-200"
  >
  <span>{link.label}</span>
  <ArrowUpRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
  </Link>
  </li>
  ))}
  </ul>
  </div>

  {/* Disclaimer */}
  <div className="md:col-span-4">
  <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-4">
  <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-harvest-400/15 blur-2xl" />
  <div className="relative">
  <div className="mb-1.5 flex items-center gap-1.5 text-harvest-300">
  <ShieldAlert className="h-4 w-4" />
  <span className="text-[11px] font-extrabold uppercase tracking-wider">{t.disclaimerTitle}</span>
  </div>
  <p className="text-[11px] leading-relaxed text-white/75">{t.disclaimerText}</p>
  </div>
  </div>
  <div className="mt-3 flex items-center gap-2 text-[10px] text-canopy-200/75">
  <Leaf className="h-3.5 w-3.5 text-canopy-300" />
  <span>Built for learning. Grounded in verified agronomy.</span>
  </div>
  </div>
  </div>

  <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-[11px] text-white/55 sm:flex-row">
  <p>© {new Date().getFullYear()} First Farmer Agriculture System. Educational and assistive project.</p>
  <p className="flex items-center gap-2 text-canopy-200/70">
  <span className="inline-flex h-1.5 w-1.5 rounded-full bg-canopy-400 shadow-glow-emerald" />
  Botanical Spectrum UI · Shader Atmosphere · Multi-lingual
  </p>
  </div>
  </div>
  </footer>
  );
};
