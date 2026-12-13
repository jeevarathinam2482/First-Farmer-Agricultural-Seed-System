import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sprout, Globe, LogOut, LogIn, Menu, X, Sparkles, LayoutDashboard, BookOpen, CloudSun, BotMessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../locales';
import { Language } from '../../types';

interface NavbarProps {
  onToggleMobileMenu: () => void;
  isMobileMenuOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileMenu, isMobileMenuOpen }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { language, setLanguage, t } = useTranslation();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  setLanguage(e.target.value as Language);
  };

  const desktopLinks = [
  { to: '/', label: 'Home', icon: Sprout, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/crops', label: 'Crops', icon: BookOpen },
  { to: '/weather', label: 'Weather', icon: CloudSun },
  { to: '/chatbot', label: 'Assistant', icon: BotMessageSquare },
  ];

  return (
  <header className="sticky top-0 z-40 glass-nav shadow-[0_10px_30px_-24px_rgba(6,39,25,0.55)]">
  {/* Vivid botanical gradient hairline */}
  <div className="h-[3px] w-full bg-gradient-to-r from-canopy-800 via-canopy-400 to-harvest-400" />
  <div className="h-px w-full bg-gradient-to-r from-transparent via-white/70 to-transparent" />

  <div className="mx-auto max-w-[1560px] px-4 sm:px-6 lg:px-8">
  <div className="flex h-[68px] items-center justify-between gap-2 sm:gap-3">
  {/* Brand + mobile toggle */}
  <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
  <button
  onClick={onToggleMobileMenu}
  className="lg:hidden rounded-xl border border-transparent p-2 text-agri-muted transition-all hover:border-canopy-200 hover:bg-canopy-100/70 hover:text-canopy-800"
  aria-label="Toggle navigation menu"
  >
  {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
  </button>

  <Link to="/" className="group flex min-w-0 items-center gap-2 sm:gap-3">
  <div className="relative flex-shrink-0">
  <div className="absolute inset-0 rounded-2xl bg-canopy-400/40 blur-lg transition-opacity duration-300 group-hover:opacity-100 opacity-60" />
  <div className="icon-tile relative h-10 w-10 rounded-2xl bg-gradient-to-br from-canopy-800 via-canopy-600 to-monsoon-500 ring-1 ring-white/40 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 sm:h-11 sm:w-11">
  <Sprout className="h-5 w-5 text-harvest-200 sm:h-6 sm:w-6" />
  </div>
  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-harvest-400 ring-2 ring-white" />
  </div>
  <div className="min-w-0 leading-tight">
  <span className="block text-[1rem] font-extrabold tracking-tight text-gradient-canopy sm:text-[1.15rem]">
  {t.appName}
  </span>
  <span className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-agri-muted sm:block">
  Agri Learning System
  </span>
  </div>
  </Link>
  </div>

  {/* Desktop nav */}
  <nav className="hidden items-center gap-1 rounded-2xl border border-canopy-100/90 bg-white/55 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] xl:flex">
  {desktopLinks.map((link) => {
  const Icon = link.icon;
  return (
  <NavLink
  key={link.to}
  to={link.to}
  end={link.end}
  className={({ isActive }) =>
  `flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] font-bold transition-all duration-200 ${
  isActive
  ? 'bg-gradient-to-r from-canopy-700 to-monsoon-600 text-white shadow-md shadow-canopy-700/20'
  : 'text-agri-muted hover:bg-white hover:text-canopy-800'
  }`
  }
  >
  <Icon className="h-3.5 w-3.5" />
  <span>{link.label}</span>
  </NavLink>
  );
  })}
  </nav>

  {/* Right controls */}
  <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2.5">
  <Link
  to="/recommendations"
  className="hidden items-center gap-1.5 rounded-full border border-canopy-200 bg-gradient-to-r from-harvest-50 via-white to-canopy-50 px-3 py-1.5 text-[11px] font-extrabold text-canopy-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-canopy-400 hover:shadow-md md:inline-flex"
  >
  <Sparkles className="h-3.5 w-3.5 text-harvest-500" />
  <span>{t.cropRecommendation}</span>
  </Link>

  <div className="hidden items-center gap-1.5 rounded-xl border border-agri-border bg-white/80 px-2.5 py-1.5 text-sm shadow-sm transition-colors hover:border-canopy-400 sm:flex">
  <Globe className="hidden h-3.5 w-3.5 flex-shrink-0 text-monsoon-600 sm:block" />
  <select
  value={language}
  onChange={handleLanguageChange}
  className="cursor-pointer bg-transparent text-[11px] font-bold text-agri-text focus:outline-none sm:text-xs"
  aria-label="Select Language"
  >
  <option value="en">English</option>
  <option value="ta">தமிழ் (Tamil)</option>
  <option value="hi">हिन्दी (Hindi)</option>
  </select>
  </div>

  {isAuthenticated ? (
  <div className="flex items-center gap-1.5">
  <Link
  to="/profile"
  className="group flex items-center gap-2.5 rounded-xl border border-agri-border bg-white/75 px-2 py-1.5 shadow-sm transition-all hover:border-canopy-400 hover:bg-canopy-50/80"
  >
  <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-canopy-700 to-monsoon-500 text-xs font-extrabold text-white shadow-sm ring-1 ring-white/60">
  {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-canopy-300 ring-2 ring-white" />
  </div>
  <div className="hidden pr-1 text-left md:block">
  <span className="block max-w-[9rem] truncate text-[11px] font-extrabold leading-tight text-agri-text">
  {user?.full_name}
  </span>
  <span
  className={`text-[9px] font-extrabold uppercase tracking-[0.16em] ${
  isAdmin ? 'text-harvest-600' : 'text-canopy-600'
  }`}
  >
  {isAdmin ? 'Administrator' : 'Student'}
  </span>
  </div>
  </Link>

  <button
  onClick={logout}
  className="rounded-xl border border-transparent p-1.5 text-agri-muted transition-all hover:border-red-200 hover:bg-red-50 hover:text-agri-error sm:p-2"
  title={t.logout}
  aria-label={t.logout}
  >
  <LogOut className="h-4 w-4" />
  </button>
  </div>
  ) : (
  <div className="flex items-center gap-1.5">
  <Link
  to="/login"
  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold text-canopy-700 transition-colors hover:bg-canopy-100/70 sm:px-3"
  >
  <LogIn className="h-4 w-4" />
  <span className="hidden sm:inline">{t.login}</span>
  </Link>
  <Link to="/register" className="btn-canopy hidden px-3.5 py-2 text-xs sm:inline-flex">
  {t.register}
  </Link>
  </div>
  )}
  </div>
  </div>
  </div>
  </header>
  );
};
