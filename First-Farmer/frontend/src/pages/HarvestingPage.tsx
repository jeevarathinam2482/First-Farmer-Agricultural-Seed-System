import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Scissors,
  Clock,
  ShieldAlert,
  ArrowRight,
  PackageCheck,
  CheckCircle2,
} from 'lucide-react';
import { useTranslation } from '../locales';
import { api } from '../services/api';
import { Crop, CropDetail } from '../types';
import { PageBanner } from '../components/ui/PageBanner';

export const HarvestingPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [crops, setCrops] = useState<Crop[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<CropDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const activeCropId = searchParams.get('crop_id') || '1';

  useEffect(() => {
  fetchCrops();
  }, []);

  useEffect(() => {
  if (activeCropId) {
  fetchCropDetail(activeCropId);
  }
  }, [activeCropId]);

  const fetchCrops = async () => {
  try {
  const data = await api.getCached<Crop[]>('/crops');
  setCrops(data);
  } catch (err) {
  console.error('Failed to load crops', err);
  }
  };

  const fetchCropDetail = async (cropId: string) => {
  try {
  setLoading(true);
  const data = await api.get<CropDetail>(`/crops/${cropId}`);
  setSelectedCrop(data);
  } catch (err) {
  console.error('Failed to load harvest guide', err);
  } finally {
  setLoading(false);
  }
  };

  return (
  <div className="space-y-8 pb-8">
  <PageBanner
  badge="Timely Physiological Maturity"
  title={t.harvestingGuide}
  description="Harvesting at the correct biological maturity preserves grain milling quality, nutritional value, and seed germination percentage."
  icon={Scissors}
  preset="teal"
  />

  {/* Crop Selector Tabs */}
  <div className="flex overflow-x-auto gap-2 pb-2">
  {crops.map((c) => (
  <button
  key={c.id}
  onClick={() => setSearchParams({ crop_id: c.id.toString() })}
  className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
  activeCropId === c.id.toString()
  ? 'bg-gradient-to-r from-canopy-700 to-monsoon-600 text-white shadow-md'
  : 'glass-surface text-agri-text hover:bg-canopy-50'
  }`}
  >
  {c.name}
  </button>
  ))}
  </div>

  {loading ? (
  <div className="flex items-center justify-center min-h-[40vh]">
  <div className="animate-spin rounded-full h-10 w-10 border-4 border-canopy-200 border-t-canopy-600" />
  </div>
  ) : selectedCrop && selectedCrop.harvest_guide ? (
  <div className="space-y-6">
  <div className="glass-surface rounded-3xl p-6 sm:p-8 space-y-6 border-t-4 border-t-monsoon-500">
  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-agri-border gap-3">
  <div>
  <span className="text-[10px] font-extrabold uppercase tracking-wider text-monsoon-700 bg-monsoon-100 px-3 py-0.5 rounded-full">
  {selectedCrop.category}
  </span>
  <h2 className="font-display text-2xl font-bold text-agri-text mt-1.5">
  Harvest Protocol for {selectedCrop.name}
  </h2>
  </div>
  <div className="flex items-center space-x-2 text-xs font-extrabold text-harvest-700 bg-harvest-100 border border-harvest-200 px-3.5 py-2 rounded-xl">
  <Clock className="w-4 h-4 text-harvest-600" />
  <span>Duration: {selectedCrop.harvest_guide.approximate_harvest_period}</span>
  </div>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-agri-muted">
  <div className="p-5 rounded-2xl bg-gradient-to-br from-canopy-50 to-monsoon-50 border border-canopy-200 space-y-2">
  <h3 className="font-extrabold text-canopy-800 text-sm flex items-center space-x-2">
  <CheckCircle2 className="w-4 h-4 text-canopy-600" />
  <span>Physiological Maturity Indicators</span>
  </h3>
  <p className="leading-relaxed text-agri-text">
  {selectedCrop.harvest_guide.maturity_indicators}
  </p>
  </div>

  <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-monsoon-50 border border-sky-200 space-y-2">
  <h3 className="font-extrabold text-sky-800 text-sm flex items-center space-x-2">
  <Scissors className="w-4 h-4 text-sky-600" />
  <span>Harvesting Technique & Machinery</span>
  </h3>
  <p className="leading-relaxed text-agri-text">
  {selectedCrop.harvest_guide.harvesting_method}
  </p>
  </div>

  <div className="p-5 rounded-2xl bg-gradient-to-br from-harvest-50 to-terracotta-50 border border-harvest-200 space-y-2">
  <h3 className="font-extrabold text-terracotta-700 text-sm flex items-center space-x-2">
  <ShieldAlert className="w-4 h-4 text-harvest-600" />
  <span>Handling & Field Loss Precautions</span>
  </h3>
  <p className="leading-relaxed text-agri-text">
  {selectedCrop.harvest_guide.handling_precautions}
  </p>
  </div>

  <div className="p-5 rounded-2xl bg-gradient-to-br from-plum-50 to-canopy-50 border border-purple-200 space-y-2">
  <h3 className="font-extrabold text-plum-600 text-sm flex items-center space-x-2">
  <PackageCheck className="w-4 h-4 text-plum-600" />
  <span>Moisture Reduction & Storage Preparation</span>
  </h3>
  <p className="leading-relaxed text-agri-text">
  {selectedCrop.harvest_guide.storage_preparation}
  </p>
  </div>
  </div>

  <div className="pt-4 border-t border-agri-border flex flex-wrap items-center justify-between gap-3 text-xs">
  <Link
  to={`/crops/${selectedCrop.id}`}
  className="font-extrabold text-canopy-700 hover:underline flex items-center space-x-1"
  >
  <span>View Full {selectedCrop.name} Cultivation Guide &rarr;</span>
  </Link>

  <Link
  to={`/post-harvest?crop_id=${selectedCrop.id}`}
  className="px-4 py-2 btn-canopy space-x-1.5"
  >
  <span>Explore Post-Harvest Products</span>
  <ArrowRight className="w-3.5 h-3.5" />
  </Link>
  </div>
  </div>
  </div>
  ) : (
  <div className="p-8 text-center glass-surface rounded-3xl text-xs text-agri-muted">
  No harvest guide recorded for this crop.
  </div>
  )}

  {/* Educational Notice */}
  <div className="glass-surface p-5 rounded-2xl border-l-4 border-l-monsoon-500 flex items-start space-x-3 text-xs text-agri-muted">
  <ShieldAlert className="w-5 h-5 text-monsoon-600 flex-shrink-0 mt-0.5" />
  <div>
  <p className="font-extrabold text-agri-text mb-0.5">Seasonal Harvest Note</p>
  <p className="leading-relaxed">
  Actual harvest timing varies with crop variety (short duration vs long duration), prevailing temperature during grain filling, sowing dates, and moisture availability. Always verify physical moisture and grain firmness prior to combine or sickle operations.
  </p>
  </div>
  </div>
  </div>
  );
};
