import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Bookmark,
  CheckCircle2,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { useTranslation } from '../locales';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Bookmark as BookmarkType, LearningProgress, DashboardStats, Crop } from '../types';
import { PageBanner } from '../components/ui/PageBanner';

export const LearningProgressPage: React.FC = () => {
  const { t } = useTranslation();
  useAuth();

  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [progressList, setProgressList] = useState<LearningProgress[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  fetchUserData();
  }, []);

  const fetchUserData = async () => {
  try {
  setLoading(true);
  const [bData, pData, sData, cData] = await Promise.all([
  api.get<BookmarkType[]>('/bookmarks').catch(() => []),
  api.get<LearningProgress[]>('/progress').catch(() => []),
  api.get<DashboardStats>('/progress/stats').catch(() => null),
  api.getCached<Crop[]>('/crops').catch(() => []),
  ]);

  setBookmarks(bData);
  setProgressList(pData);
  setStats(sData);
  setCrops(cData);
  } catch (err) {
  console.error('Failed to load learning progress', err);
  } finally {
  setLoading(false);
  }
  };

  const handleRemoveBookmark = async (cropId: number) => {
  try {
  await api.delete(`/bookmarks/${cropId}`);
  setBookmarks((prev) => prev.filter((b) => b.crop_id !== cropId));
  if (stats) {
  setStats({ ...stats, saved_crops_count: Math.max(0, stats.saved_crops_count - 1) });
  }
  } catch (err) {
  console.error('Failed to remove bookmark', err);
  }
  };

  const getCropName = (cropId?: number) => {
  if (!cropId) return 'General Concept';
  const found = crops.find((c) => c.id === cropId);
  return found ? found.name : `Crop #${cropId}`;
  };

  if (loading) {
  return (
  <div className="flex items-center justify-center min-h-[60vh]">
  <div className="animate-spin rounded-full h-11 w-11 border-4 border-canopy-200 border-t-canopy-600" />
  </div>
  );
  }

  return (
  <div className="space-y-8 pb-8">
  <PageBanner
  badge="Curriculum Mastery & Progress"
  title={t.myProgress}
  description="Track completed agronomic modules, manage bookmarked crops, and continue your step-by-step agricultural journey."
  icon={GraduationCap}
  preset="harvest"
  />

  {/* Overview Cards */}
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
  <div className="glass-surface p-6 rounded-3xl border-t-4 border-t-canopy-500">
  <span className="text-xs font-extrabold uppercase tracking-wider text-agri-muted block mb-1">
  Overall Curriculum Progress
  </span>
  <div className="flex items-baseline space-x-2">
  <span className="text-3xl font-black text-gradient-canopy">
  {stats?.overall_progress_percentage || 0}%
  </span>
  <span className="text-xs text-agri-muted font-medium">completed</span>
  </div>
  <div className="w-full bg-canopy-100 h-2.5 rounded-full mt-3 overflow-hidden">
  <div
  className="bg-gradient-to-r from-canopy-600 via-monsoon-500 to-harvest-400 h-full rounded-full transition-all duration-500"
  style={{ width: `${stats?.overall_progress_percentage || 0}%` }}
  />
  </div>
  </div>

  <div className="glass-surface p-6 rounded-3xl border-t-4 border-t-harvest-500">
  <span className="text-xs font-extrabold uppercase tracking-wider text-agri-muted block mb-1">
  Completed Modules
  </span>
  <div className="text-3xl font-black text-agri-text">
  {stats?.completed_modules_count || 0}
  </div>
  <span className="text-xs text-agri-muted">Verified module completions in database</span>
  </div>

  <div className="glass-surface p-6 rounded-3xl border-t-4 border-t-monsoon-500">
  <span className="text-xs font-extrabold uppercase tracking-wider text-agri-muted block mb-1">
  Saved Bookmarks
  </span>
  <div className="text-3xl font-black text-agri-text">
  {bookmarks.length}
  </div>
  <span className="text-xs text-agri-muted">Crops saved for active study</span>
  </div>
  </div>

  {/* Bookmarked Crops Grid */}
  <div className="space-y-4">
  <div className="flex items-center justify-between">
  <h2 className="font-display text-xl font-bold text-agri-text">Saved Crops for Study</h2>
  <Link to="/crops" className="text-xs font-bold text-canopy-700 hover:underline">
  Browse More Crops &rarr;
  </Link>
  </div>

  {bookmarks.length === 0 ? (
  <div className="p-10 text-center glass-surface rounded-3xl border border-dashed border-canopy-300">
  <Bookmark className="w-10 h-10 text-canopy-500 mx-auto mb-2" />
  <h3 className="font-bold text-agri-text text-base">No Saved Crops Yet</h3>
  <p className="text-xs text-agri-muted max-w-sm mx-auto mt-1">
  Click the bookmark icon on any crop in the library to save it here for convenient reference.
  </p>
  <Link
  to="/crops"
  className="mt-4 px-5 py-2.5 btn-canopy text-xs"
  >
  Explore Crop Library
  </Link>
  </div>
  ) : (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
  {bookmarks.map((bm) => (
  <div
  key={bm.id}
  className="glass-card-hover p-5 rounded-3xl flex flex-col justify-between border-t-4 border-t-canopy-500"
  >
  <div>
  <div className="flex items-start justify-between">
  <div>
  <span className="text-[10px] font-extrabold uppercase tracking-wider text-canopy-800 bg-canopy-100 px-2.5 py-0.5 rounded-full">
  {bm.crop?.category || 'Crop'}
  </span>
  <h3 className="text-lg font-extrabold text-agri-text mt-1.5">{bm.crop?.name}</h3>
  {bm.crop?.scientific_name && (
  <span className="text-xs italic text-agri-muted block">
  {bm.crop.scientific_name}
  </span>
  )}
  </div>

  <button
  onClick={() => handleRemoveBookmark(bm.crop_id)}
  className="p-1.5 text-agri-muted hover:text-agri-error rounded-lg hover:bg-rose-50 transition-colors"
  title="Remove Bookmark"
  aria-label="Remove bookmark"
  >
  <Trash2 className="w-4 h-4" />
  </button>
  </div>

  <p className="text-xs text-agri-muted line-clamp-2 mt-2">
  {bm.crop?.description}
  </p>
  </div>

  <div className="mt-4 pt-3 border-t border-agri-border flex items-center justify-between text-xs">
  <span className="text-agri-muted font-medium">Water: <strong className="text-monsoon-700">{bm.crop?.water_requirement}</strong></span>
  <Link
  to={`/crops/${bm.crop_id}`}
  className="font-extrabold text-canopy-700 hover:underline flex items-center space-x-1"
  >
  <span>View Guide</span>
  <ArrowRight className="w-3.5 h-3.5" />
  </Link>
  </div>
  </div>
  ))}
  </div>
  )}
  </div>

  {/* Module History List */}
  <div className="glass-surface p-6 sm:p-8 rounded-3xl space-y-4">
  <h2 className="font-display text-xl font-bold text-agri-text">Recent Learning Modules & Progress</h2>

  {progressList.length === 0 ? (
  <div className="p-8 text-center bg-canopy-50/70 rounded-2xl border border-canopy-200">
  <CheckCircle2 className="w-8 h-8 text-canopy-500 mx-auto mb-2" />
  <p className="text-sm font-bold text-agri-text">No completed modules recorded yet</p>
  <p className="text-xs text-agri-muted mt-1 max-w-sm mx-auto">
  When studying a crop's cultivation or pest guide, click "Mark Module Studied" to persist your curriculum progress.
  </p>
  </div>
  ) : (
  <div className="space-y-3">
  {progressList.map((pr) => (
  <div
  key={pr.id}
  className="p-4 rounded-2xl bg-white/85 border border-agri-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs"
  >
  <div className="flex items-center space-x-3">
  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-canopy-600 to-monsoon-500 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
  <CheckCircle2 className="w-4 h-4 text-harvest-200" />
  </div>
  <div>
  <h4 className="font-extrabold text-agri-text text-sm">
  {getCropName(pr.crop_id)} —{' '}
  <span className="capitalize">{pr.module_name.replace('_', ' ')}</span>
  </h4>
  <span className="text-agri-muted text-[11px]">
  Last updated: {new Date(pr.last_accessed_at).toLocaleDateString()}
  </span>
  </div>
  </div>

  <div className="flex items-center space-x-3">
  <span className="px-2.5 py-1 rounded-full bg-canopy-100 text-canopy-800 font-extrabold text-[10px] uppercase tracking-wider">
  {pr.completion_status} ({pr.progress_percentage}%)
  </span>
  {pr.crop_id && (
  <Link
  to={`/crops/${pr.crop_id}`}
  className="text-xs font-extrabold text-canopy-700 hover:underline"
  >
  Review &rarr;
  </Link>
  )}
  </div>
  </div>
  ))}
  </div>
  )}
  </div>
  </div>
  );
};
