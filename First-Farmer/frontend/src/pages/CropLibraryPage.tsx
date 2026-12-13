import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Search,
  ArrowUpDown,
  Bookmark,
  Sprout,
  Droplet,
  Layers,
  BookmarkCheck,
} from 'lucide-react';
import { useTranslation } from '../locales';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Crop, Bookmark as BookmarkType } from '../types';
import { PageBanner } from '../components/ui/PageBanner';

export const CropLibraryPage: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  const [crops, setCrops] = useState<Crop[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [season, setSeason] = useState('All');
  const [soil, setSoil] = useState('All');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
  fetchCropsAndBookmarks();
  }, [search, category, season, soil, sortOrder]);

  const fetchCropsAndBookmarks = async () => {
  try {
  setLoading(true);
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category !== 'All') params.append('category', category);
  if (season !== 'All') params.append('season', season);
  if (soil !== 'All') params.append('soil', soil);
  params.append('sort', sortOrder);

  const [cropsData, bmarksData] = await Promise.all([
  api.getCached<Crop[]>(`/crops?${params.toString()}`),
  isAuthenticated ? api.get<BookmarkType[]>('/bookmarks').catch(() => []) : Promise.resolve([]),
  ]);

  setCrops(cropsData);
  setBookmarks(bmarksData);
  } catch (err) {
  console.error('Failed to load crops', err);
  } finally {
  setLoading(false);
  }
  };

  const handleToggleBookmark = async (e: React.MouseEvent, cropId: number) => {
  e.preventDefault();
  e.stopPropagation();

  if (!isAuthenticated) {
  alert('Please sign in to save crops to your personal learning progress.');
  return;
  }

  const isBookmarked = bookmarks.some((b) => b.crop_id === cropId);

  try {
  if (isBookmarked) {
  await api.delete(`/bookmarks/${cropId}`);
  setBookmarks((prev) => prev.filter((b) => b.crop_id !== cropId));
  } else {
  const newBm = await api.post<BookmarkType>(`/bookmarks/${cropId}`);
  setBookmarks((prev) => [...prev, newBm]);
  }
  } catch (err) {
  console.error('Failed to toggle bookmark', err);
  }
  };

  const isCropSaved = (cropId: number) => bookmarks.some((b) => b.crop_id === cropId);

  const categoryChipClass = (cat: string) => {
  const c = cat.toLowerCase();
  if (c.includes('cereal')) return 'bg-harvest-100 text-harvest-700 border-harvest-200';
  if (c.includes('vegetable')) return 'bg-canopy-100 text-canopy-800 border-canopy-200';
  if (c.includes('fruit')) return 'bg-terracotta-100 text-terracotta-700 border-terracotta-200';
  if (c.includes('millet')) return 'bg-amber-100 text-amber-800 border-amber-200';
  if (c.includes('pulse')) return 'bg-monsoon-100 text-monsoon-700 border-monsoon-200';
  return 'bg-plum-100 text-plum-600 border-purple-200';
  };

  return (
  <div className="space-y-8 pb-8">
  <PageBanner
  badge="Agricultural Knowledge Repository"
  title={t.exploreCrops}
  description="Search and explore complete agro-climatic requirements, agronomy steps, pests, and commercial derivatives for India's major crops."
  icon={BookOpen}
  preset="canopy"
  />

  {/* Filter and Search Bar */}
  <div className="glass-surface p-5 rounded-3xl space-y-4">
  <div className="relative">
  <Search className="w-5 h-5 text-canopy-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  <input
  type="text"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder={t.searchPlaceholder}
  className="agri-input pl-11"
  />
  </div>

  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
  <div>
  <label className="block text-[11px] font-extrabold text-agri-muted uppercase tracking-wider mb-1">Category</label>
  <select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
  className="agri-input py-2"
  >
  <option value="All">{t.filterByCategory}</option>
  <option value="Cereal">Cereal</option>
  <option value="Vegetable">Vegetable</option>
  <option value="Fruit">Fruit</option>
  <option value="Cash Crop">Cash Crop</option>
  <option value="Pulse">Pulse</option>
  <option value="Millet">Millet</option>
  </select>
  </div>

  <div>
  <label className="block text-[11px] font-extrabold text-agri-muted uppercase tracking-wider mb-1">Season</label>
  <select
  value={season}
  onChange={(e) => setSeason(e.target.value)}
  className="agri-input py-2"
  >
  <option value="All">{t.filterBySeason}</option>
  <option value="Kharif">Kharif</option>
  <option value="Rabi">Rabi</option>
  <option value="Zaid">Zaid</option>
  <option value="Year-round">Year-round</option>
  </select>
  </div>

  <div>
  <label className="block text-[11px] font-extrabold text-agri-muted uppercase tracking-wider mb-1">Soil Type</label>
  <select
  value={soil}
  onChange={(e) => setSoil(e.target.value)}
  className="agri-input py-2"
  >
  <option value="All">{t.filterBySoil}</option>
  <option value="Clay">Clay</option>
  <option value="Loamy">Loamy</option>
  <option value="Sandy">Sandy</option>
  <option value="Black soil">Black Soil</option>
  <option value="Red soil">Red Soil</option>
  <option value="Alluvial">Alluvial</option>
  </select>
  </div>

  <div>
  <label className="block text-[11px] font-extrabold text-agri-muted uppercase tracking-wider mb-1">Sort Alphabetical</label>
  <button
  type="button"
  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
  className="w-full px-3 py-2 rounded-xl border border-agri-border bg-white/90 text-agri-text font-semibold flex items-center justify-between hover:bg-canopy-50 hover:border-canopy-400 transition-colors"
  >
  <span>{sortOrder === 'asc' ? 'A → Z (Ascending)' : 'Z → A (Descending)'}</span>
  <ArrowUpDown className="w-3.5 h-3.5 text-canopy-600" />
  </button>
  </div>
  </div>
  </div>

  {/* Crops Grid */}
  {loading ? (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
  {[1, 2, 3, 4, 5, 6].map((n) => (
  <div key={n} className="glass-surface h-72 rounded-3xl animate-pulse" />
  ))}
  </div>
  ) : crops.length === 0 ? (
  <div className="p-12 text-center glass-surface rounded-3xl border border-dashed border-canopy-300">
  <BookOpen className="w-12 h-12 text-canopy-500 mx-auto mb-3" />
  <h3 className="font-bold text-agri-text text-lg">No Crops Matched Your Filters</h3>
  <p className="text-xs text-agri-muted max-w-sm mx-auto mt-1">
  Try clearing search keywords or selecting "All" categories to view the full library.
  </p>
  <button
  onClick={() => {
  setSearch('');
  setCategory('All');
  setSeason('All');
  setSoil('All');
  }}
  className="mt-4 px-5 py-2.5 btn-canopy text-xs"
  >
  Reset Filters
  </button>
  </div>
  ) : (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
  {crops.map((crop) => {
  const saved = isCropSaved(crop.id);
  return (
  <Link
  key={crop.id}
  to={`/crops/${crop.id}`}
  className="glass-card-hover rounded-3xl overflow-hidden group flex flex-col justify-between"
  >
  <div>
  <div className="h-44 bg-gradient-to-br from-canopy-100 to-monsoon-100 relative overflow-hidden">
  {crop.image_path ? (
  <img
  src={crop.image_path}
  alt={crop.name}
  loading="lazy"
  decoding="async"
  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
  />
  ) : (
  <div className="w-full h-full flex items-center justify-center text-canopy-500">
  <Sprout className="w-12 h-12" />
  </div>
  )}
  <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/60 via-transparent to-transparent" />

  <button
  onClick={(e) => handleToggleBookmark(e, crop.id)}
  className={`absolute top-3 right-3 p-2 rounded-xl transition-all shadow-md ${
  saved
  ? 'bg-gradient-to-br from-harvest-400 to-harvest-500 text-canopy-950'
  : 'bg-white/85 text-agri-text hover:bg-white hover:text-canopy-700'
  }`}
  title={saved ? 'Remove Bookmark' : 'Save Crop'}
  aria-label="Bookmark crop"
  >
  {saved ? (
  <BookmarkCheck className="w-4 h-4" />
  ) : (
  <Bookmark className="w-4 h-4" />
  )}
  </button>

  <span className="absolute bottom-3 left-3 bg-white/90 text-[10px] font-extrabold px-2.5 py-1 rounded-full text-canopy-800 shadow-sm">
  {crop.season}
  </span>
  </div>

  <div className="p-5 space-y-3">
  <div>
  <span
  className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border mb-1.5 ${categoryChipClass(
  crop.category
  )}`}
  >
  {crop.category}
  </span>
  <h3 className="text-lg font-extrabold text-agri-text group-hover:text-canopy-700 transition-colors">
  {crop.name}
  </h3>
  {crop.scientific_name && (
  <span className="text-xs italic text-agri-muted block">
  {crop.scientific_name}
  </span>
  )}
  </div>

  <p className="text-xs text-agri-muted line-clamp-2 leading-relaxed">
  {crop.description}
  </p>

  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-agri-border/70 text-[11px] text-agri-muted">
  <div className="flex items-center space-x-1.5 truncate">
  <Layers className="w-3.5 h-3.5 text-terracotta-500 flex-shrink-0" />
  <span className="truncate">{crop.soil_requirements}</span>
  </div>
  <div className="flex items-center space-x-1.5 truncate">
  <Droplet className="w-3.5 h-3.5 text-monsoon-500 flex-shrink-0" />
  <span className="truncate">Water: {crop.water_requirement}</span>
  </div>
  </div>
  </div>
  </div>

  <div className="px-5 py-3.5 bg-gradient-to-r from-canopy-50/90 to-monsoon-50/70 border-t border-agri-border/70 flex items-center justify-between text-xs font-extrabold text-canopy-700">
  <span>Level: {crop.difficulty_level}</span>
  <span className="flex items-center group-hover:translate-x-1 transition-transform">
  {t.viewDetails} &rarr;
  </span>
  </div>
  </Link>
  );
  })}
  </div>
  )}
  </div>
  );
};
