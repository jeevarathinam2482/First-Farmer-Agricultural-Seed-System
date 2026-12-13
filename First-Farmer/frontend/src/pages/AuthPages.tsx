import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sprout,
  LogIn,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  User,
  Sparkles,
  Mail,
  Lock,
  ArrowRight,
  Leaf,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../locales';
import { BotanicalShaderCanvas } from '../components/shaders/BotanicalShaderCanvas';

interface AuthPagesProps {
  initialMode?: 'login' | 'register';
}

export const AuthPages: React.FC<AuthPagesProps> = ({ initialMode = 'login' }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [language, setLanguage] = useState('en');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null);
  setSuccessMsg(null);

  if (!email || !password) {
  setError('Please fill in all required fields.');
  return;
  }

  if (!isLogin) {
  if (!fullName) {
  setError('Please provide your full name.');
  return;
  }
  if (password !== confirmPassword) {
  setError('Passwords do not match.');
  return;
  }
  if (password.length < 6) {
  setError('Password must be at least 6 characters long.');
  return;
  }
  }

  setSubmitting(true);
  try {
  if (isLogin) {
  await login(email, password);
  navigate(from, { replace: true });
  } else {
  await register({
  full_name: fullName,
  email,
  password,
  confirm_password: confirmPassword,
  preferred_language: language,
  });
  setSuccessMsg('Account registered successfully! Redirecting...');
  setTimeout(() => navigate('/dashboard', { replace: true }), 800);
  }
  } catch (err: any) {
  setError(err.detail || err.message || 'Authentication failed. Please verify credentials.');
  } finally {
  setSubmitting(false);
  }
  };

  const handleFillDemo = (type: 'student' | 'admin') => {
  if (type === 'student') {
  setEmail('student@firstfarmer.org');
  setPassword('Student@123');
  } else {
  setEmail('admin@firstfarmer.org');
  setPassword('Admin@123');
  }
  setIsLogin(true);
  setError(null);
  };

  return (
  <div className="mx-auto my-4 grid max-w-5xl grid-cols-1 overflow-hidden rounded-[2rem] border border-canopy-200/70 shadow-botanical-lg glass-surface md:grid-cols-12">
  {/* Visual panel */}
  <div className="relative flex flex-col justify-between overflow-hidden p-7 text-white sm:p-8 md:col-span-5 lg:p-9">
  <div className="absolute inset-0">
  <BotanicalShaderCanvas preset="canopy" intensity={1.2} />
  </div>
  <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/85 via-canopy-950/35 to-canopy-950/10" />
  <div className="absolute inset-0 noise-overlay-dark" />
  <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/15" />
  <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full border border-dashed border-white/20" />
  <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-harvest-400/15 blur-3xl" />

  <div className="relative z-10 space-y-5">
  <div className="flex items-center gap-2.5">
  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-glow-emerald">
  <Sprout className="h-7 w-7 text-harvest-300" />
  </div>
  <div>
  <p className="font-display text-lg font-bold tracking-tight">First Farmer</p>
  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-canopy-200">Agriculture Learning</p>
  </div>
  </div>

  <div>
  <span className="chip-dark mb-3">
  <Sparkles className="h-3 w-3" />
  Grow with clarity
  </span>
  <h2 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
  Cultivate expertise with <span className="text-gradient-sunlit">First Farmer.</span>
  </h2>
  <p className="mt-3 text-xs leading-relaxed text-canopy-100/80 sm:text-sm">
  Save crop guides, track curriculum mastery, and unlock personalised agro-climatic
  recommendations built for real fields.
  </p>
  </div>

  <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-harvest-200">
  <Leaf className="h-3.5 w-3.5" />
  Your learning toolkit
  </div>
  <div className="space-y-2 text-[11px] text-white/80">
  {[
  'Transparent crop suitability scoring',
  'Step-by-step field agronomy',
  'Pest, harvest and value-addition guides',
  ].map((item) => (
  <div key={item} className="flex items-start gap-2">
  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-canopy-300" />
  <span>{item}</span>
  </div>
  ))}
  </div>
  </div>
  </div>

  <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/20 pt-4 text-[10px] text-white/65">
  <span className="flex items-center gap-1.5">
  <ShieldCheck className="h-3.5 w-3.5 text-canopy-300" />
  Secure student account
  </span>
  <span>EN · தமிழ் · हिन्दी</span>
  </div>
  </div>

  {/* Form panel */}
  <div className="bg-white/85 p-6 sm:p-8 md:col-span-7 lg:p-10">
  <div className="mb-6">
  <span className="eyebrow">{isLogin ? 'Welcome back' : 'Join the community'}</span>
  <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-agri-text">
  {isLogin ? 'Sign in to First Farmer' : 'Create your student account'}
  </h1>
  <p className="mt-1.5 text-xs leading-relaxed text-agri-muted">
  {isLogin
  ? 'Access your saved crops, learning progress, and recommendations.'
  : 'Join the agricultural learning community and track your learning journey.'}
  </p>
  </div>

  {/* Mode switch */}
  <div className="mb-6 flex rounded-xl border border-canopy-200 bg-canopy-50/80 p-1">
  <button
  type="button"
  onClick={() => {
  setIsLogin(true);
  setError(null);
  }}
  className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
  isLogin
  ? 'bg-gradient-to-r from-canopy-700 to-monsoon-600 text-white shadow-sm'
  : 'text-agri-muted hover:text-canopy-800'
  }`}
  >
  {t.login}
  </button>
  <button
  type="button"
  onClick={() => {
  setIsLogin(false);
  setError(null);
  }}
  className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
  !isLogin
  ? 'bg-gradient-to-r from-canopy-700 to-monsoon-600 text-white shadow-sm'
  : 'text-agri-muted hover:text-canopy-800'
  }`}
  >
  {t.register}
  </button>
  </div>

  {error && (
  <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-agri-error">
  <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
  <span>{error}</span>
  </div>
  )}

  {successMsg && (
  <div className="mb-4 flex items-start gap-2 rounded-xl border border-canopy-200 bg-canopy-50 p-3 text-xs text-agri-success">
  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
  <span>{successMsg}</span>
  </div>
  )}

  <form onSubmit={handleSubmit} className="space-y-4">
  {!isLogin && (
  <div>
  <label className="mb-1 block text-xs font-bold text-agri-text">Full Name *</label>
  <div className="relative">
  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-canopy-600/60" />
  <input
  type="text"
  value={fullName}
  onChange={(e) => setFullName(e.target.value)}
  placeholder="e.g. Ramesh Kumar"
  required
  className="agri-input pl-10"
  />
  </div>
  </div>
  )}

  <div>
  <label className="mb-1 block text-xs font-bold text-agri-text">Email Address *</label>
  <div className="relative">
  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-canopy-600/60" />
  <input
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  placeholder="farmer@example.com"
  required
  className="agri-input pl-10"
  />
  </div>
  </div>

  <div>
  <label className="mb-1 block text-xs font-bold text-agri-text">Password *</label>
  <div className="relative">
  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-canopy-600/60" />
  <input
  type="password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  placeholder="••••••••"
  required
  className="agri-input pl-10"
  />
  </div>
  </div>

  {!isLogin && (
  <>
  <div>
  <label className="mb-1 block text-xs font-bold text-agri-text">Confirm Password *</label>
  <div className="relative">
  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-canopy-600/60" />
  <input
  type="password"
  value={confirmPassword}
  onChange={(e) => setConfirmPassword(e.target.value)}
  placeholder="••••••••"
  required
  className="agri-input pl-10"
  />
  </div>
  </div>

  <div>
  <label className="mb-1 block text-xs font-bold text-agri-text">Preferred Language</label>
  <select
  value={language}
  onChange={(e) => setLanguage(e.target.value)}
  className="agri-input"
  >
  <option value="en">English</option>
  <option value="ta">தமிழ் (Tamil)</option>
  <option value="hi">हिन्दी (Hindi)</option>
  </select>
  </div>
  </>
  )}

  <button
  type="submit"
  disabled={submitting}
  className="btn-canopy mt-2 w-full py-3 text-sm disabled:opacity-50"
  >
  {submitting ? (
  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
  ) : isLogin ? (
  <>
  <LogIn className="h-4 w-4" />
  <span>{t.login}</span>
  <ArrowRight className="h-4 w-4" />
  </>
  ) : (
  <>
  <UserPlus className="h-4 w-4" />
  <span>{t.register}</span>
  <ArrowRight className="h-4 w-4" />
  </>
  )}
  </button>
  </form>

  {/* Demo credentials */}
  <div className="mt-7 border-t border-agri-border pt-5">
  <span className="mb-2.5 block text-center text-[10px] font-extrabold uppercase tracking-[0.16em] text-agri-muted">
  Development demo credentials
  </span>
  <div className="grid grid-cols-2 gap-2.5 text-xs">
  <button
  type="button"
  onClick={() => handleFillDemo('student')}
  className="flex items-center gap-2.5 rounded-xl border border-canopy-200 bg-canopy-50/80 p-2.5 text-left text-canopy-800 transition-all hover:-translate-y-0.5 hover:bg-canopy-100 hover:shadow-sm"
  >
  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-canopy-600 text-white">
  <User className="h-4 w-4" />
  </div>
  <div>
  <p className="font-bold">Student Demo</p>
  <p className="text-[10px] text-agri-muted">Fill student</p>
  </div>
  </button>

  <button
  type="button"
  onClick={() => handleFillDemo('admin')}
  className="flex items-center gap-2.5 rounded-xl border border-harvest-200 bg-harvest-50/90 p-2.5 text-left text-harvest-700 transition-all hover:-translate-y-0.5 hover:bg-harvest-100 hover:shadow-sm"
  >
  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-harvest-500 text-white">
  <ShieldCheck className="h-4 w-4" />
  </div>
  <div>
  <p className="font-bold">Admin Demo</p>
  <p className="text-[10px] text-agri-muted">Fill admin</p>
  </div>
  </button>
  </div>
  </div>
  </div>
  </div>
  );
};
