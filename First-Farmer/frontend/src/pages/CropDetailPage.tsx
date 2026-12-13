import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Wheat,
  Sprout,
  Droplet,
  Layers,
  Calendar,
  Sun,
  Scissors,
  PackageCheck,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { useTranslation } from '../locales';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { CropDetail, Bookmark as BookmarkType } from '../types';
import { BotanicalShaderCanvas } from '../components/shaders/BotanicalShaderCanvas';

/**
 * Local crop photos come from Wikimedia Commons and need visible credit.
 * Keyed by the stored `image_path`; unmapped images simply show no caption.
 */
const CROP_IMAGE_CREDITS: Record<string, string> = {
  '/crops/cotton.jpg': 'Photo: Nanditha Gogate, WELL Labs · CC BY-SA 4.0',
  '/crops/sugarcane.jpg': 'Photo: Thamizhpparithi Maari · CC BY-SA 4.0',
  '/crops/groundnut.jpg': 'Photo: Badurubalaji · CC BY-SA 3.0',
};

export const CropDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  const [crop, setCrop] = useState<CropDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<
  'overview' | 'cultivation' | 'pests' | 'harvest' | 'postharvest'
  >('overview');
  const [progressSaved, setProgressSaved] = useState(false);

  useEffect(() => {
  fetchCropDetail();
  }, [id]);

  const fetchCropDetail = async () => {
  try {
  setLoading(true);
  const data = await api.getCached<CropDetail>(`/crops/${id}`);
  setCrop(data);

  if (isAuthenticated) {
  const bmarks = await api.get<BookmarkType[]>('/bookmarks').catch(() => []);
  setIsSaved(bmarks.some((b) => b.crop_id === Number(id)));
  }
  } catch (err) {
  console.error('Failed to load crop details', err);
  } finally {
  setLoading(false);
  }
  };

  const handleToggleBookmark = async () => {
  if (!isAuthenticated) {
  alert('Please sign in to save this crop to your learning dashboard.');
  return;
  }

  try {
  if (isSaved) {
  await api.delete(`/bookmarks/${id}`);
  setIsSaved(false);
  } else {
  await api.post(`/bookmarks/${id}`);
  setIsSaved(true);
  }
  } catch (err) {
  console.error('Failed to update bookmark', err);
  }
  };

  const handleMarkProgress = async (moduleName: string) => {
  if (!isAuthenticated) {
  alert('Sign in to track module completion in your account.');
  return;
  }

  try {
  await api.post('/progress', {
  crop_id: Number(id),
  module_name: moduleName,
  completion_status: 'completed',
  progress_percentage: 100,
  });
  setProgressSaved(true);
  setTimeout(() => setProgressSaved(false), 2500);
  } catch (err) {
  console.error('Failed to record progress', err);
  }
  };

  if (loading) {
  return (
  <div className="flex items-center justify-center min-h-[60vh]">
  <div className="animate-spin rounded-full h-11 w-11 border-4 border-canopy-200 border-t-canopy-600" />
  </div>
  );
  }

  if (!crop) {
  return (
  <div className="p-12 text-center glass-surface rounded-3xl">
  <h2 className="text-xl font-bold text-agri-text">Crop Not Found</h2>
  <p className="text-xs text-agri-muted mt-1">The requested crop record is unavailable.</p>
  <Link to="/crops" className="mt-4 inline-block text-xs font-bold text-canopy-700 hover:underline">
  &larr; Back to Library
  </Link>
  </div>
  );
  }

  const cg = crop.cultivation_guide;
  const hg = crop.harvest_guide;
  const phg = crop.post_harvest_guide;

  const tabs = [
  { key: 'overview' as const, label: `${t.overview} & Agro-Climate` },
  { key: 'cultivation' as const, label: t.cultivationGuide },
  { key: 'pests' as const, label: `${t.pestAndDisease} (${crop.pest_diseases.length})` },
  { key: 'harvest' as const, label: t.harvestingGuide },
  { key: 'postharvest' as const, label: `${t.postHarvest} (${crop.products.length})` },
  ];

  return (
  <div className="space-y-6 pb-12">
  {/* Breadcrumbs */}
  <nav className="flex items-center space-x-2 text-xs text-agri-muted font-medium">
  <Link to="/" className="hover:text-canopy-700">Home</Link>
  <ChevronRight className="w-3.5 h-3.5" />
  <Link to="/crops" className="hover:text-canopy-700">Crop Library</Link>
  <ChevronRight className="w-3.5 h-3.5" />
  <span className="font-bold text-canopy-800">{crop.name}</span>
  </nav>

  {/* Hero Header Card with subtle Shader Header Strip */}
  <div className="glass-surface rounded-3xl overflow-hidden shadow-botanical">
  <div className="relative p-6 sm:p-8 bg-gradient-to-br from-canopy-950 via-canopy-900 to-monsoon-700 text-white overflow-hidden">
  <div className="absolute inset-0 opacity-65">
  <BotanicalShaderCanvas preset="aurora" intensity={1.0} />
  </div>
  <div className="absolute inset-0 bg-gradient-to-r from-canopy-950/75 via-canopy-950/40 to-transparent pointer-events-none" />

  <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
  <div className="md:col-span-2 space-y-4">
  <div className="flex flex-wrap items-center gap-2">
  <span className="bg-harvest-400 text-canopy-950 font-extrabold text-xs px-3 py-1 rounded-full">
  {crop.category}
  </span>
  <span className="bg-white/15 text-white font-semibold text-xs px-3 py-1 rounded-full border border-white/25">
  Season: {crop.season}
  </span>
  <span className="bg-white/15 text-canopy-200 font-semibold text-xs px-3 py-1 rounded-full border border-white/25">
  Difficulty: {crop.difficulty_level}
  </span>
  </div>

  <div>
  <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
  {crop.name}
  </h1>
  {crop.scientific_name && (
  <p className="text-sm italic text-harvest-200 mt-0.5">
  Botanical: {crop.scientific_name}
  </p>
  )}
  </div>

  <p className="text-sm text-white/85 leading-relaxed">
  {crop.description}
  </p>

  <div className="flex flex-wrap items-center gap-3 pt-2">
  <button
  onClick={handleToggleBookmark}
  className={`inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
  isSaved
  ? 'btn-harvest'
  : 'bg-white/15 hover:bg-white/25 text-white border border-white/30'
  }`}
  >
  {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
  <span>{isSaved ? t.saved : t.saveToLibrary}</span>
  </button>

  <button
  onClick={() => handleMarkProgress('cultivation')}
  className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-white text-canopy-900 hover:bg-canopy-50 transition-colors shadow-sm"
  >
  <CheckCircle2 className="w-4 h-4 text-canopy-600" />
  <span>Mark Module Studied</span>
  </button>

  {progressSaved && (
  <span className="text-xs text-harvest-200 font-bold flex items-center space-x-1 bg-black/30 px-3 py-1.5 rounded-lg">
  <CheckCircle2 className="w-3.5 h-3.5 text-canopy-300" />
  <span>Progress saved to account!</span>
  </span>
  )}
  </div>
  </div>

  {/* Image */}
  <div className="h-56 md:h-60 rounded-2xl overflow-hidden bg-white/10 border border-white/25 relative shadow-lg">
  {crop.image_path ? (
  <>
  <img
  src={crop.image_path}
  alt={crop.name}
  className="w-full h-full object-cover"
  />
  {CROP_IMAGE_CREDITS[crop.image_path] && (
  <span className="absolute bottom-1.5 right-2 rounded bg-black/45 px-1.5 py-0.5 text-[8px] font-medium text-white/75">
  {CROP_IMAGE_CREDITS[crop.image_path]}
  </span>
  )}
  </>
  ) : (
  <div className="w-full h-full flex items-center justify-center text-canopy-200">
  <Sprout className="w-16 h-16" />
  </div>
  )}
  </div>
  </div>
  </div>

  {/* Tab Navigation Bar */}
  <div className="bg-white/90 px-4 sm:px-6 py-2.5 flex space-x-2 overflow-x-auto text-xs font-bold border-t border-agri-border">
  {tabs.map((tab) => (
  <button
  key={tab.key}
  onClick={() => setActiveTab(tab.key)}
  className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
  activeTab === tab.key
  ? 'bg-gradient-to-r from-canopy-700 to-monsoon-600 text-white shadow-sm'
  : 'text-agri-muted hover:text-canopy-800 hover:bg-canopy-50'
  }`}
  >
  {tab.label}
  </button>
  ))}
  </div>
  </div>

  {/* Tab 1: Overview */}
  {activeTab === 'overview' && (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  <div className="glass-surface p-6 rounded-3xl space-y-4 border-t-4 border-t-terracotta-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <div className="w-8 h-8 rounded-lg bg-terracotta-100 text-terracotta-600 flex items-center justify-center">
  <Layers className="w-4 h-4" />
  </div>
  <span>Soil & Regional Suitability</span>
  </h3>
  <div className="space-y-3 text-xs leading-relaxed text-agri-muted">
  <div className="p-3 rounded-xl bg-terracotta-50/60 border border-terracotta-200/60">
  <strong className="text-terracotta-700 block mb-0.5">Recommended Soil Types:</strong>
  <p>{crop.soil_requirements}</p>
  </div>
  <div className="p-3 rounded-xl bg-canopy-50/60 border border-canopy-200/60">
  <strong className="text-canopy-800 block mb-0.5">Prime Growing Regions:</strong>
  <p>{crop.suitable_regions}</p>
  </div>
  <div className="p-3 rounded-xl bg-monsoon-50/70 border border-monsoon-200/60">
  <strong className="text-monsoon-700 block mb-0.5">Water Availability Requirement:</strong>
  <p>{crop.water_requirement} requirement level.</p>
  </div>
  </div>
  </div>

  <div className="glass-surface p-6 rounded-3xl space-y-4 border-t-4 border-t-harvest-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <div className="w-8 h-8 rounded-lg bg-harvest-100 text-harvest-700 flex items-center justify-center">
  <Sun className="w-4 h-4" />
  </div>
  <span>Climate & Temperature Thresholds</span>
  </h3>
  <div className="space-y-3 text-xs leading-relaxed text-agri-muted">
  <div className="p-3 rounded-xl bg-harvest-50/70 border border-harvest-200/70">
  <strong className="text-harvest-700 block mb-0.5">Agro-Climatic Parameters:</strong>
  <p>{crop.climate_requirements}</p>
  </div>
  <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200/70">
  <strong className="text-sky-800 block mb-0.5">Optimal Sowing Window:</strong>
  <p>{crop.season} season</p>
  </div>
  <div className="p-3 rounded-xl bg-canopy-50/60 border border-canopy-200/60">
  <strong className="text-canopy-800 block mb-0.5">Difficulty for Beginners:</strong>
  <p>{crop.difficulty_level} — structured guidance provided in cultivation tab.</p>
  </div>
  </div>
  </div>
  </div>
  )}

  {/* Tab 2: Cultivation Guide */}
  {activeTab === 'cultivation' && cg && (
  <div className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  <div className="glass-surface p-6 rounded-3xl space-y-3 border-l-4 border-l-terracotta-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <Wheat className="w-4 h-4 text-terracotta-500" />
  <span>1. {t.landPrep}</span>
  </h3>
  <p className="text-xs text-agri-muted leading-relaxed">{cg.land_preparation}</p>
  </div>

  <div className="glass-surface p-6 rounded-3xl space-y-3 border-l-4 border-l-canopy-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <Sprout className="w-4 h-4 text-canopy-600" />
  <span>2. Seed Selection & Treatment</span>
  </h3>
  <p className="text-xs text-agri-muted leading-relaxed">{cg.seed_selection}</p>
  </div>

  <div className="glass-surface p-6 rounded-3xl space-y-3 border-l-4 border-l-harvest-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <Calendar className="w-4 h-4 text-harvest-600" />
  <span>3. {t.sowing}</span>
  </h3>
  <p className="text-xs text-agri-muted leading-relaxed">{cg.sowing_method}</p>
  </div>

  <div className="glass-surface p-6 rounded-3xl space-y-3 border-l-4 border-l-monsoon-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <Droplet className="w-4 h-4 text-monsoon-600" />
  <span>4. {t.irrigation}</span>
  </h3>
  <p className="text-xs text-agri-muted leading-relaxed">{cg.irrigation}</p>
  </div>

  <div className="glass-surface p-6 rounded-3xl space-y-3 border-l-4 border-l-plum-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <Layers className="w-4 h-4 text-plum-600" />
  <span>5. {t.nutrients}</span>
  </h3>
  <p className="text-xs text-agri-muted leading-relaxed">{cg.nutrient_management}</p>
  </div>

  <div className="glass-surface p-6 rounded-3xl space-y-3 border-l-4 border-l-rose-500">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <AlertTriangle className="w-4 h-4 text-rose-600" />
  <span>6. {t.weedManagement}</span>
  </h3>
  <p className="text-xs text-agri-muted leading-relaxed">{cg.weed_management}</p>
  </div>
  </div>

  <div className="glass-surface p-6 rounded-3xl space-y-3">
  <h3 className="text-base font-extrabold text-agri-text flex items-center space-x-2">
  <Calendar className="w-4 h-4 text-canopy-600" />
  <span>Physiological {t.growthStages}</span>
  </h3>
  <p className="text-xs font-mono bg-gradient-to-r from-canopy-50 to-monsoon-50 border border-canopy-200 p-4 rounded-2xl text-canopy-900 leading-relaxed">
  {cg.growth_stages}
  </p>
  </div>

  {cg.beginner_mistakes && (
  <div className="bg-gradient-to-r from-harvest-50 to-terracotta-50 p-6 rounded-3xl border border-harvest-200 space-y-2 shadow-xs">
  <h3 className="text-sm font-extrabold text-terracotta-700 flex items-center space-x-2">
  <AlertTriangle className="w-4 h-4 text-harvest-600" />
  <span>{t.beginnerMistakes}</span>
  </h3>
  <p className="text-xs text-agri-text leading-relaxed">{cg.beginner_mistakes}</p>
  </div>
  )}
  </div>
  )}

  {/* Tab 3: Pests & Diseases */}
  {activeTab === 'pests' && (
  <div className="space-y-6">
  <div className="flex items-center justify-between">
  <h2 className="font-display text-xl font-bold text-agri-text">
  Common Pests & Diseases for {crop.name}
  </h2>
  <Link
  to={`/pests-diseases?crop_id=${crop.id}`}
  className="text-xs font-bold text-rose-700 bg-rose-100 hover:bg-rose-200 px-3 py-1.5 rounded-lg transition-colors"
  >
  Open in Health Explorer &rarr;
  </Link>
  </div>

  {crop.pest_diseases.length === 0 ? (
  <div className="p-8 text-center glass-surface rounded-3xl">
  <p className="text-xs text-agri-muted">No specific pest records recorded yet.</p>
  </div>
  ) : (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {crop.pest_diseases.map((item) => (
  <div
  key={item.id}
  className="glass-surface p-6 rounded-3xl space-y-3.5 border-t-4 border-t-rose-500"
  >
  <div className="flex items-center justify-between">
  <h3 className="text-base font-extrabold text-agri-text">{item.name}</h3>
  <span
  className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
  item.type === 'Pest'
  ? 'bg-harvest-100 text-harvest-700 border border-harvest-200'
  : 'bg-rose-100 text-rose-800 border border-rose-200'
  }`}
  >
  {item.type}
  </span>
  </div>

  <div className="text-xs text-agri-muted space-y-2.5">
  <div>
  <strong className="text-agri-text block">Symptoms:</strong>
  <p>{item.symptoms}</p>
  </div>
  <div>
  <strong className="text-agri-text block">Contributing Conditions:</strong>
  <p>{item.conditions}</p>
  </div>
  <div className="p-3 rounded-xl bg-canopy-50/80 border border-canopy-200">
  <strong className="text-canopy-800 block mb-0.5">Integrated Prevention (IPM):</strong>
  <p>{item.prevention}</p>
  </div>
  <div>
  <strong className="text-agri-text block">Management & Treatment:</strong>
  <p>{item.management}</p>
  </div>
  </div>

  {item.source_reference && (
  <div className="pt-2 border-t border-agri-border text-[10px] text-agri-muted italic">
  Source: {item.source_reference} (Reviewed: {item.last_reviewed_at || 'Recent'})
  </div>
  )}
  </div>
  ))}
  </div>
  )}
  </div>
  )}

  {/* Tab 4: Harvesting */}
  {activeTab === 'harvest' && hg && (
  <div className="space-y-6">
  <div className="glass-surface p-6 rounded-3xl space-y-4 border-t-4 border-t-sky-500">
  <h2 className="font-display text-xl font-bold text-agri-text flex items-center space-x-2">
  <Scissors className="w-5 h-5 text-sky-600" />
  <span>{t.harvestHeading}</span>
  </h2>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-agri-muted">
  <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/70">
  <strong className="text-sky-800 block mb-1">Maturity Indicators:</strong>
  <p className="leading-relaxed">{hg.maturity_indicators}</p>
  </div>
  <div className="p-4 rounded-2xl bg-harvest-50/70 border border-harvest-200/70">
  <strong className="text-harvest-700 block mb-1">Harvesting Window:</strong>
  <p className="leading-relaxed">{hg.approximate_harvest_period}</p>
  </div>
  <div className="p-4 rounded-2xl bg-canopy-50/70 border border-canopy-200/70">
  <strong className="text-canopy-800 block mb-1">Harvesting Technique:</strong>
  <p className="leading-relaxed">{hg.harvesting_method}</p>
  </div>
  <div className="p-4 rounded-2xl bg-terracotta-50/70 border border-terracotta-200/70">
  <strong className="text-terracotta-700 block mb-1">Post-Cut Handling Precautions:</strong>
  <p className="leading-relaxed">{hg.handling_precautions}</p>
  </div>
  </div>

  <div className="p-4 bg-gradient-to-r from-canopy-50 to-monsoon-50 rounded-2xl border border-canopy-200 text-xs text-agri-text">
  <strong className="font-extrabold text-canopy-800 block mb-1">Storage Preparation:</strong>
  <p className="leading-relaxed">{hg.storage_preparation}</p>
  </div>
  </div>
  </div>
  )}

  {/* Tab 5: Post-Harvest & Products */}
  {activeTab === 'postharvest' && (
  <div className="space-y-8">
  {phg && (
  <div className="glass-surface p-6 rounded-3xl space-y-4 border-t-4 border-t-plum-500">
  <h2 className="font-display text-xl font-bold text-agri-text flex items-center space-x-2">
  <PackageCheck className="w-5 h-5 text-plum-600" />
  <span>{t.valueAdditionHeading}</span>
  </h2>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-agri-muted">
  <div className="p-4 rounded-2xl bg-white/80 border border-agri-border">
  <strong className="text-agri-text block mb-1">Cleaning, Sorting & Grading:</strong>
  <p className="leading-relaxed">{phg.cleaning_and_grading}</p>
  </div>
  <div className="p-4 rounded-2xl bg-white/80 border border-agri-border">
  <strong className="text-agri-text block mb-1">Storage Protocol:</strong>
  <p className="leading-relaxed">{phg.storage_method}</p>
  </div>
  <div className="p-4 rounded-2xl bg-white/80 border border-agri-border">
  <strong className="text-agri-text block mb-1">Preservation Protocols:</strong>
  <p className="leading-relaxed">{phg.preservation_method}</p>
  </div>
  <div className="p-4 rounded-2xl bg-white/80 border border-agri-border">
  <strong className="text-agri-text block mb-1">Processing Methods:</strong>
  <p className="leading-relaxed">{phg.processing_method}</p>
  </div>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
  <div className="p-3.5 bg-canopy-50/80 rounded-2xl border border-canopy-200">
  <strong className="font-extrabold text-canopy-800 block mb-0.5">Food Uses</strong>
  <p className="text-[11px] text-agri-muted">{phg.food_uses}</p>
  </div>
  <div className="p-3.5 bg-monsoon-50/80 rounded-2xl border border-monsoon-200">
  <strong className="font-extrabold text-monsoon-700 block mb-0.5">Industrial Uses</strong>
  <p className="text-[11px] text-agri-muted">{phg.industrial_uses}</p>
  </div>
  <div className="p-3.5 bg-plum-50/80 rounded-2xl border border-purple-200">
  <strong className="font-extrabold text-plum-600 block mb-0.5">Valuable By-Products</strong>
  <p className="text-[11px] text-agri-muted">{phg.by_products}</p>
  </div>
  </div>
  </div>
  )}

  {/* Product Cards */}
  <div className="space-y-4">
  <h3 className="font-display text-lg font-bold text-agri-text">
  Value-Added Products ({crop.products.length})
  </h3>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {crop.products.map((prod) => (
  <div
  key={prod.id}
  className="glass-card-hover p-6 rounded-3xl space-y-3 border-t-4 border-t-plum-500"
  >
  <div className="flex items-center justify-between">
  <span className="text-[10px] font-extrabold uppercase tracking-wider text-plum-600 bg-plum-100 px-2.5 py-0.5 rounded-full">
  {prod.product_category}
  </span>
  <span className="text-xs text-agri-muted font-medium">
  Raw: {prod.raw_material}
  </span>
  </div>

  <h4 className="text-base font-extrabold text-agri-text">{prod.product_name}</h4>
  <p className="text-xs text-agri-muted leading-relaxed">
  {prod.processing_overview}
  </p>

  <div className="pt-2 border-t border-agri-border text-xs text-agri-muted space-y-1.5">
  <p><strong>Common Uses:</strong> {prod.common_uses}</p>
  <p><strong>Storage:</strong> {prod.storage_considerations}</p>
  <p className="text-canopy-700 font-bold bg-canopy-50 px-2.5 py-1.5 rounded-lg">
  <strong>Value Multiplication:</strong> {prod.potential_value_addition}
  </p>
  </div>
  </div>
  ))}
  </div>
  </div>
  </div>
  )}
  </div>
  );
};
