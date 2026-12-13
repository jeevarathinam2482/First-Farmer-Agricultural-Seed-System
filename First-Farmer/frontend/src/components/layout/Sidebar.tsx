import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  BookOpen,
  Wheat,
  Bug,
  Scissors,
  PackageCheck,
  CloudSun,
  BotMessageSquare,
  GraduationCap,
  Settings,
  ShieldCheck,
  Home,
  Leaf,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../locales';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { isAdmin } = useAuth();
  const { t, language, setLanguage } = useTranslation();

  const sections = [
  {
  label: 'Discover',
  links: [
  { to: '/', label: 'Welcome', icon: Home, exact: true, tile: 'bg-canopy-100 text-canopy-700' },
  { to: '/dashboard', label: t.dashboard, icon: LayoutDashboard, tile: 'bg-jade-100 text-monsoon-700' },
  { to: '/recommendations', label: t.cropRecommendation, icon: Sparkles, tile: 'bg-harvest-100 text-harvest-700' },
  { to: '/crops', label: t.exploreCrops, icon: BookOpen, tile: 'bg-canopy-100 text-canopy-700' },
  ],
  },
  {
  label: 'Field Practice',
  links: [
  { to: '/cultivation', label: t.cultivationGuide, icon: Wheat, tile: 'bg-terracotta-100 text-terracotta-700' },
  { to: '/pests-diseases', label: t.pestAndDisease, icon: Bug, tile: 'bg-rose-100 text-rose-700' },
  { to: '/harvesting', label: t.harvestingGuide, icon: Scissors, tile: 'bg-sky-100 text-sky-700' },
  { to: '/post-harvest', label: t.postHarvest, icon: PackageCheck, tile: 'bg-plum-100 text-plum-600' },
  ],
  },
  {
  label: 'Intelligence',
  links: [
  { to: '/weather', label: t.weather, icon: CloudSun, tile: 'bg-monsoon-100 text-monsoon-700' },
  { to: '/chatbot', label: t.chatbot, icon: BotMessageSquare, tile: 'bg-emerald-100 text-emerald-700' },
  ],
  },
  {
  label: 'Account',
  links: [
  { to: '/my-progress', label: t.myProgress, icon: GraduationCap, tile: 'bg-amber-100 text-amber-700' },
  { to: '/profile', label: t.profile, icon: Settings, tile: 'bg-slate-100 text-slate-700' },
  ],
  },
  ];

  return (
  <>
  {isOpen && (
  <div
  className="fixed inset-0 z-40 bg-canopy-950/55 transition-opacity lg:hidden"
  onClick={onClose}
  aria-hidden="true"
  />
  )}

  <aside
  className={`fixed top-0 z-50 flex h-screen w-[17.5rem] flex-col glass-sidebar transition-transform duration-300 ease-out lg:sticky lg:top-[71px] lg:z-30 lg:h-[calc(100vh-71px)] ${
  isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
  }`}
  >
  {/* Mobile header */}
  <div className="flex items-center justify-between border-b border-agri-border p-4 lg:hidden">
  <div className="flex items-center gap-2">
  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-canopy-700 to-monsoon-500 text-white">
  <Leaf className="h-4 w-4 text-harvest-200" />
  </div>
  <span className="font-display text-lg font-bold text-gradient-canopy">First Farmer</span>
  </div>
  <button
  onClick={onClose}
  className="rounded-lg p-1.5 text-agri-muted transition-colors hover:bg-canopy-100 hover:text-forest"
  aria-label="Close menu"
  >
  ✕
  </button>
  </div>

  {/* Language switch — the navbar control is hidden on phones */}
  <div className="flex items-center justify-between border-b border-agri-border/70 px-4 py-2.5 sm:hidden">
  <span className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-agri-muted/70">
  Language
  </span>
  <div className="flex items-center gap-1">
  {(
  [
  { code: 'en', label: 'EN' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'hi', label: 'हिन्दी' },
  ] as const
  ).map((lang) => (
  <button
  key={lang.code}
  type="button"
  onClick={() => setLanguage(lang.code)}
  className={`rounded-lg px-2 py-1 text-[10px] font-bold transition-colors ${
  language === lang.code
  ? 'bg-canopy-700 text-white shadow-sm'
  : 'text-agri-muted hover:bg-canopy-100'
  }`}
  aria-pressed={language === lang.code}
  >
  {lang.label}
  </button>
  ))}
  </div>
  </div>

  {/* Sidebar intro */}
  <div className="hidden px-4 pt-5 lg:block">
  <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-canopy-600/80">Learning Hub</p>
  <p className="mt-1 text-[11px] font-medium leading-relaxed text-agri-muted">
  Grow from seed to shelf with verified agronomy.
  </p>
  </div>

  <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-3 lg:pt-4">
  {sections.map((section) => (
  <div key={section.label} className="mb-4">
  <span className="mb-1.5 block px-2.5 text-[9px] font-extrabold uppercase tracking-[0.22em] text-agri-muted/70">
  {section.label}
  </span>
  <div className="space-y-0.5">
  {section.links.map((link) => {
  const Icon = link.icon;
  return (
  <NavLink
  key={link.to}
  to={link.to}
  end={(link as { exact?: boolean }).exact}
  onClick={onClose}
  className={({ isActive }) =>
  `group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-all duration-200 ${
  isActive
  ? 'bg-gradient-to-r from-canopy-800 via-canopy-600 to-monsoon-600 font-bold text-white shadow-md shadow-canopy-800/20'
  : 'text-agri-muted hover:bg-white/85 hover:text-canopy-900 hover:shadow-sm'
  }`
  }
  >
  {({ isActive }) => (
  <>
  {isActive && (
  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-harvest-300" />
  )}
  <span
  className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105 ${
  isActive ? 'bg-white/20 text-harvest-200' : link.tile
  }`}
  >
  <Icon className="h-3.5 w-3.5" />
  </span>
  <span className="truncate">{link.label}</span>
  {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5 text-white/70" />}
  </>
  )}
  </NavLink>
  );
  })}
  </div>
  </div>
  ))}

  {isAdmin && (
  <div className="mt-2 border-t border-agri-border/80 pt-4">
  <span className="mb-1.5 block px-2.5 text-[9px] font-extrabold uppercase tracking-[0.22em] text-harvest-700">
  Administration
  </span>
  <NavLink
  to="/admin"
  onClick={onClose}
  className={({ isActive }) =>
  `group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-all ${
  isActive
  ? 'bg-gradient-to-r from-harvest-600 to-terracotta-500 text-white shadow-md'
  : 'text-harvest-700 hover:bg-harvest-50'
  }`
  }
  >
  {({ isActive }) => (
  <>
  <span
  className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg ${
  isActive ? 'bg-white/20 text-white' : 'bg-harvest-100 text-harvest-700'
  }`}
  >
  <ShieldCheck className="h-3.5 w-3.5" />
  </span>
  <span className="truncate">{t.adminDashboard}</span>
  </>
  )}
  </NavLink>
  </div>
  )}
  </nav>

  {/* Footer card */}
  <div className="p-3">
  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-canopy-950 via-canopy-800 to-monsoon-700 p-4 text-white shadow-botanical-lg">
  <div className="absolute inset-0 shield-pattern opacity-40" />
  <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-harvest-400/25 blur-2xl" />
  <div className="relative z-10">
  <div className="mb-1.5 flex items-center gap-1.5 text-harvest-200">
  <Leaf className="h-3.5 w-3.5" />
  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em]">ICAR Aligned</span>
  </div>
  <p className="text-[11px] leading-relaxed text-white/85">
  Verified guidance aligned with national and state agricultural university practices.
  </p>
  <NavLink
  to="/chatbot"
  onClick={onClose}
  className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-[10px] font-bold text-harvest-100 ring-1 ring-white/15 transition-colors hover:bg-white/20"
  >
  Ask the Assistant
  <ChevronRight className="h-3 w-3" />
  </NavLink>
  </div>
  </div>
  </div>
  </aside>
  </>
  );
};
