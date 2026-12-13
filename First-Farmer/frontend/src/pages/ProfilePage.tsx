import React, { useState } from 'react';
import {
  Settings,
  Lock,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../locales';
import { api } from '../services/api';
import { Language } from '../types';
import { PageBanner } from '../components/ui/PageBanner';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const { t, setLanguage: setAppLanguage } = useTranslation();

  // Profile Form state
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [preferredLang, setPreferredLang] = useState<Language>(user?.preferred_language || 'en');
  const [profileMsg, setProfileMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Password Form state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMsg, setPassMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [passLoading, setPassLoading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
  e.preventDefault();
  setProfileMsg(null);
  setProfileLoading(true);

  try {
  const updated = await api.put<any>('/auth/me', {
  full_name: fullName.trim(),
  preferred_language: preferredLang,
  });
  updateUser(updated);
  setAppLanguage(preferredLang);
  setProfileMsg({ text: 'Profile updated successfully!', type: 'success' });
  } catch (err: any) {
  setProfileMsg({
  text: err.detail || 'Failed to update profile.',
  type: 'error',
  });
  } finally {
  setProfileLoading(false);
  }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
  e.preventDefault();
  setPassMsg(null);

  if (newPassword !== confirmPassword) {
  setPassMsg({ text: 'New passwords do not match.', type: 'error' });
  return;
  }
  if (newPassword.length < 6) {
  setPassMsg({ text: 'New password must be at least 6 characters long.', type: 'error' });
  return;
  }

  setPassLoading(true);
  try {
  await api.post('/auth/change-password', {
  old_password: oldPassword,
  new_password: newPassword,
  confirm_new_password: confirmPassword,
  });
  setPassMsg({ text: 'Password updated successfully!', type: 'success' });
  setOldPassword('');
  setNewPassword('');
  setConfirmPassword('');
  } catch (err: any) {
  setPassMsg({
  text: err.detail || 'Failed to change password. Verify your existing password.',
  type: 'error',
  });
  } finally {
  setPassLoading(false);
  }
  };

  return (
  <div className="space-y-8 pb-8 max-w-4xl mx-auto">
  <PageBanner
  badge="Account Preferences"
  title={t.profile}
  description="Manage your personal information, language preferences, and account security."
  icon={Settings}
  preset="aurora"
  />

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {/* Profile Card */}
  <div className="glass-surface p-6 sm:p-8 rounded-3xl space-y-6 border-t-4 border-t-canopy-600">
  <div className="flex items-center space-x-3.5 pb-4 border-b border-agri-border">
  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-canopy-700 to-monsoon-500 text-white flex items-center justify-center font-extrabold text-xl shadow-md">
  {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
  </div>
  <div>
  <h2 className="text-lg font-extrabold text-agri-text">{user?.full_name}</h2>
  <p className="text-xs text-agri-muted">{user?.email}</p>
  <span className="inline-block mt-1 text-[10px] font-extrabold uppercase tracking-wider text-canopy-800 bg-canopy-100 px-2.5 py-0.5 rounded-full">
  Role: {user?.role}
  </span>
  </div>
  </div>

  {profileMsg && (
  <div
  className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${
  profileMsg.type === 'success'
  ? 'bg-canopy-50 border-canopy-200 text-agri-success'
  : 'bg-rose-50 border-rose-200 text-agri-error'
  }`}
  >
  {profileMsg.type === 'success' ? (
  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
  ) : (
  <AlertCircle className="w-4 h-4 flex-shrink-0" />
  )}
  <span>{profileMsg.text}</span>
  </div>
  )}

  <form onSubmit={handleUpdateProfile} className="space-y-4">
  <div>
  <label className="block text-xs font-extrabold text-agri-text mb-1">
  Full Name
  </label>
  <input
  type="text"
  value={fullName}
  onChange={(e) => setFullName(e.target.value)}
  required
  className="agri-input"
  />
  </div>

  <div>
  <label className="block text-xs font-extrabold text-agri-text mb-1">
  Preferred Interface Language
  </label>
  <select
  value={preferredLang}
  onChange={(e) => setPreferredLang(e.target.value as Language)}
  className="agri-input"
  >
  <option value="en">English</option>
  <option value="ta">தமிழ் (Tamil)</option>
  <option value="hi">हिन्दी (Hindi)</option>
  </select>
  </div>

  <button
  type="submit"
  disabled={profileLoading}
  className="w-full py-2.5 btn-canopy text-xs disabled:opacity-50"
  >
  {profileLoading ? 'Saving changes...' : 'Save Profile Changes'}
  </button>
  </form>
  </div>

  {/* Change Password Card */}
  <div className="glass-surface p-6 sm:p-8 rounded-3xl space-y-6 border-t-4 border-t-harvest-500">
  <div className="flex items-center space-x-2.5 pb-4 border-b border-agri-border">
  <div className="w-9 h-9 rounded-xl bg-harvest-100 text-harvest-700 flex items-center justify-center">
  <Lock className="w-4 h-4" />
  </div>
  <h2 className="text-lg font-extrabold text-agri-text">Security & Password</h2>
  </div>

  {passMsg && (
  <div
  className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${
  passMsg.type === 'success'
  ? 'bg-canopy-50 border-canopy-200 text-agri-success'
  : 'bg-rose-50 border-rose-200 text-agri-error'
  }`}
  >
  {passMsg.type === 'success' ? (
  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
  ) : (
  <AlertCircle className="w-4 h-4 flex-shrink-0" />
  )}
  <span>{passMsg.text}</span>
  </div>
  )}

  <form onSubmit={handleChangePassword} className="space-y-4">
  <div>
  <label className="block text-xs font-extrabold text-agri-text mb-1">
  Current Password *
  </label>
  <input
  type="password"
  value={oldPassword}
  onChange={(e) => setOldPassword(e.target.value)}
  required
  className="agri-input"
  />
  </div>

  <div>
  <label className="block text-xs font-extrabold text-agri-text mb-1">
  New Password *
  </label>
  <input
  type="password"
  value={newPassword}
  onChange={(e) => setNewPassword(e.target.value)}
  required
  placeholder="At least 6 characters"
  className="agri-input"
  />
  </div>

  <div>
  <label className="block text-xs font-extrabold text-agri-text mb-1">
  Confirm New Password *
  </label>
  <input
  type="password"
  value={confirmPassword}
  onChange={(e) => setConfirmPassword(e.target.value)}
  required
  className="agri-input"
  />
  </div>

  <button
  type="submit"
  disabled={passLoading}
  className="w-full py-2.5 btn-canopy text-xs disabled:opacity-50"
  >
  {passLoading ? 'Updating password...' : 'Update Password'}
  </button>
  </form>
  </div>
  </div>

  {/* Sign Out Card */}
  <div className="glass-surface p-6 rounded-3xl flex items-center justify-between">
  <div>
  <h3 className="text-sm font-extrabold text-agri-text">Session Management</h3>
  <p className="text-xs text-agri-muted">Sign out of this browser session securely.</p>
  </div>
  <button
  onClick={logout}
  className="px-4 py-2 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-agri-error font-bold text-xs rounded-xl transition-colors flex items-center space-x-1.5"
  >
  <LogOut className="w-4 h-4" />
  <span>{t.logout}</span>
  </button>
  </div>
  </div>
  );
};
