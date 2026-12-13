import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wheat, Layers, Droplet, ArrowRight, Search } from 'lucide-react';
import { useTranslation } from '../locales';
import { api } from '../services/api';
import { Crop } from '../types';
import { PageBanner } from '../components/ui/PageBanner';

export const CultivationListPage: React.FC = () => {
  const { t } = useTranslation();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
  const fetchCrops = async () => {
  try {
  const data = await api.getCached<Crop[]>('/crops');
  setCrops(data);
  } catch (err) {
  console.error('Failed to load crops', err);
  } finally {
  setLoading(false);
  }
  };
  fetchCrops();
  }, []);

  const filtered = crops.filter(
  (c) =>
  c.name.toLowerCase().includes(search.toLowerCase()) ||
  c.category.toLowerCase().includes(search.toLowerCase()) ||
  c.season.toLowerCase().includes(search.toLowerCase())
  );

  return (
  <div className="space-y-8 pb-8">
  <PageBanner
  badge="Agronomic Practices & Cultivation"
  title={t.cultivationGuide}
  description="Comprehensive step-by-step instructions for land preparation, nursery management, sowing spacing, drip irrigation, and split fertilization."
  icon={Wheat}
  preset="harvest"
  />

  {/* Search Input */}
  <div className="glass-surface p-4 rounded-3xl">
  <div className="relative">
  <Search className="w-5 h-5 text-harvest-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  <input
  type="text"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  placeholder="Search crops to view cultivation steps..."
  className="agri-input pl-11"
  />
  </div>
  </div>

  {loading ? (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
  {[1, 2, 3, 4, 5, 6].map((n) => (
  <div key={n} className="glass-surface h-56 rounded-3xl animate-pulse" />
  ))}
  </div>
  ) : (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
  {filtered.map((crop) => (
  <Link
  key={crop.id}
  to={`/crops/${crop.id}`}
  className="glass-card-hover rounded-3xl overflow-hidden group flex flex-col justify-between"
  >
  <div className="h-1.5 w-full bg-gradient-to-r from-harvest-400 via-terracotta-400 to-canopy-500" />
  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
  <div className="space-y-3">
  <div className="flex items-center justify-between">
  <span className="text-[10px] font-extrabold uppercase tracking-wider text-harvest-700 bg-harvest-100 px-2.5 py-0.5 rounded-full border border-harvest-200">
  {crop.category}
  </span>
  <span className="text-xs font-bold text-canopy-700 bg-canopy-50 px-2.5 py-0.5 rounded-full border border-canopy-200">
  {crop.season}
  </span>
  </div>

  <div>
  <h3 className="text-lg font-extrabold text-agri-text group-hover:text-canopy-700 transition-colors">
  {crop.name}
  </h3>
  {crop.scientific_name && (
  <span className="text-xs italic text-agri-muted block">
  {crop.scientific_name}
  </span>
  )}
  </div>

  <div className="space-y-1.5 text-xs text-agri-muted pt-2 border-t border-agri-border/70">
  <div className="flex items-center space-x-1.5 truncate">
  <Layers className="w-3.5 h-3.5 text-terracotta-500 flex-shrink-0" />
  <span className="truncate">Soil: {crop.soil_requirements}</span>
  </div>
  <div className="flex items-center space-x-1.5 truncate">
  <Droplet className="w-3.5 h-3.5 text-monsoon-500 flex-shrink-0" />
  <span className="truncate">Water: {crop.water_requirement}</span>
  </div>
  </div>
  </div>

  <div className="mt-4 pt-3 border-t border-agri-border/70 flex items-center justify-between text-xs font-extrabold text-canopy-700">
  <span>Difficulty: {crop.difficulty_level}</span>
  <span className="flex items-center space-x-1 group-hover:translate-x-1 transition-transform">
  <span>Cultivation Steps</span>
  <ArrowRight className="w-3.5 h-3.5" />
  </span>
  </div>
  </div>
  </Link>
  ))}
  </div>
  )}
  </div>
  );
};
