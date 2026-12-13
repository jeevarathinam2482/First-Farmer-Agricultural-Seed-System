import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { AdminStats, Crop } from '../types';
import { PageBanner } from '../components/ui/PageBanner';

export const AdminPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // New Crop Form Modal state
  const [showAddCrop, setShowAddCrop] = useState(false);
  const [newCropName, setNewCropName] = useState('');
  const [newScientificName, setNewScientificName] = useState('');
  const [newCategory, setNewCategory] = useState('Cereal');
  const [newDescription, setNewDescription] = useState('');
  const [newRegions, setNewRegions] = useState('South India');
  const [newSoil, setNewSoil] = useState('Loamy');
  const [newClimate] = useState('Warm tropical climate; 20-30°C');
  const [newSeason, setNewSeason] = useState('Kharif');
  const [newWater, setNewWater] = useState('Medium');
  const [newDifficulty] = useState('Beginner');
  const [newImage, setNewImage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
  fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
  try {
  setLoading(true);
  const [statsData, cropsData] = await Promise.all([
  api.get<AdminStats>('/admin/stats'),
  api.getCached<Crop[]>('/crops'),
  ]);
  setStats(statsData);
  setCrops(cropsData);
  } catch (err: any) {
  setFeedback({ text: err.detail || 'Failed to load administrator data.', type: 'error' });
  } finally {
  setLoading(false);
  }
  };

  const handleCreateCrop = async (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitting(true);
  setFeedback(null);

  try {
  const created = await api.post<Crop>('/crops', {
  name: newCropName.trim(),
  scientific_name: newScientificName.trim() || undefined,
  category: newCategory,
  description: newDescription.trim(),
  suitable_regions: newRegions.trim(),
  soil_requirements: newSoil.trim(),
  climate_requirements: newClimate.trim(),
  season: newSeason,
  water_requirement: newWater,
  difficulty_level: newDifficulty,
  image_path: newImage.trim() || undefined,
  is_published: true,
  });

  setCrops((prev) => [...prev, created]);
  setShowAddCrop(false);
  setFeedback({ text: `Crop '${created.name}' created successfully!`, type: 'success' });

  setNewCropName('');
  setNewScientificName('');
  setNewDescription('');
  } catch (err: any) {
  setFeedback({ text: err.detail || 'Failed to create crop record.', type: 'error' });
  } finally {
  setSubmitting(false);
  }
  };

  const handleDeleteCrop = async (cropId: number, cropName: string) => {
  const confirmDel = window.confirm(
  `Are you sure you want to delete crop '${cropName}' and all its associated guides? This destructive action cannot be undone.`
  );
  if (!confirmDel) return;

  try {
  await api.delete(`/crops/${cropId}`);
  setCrops((prev) => prev.filter((c) => c.id !== cropId));
  setFeedback({ text: `Crop '${cropName}' deleted successfully.`, type: 'success' });
  if (stats) {
  setStats({ ...stats, total_crops: Math.max(0, stats.total_crops - 1) });
  }
  } catch (err: any) {
  setFeedback({ text: err.detail || 'Failed to delete crop.', type: 'error' });
  }
  };

  if (loading) {
  return (
  <div className="flex items-center justify-center min-h-[60vh]">
  <div className="animate-spin rounded-full h-11 w-11 border-4 border-harvest-200 border-t-harvest-600" />
  </div>
  );
  }

  const statThemes = [
  'border-t-canopy-500 text-canopy-700',
  'border-t-monsoon-500 text-monsoon-700',
  'border-t-rose-500 text-rose-700',
  'border-t-plum-500 text-plum-600',
  'border-t-harvest-500 text-harvest-700',
  'border-t-sky-500 text-sky-700',
  ];

  return (
  <div className="space-y-8 pb-12">
  <PageBanner
  badge="Administrator Control Panel"
  title="Agricultural Platform Administration"
  description="Server-side role validated. Manage verified crops, agronomic records, and review user learning activity."
  icon={ShieldCheck}
  preset="harvest"
  rightSlot={
  <button
  onClick={() => setShowAddCrop(true)}
  className="btn-harvest px-4 py-2.5 text-xs space-x-2"
  >
  <Plus className="w-4 h-4" />
  <span>Add New Crop Record</span>
  </button>
  }
  />

  {feedback && (
  <div
  className={`p-4 rounded-2xl border text-xs flex items-center space-x-2 ${
  feedback.type === 'success'
  ? 'bg-canopy-50 border-canopy-200 text-agri-success'
  : 'bg-rose-50 border-rose-200 text-agri-error'
  }`}
  >
  {feedback.type === 'success' ? (
  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
  ) : (
  <AlertCircle className="w-4 h-4 flex-shrink-0" />
  )}
  <span>{feedback.text}</span>
  </div>
  )}

  {/* Stats Cards */}
  {stats && (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
  {[
  { label: 'Users', val: stats.total_users },
  { label: 'Crops', val: stats.total_crops },
  { label: 'Pests & Diseases', val: stats.total_pests_diseases },
  { label: 'Products', val: stats.total_products },
  { label: 'Bookmarks', val: stats.total_bookmarks },
  { label: 'Progress Records', val: stats.total_learning_records },
  ].map((item, idx) => (
  <div
  key={item.label}
  className={`glass-surface p-4 rounded-2xl border-t-4 ${statThemes[idx]}`}
  >
  <span className="text-[10px] font-extrabold uppercase tracking-wider text-agri-muted block">
  {item.label}
  </span>
  <div className="text-2xl font-black mt-0.5">{item.val}</div>
  </div>
  ))}
  </div>
  )}

  {/* Crops Table */}
  <div className="glass-surface rounded-3xl overflow-hidden">
  <div className="p-6 border-b border-agri-border flex items-center justify-between bg-white/60">
  <h2 className="font-display text-lg font-bold text-agri-text">
  Managed Crop Records ({crops.length})
  </h2>
  <span className="text-xs font-semibold text-canopy-700 bg-canopy-100 px-3 py-1 rounded-full">
  Database-backed entities
  </span>
  </div>

  <div className="overflow-x-auto">
  <table className="w-full text-left text-xs">
  <thead className="bg-canopy-50/80 border-b border-agri-border text-agri-muted font-extrabold uppercase tracking-wider text-[10px]">
  <tr>
  <th className="py-3 px-4">Crop Name</th>
  <th className="py-3 px-4">Category</th>
  <th className="py-3 px-4">Season</th>
  <th className="py-3 px-4">Soil Needs</th>
  <th className="py-3 px-4">Water</th>
  <th className="py-3 px-4 text-right">Actions</th>
  </tr>
  </thead>
  <tbody className="divide-y divide-agri-border/70">
  {crops.map((c) => (
  <tr key={c.id} className="hover:bg-canopy-50/50 transition-colors">
  <td className="py-3.5 px-4">
  <span className="font-extrabold text-agri-text block">{c.name}</span>
  <span className="italic text-[11px] text-agri-muted">{c.scientific_name || '—'}</span>
  </td>
  <td className="py-3.5 px-4 font-bold text-canopy-700">{c.category}</td>
  <td className="py-3.5 px-4 font-semibold text-agri-muted">{c.season}</td>
  <td className="py-3.5 px-4 text-agri-muted max-w-xs truncate">{c.soil_requirements}</td>
  <td className="py-3.5 px-4 text-monsoon-700 font-semibold">{c.water_requirement}</td>
  <td className="py-3.5 px-4 text-right space-x-2">
  <button
  onClick={() => handleDeleteCrop(c.id, c.name)}
  className="p-1.5 text-agri-muted hover:text-agri-error rounded-lg hover:bg-rose-50 transition-colors"
  title="Delete Crop Record"
  >
  <Trash2 className="w-4 h-4" />
  </button>
  </td>
  </tr>
  ))}
  </tbody>
  </table>
  </div>
  </div>

  {/* Recent Users Table */}
  {stats && stats.recent_users.length > 0 && (
  <div className="glass-surface rounded-3xl overflow-hidden">
  <div className="p-6 border-b border-agri-border bg-white/60">
  <h2 className="font-display text-lg font-bold text-agri-text">Recent Registered Users</h2>
  </div>
  <div className="overflow-x-auto">
  <table className="w-full text-left text-xs">
  <thead className="bg-canopy-50/80 border-b border-agri-border text-agri-muted font-extrabold uppercase tracking-wider text-[10px]">
  <tr>
  <th className="py-3 px-4">User</th>
  <th className="py-3 px-4">Email</th>
  <th className="py-3 px-4">Role</th>
  <th className="py-3 px-4">Language</th>
  <th className="py-3 px-4">Registered Date</th>
  </tr>
  </thead>
  <tbody className="divide-y divide-agri-border/70">
  {stats.recent_users.map((u) => (
  <tr key={u.id} className="hover:bg-canopy-50/50 transition-colors">
  <td className="py-3 px-4 font-extrabold text-agri-text">{u.full_name}</td>
  <td className="py-3 px-4 text-agri-muted">{u.email}</td>
  <td className="py-3 px-4">
  <span
  className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] uppercase tracking-wider ${
  u.role === 'admin'
  ? 'bg-harvest-100 text-harvest-700 border border-harvest-200'
  : 'bg-canopy-100 text-canopy-800 border border-canopy-200'
  }`}
  >
  {u.role}
  </span>
  </td>
  <td className="py-3 px-4 uppercase text-agri-muted font-bold">{u.preferred_language}</td>
  <td className="py-3 px-4 text-agri-muted">{new Date(u.created_at).toLocaleDateString()}</td>
  </tr>
  ))}
  </tbody>
  </table>
  </div>
  </div>
  )}

  {/* Add Crop Modal */}
  {showAddCrop && (
  <div className="fixed inset-0 z-50 bg-canopy-950/60 flex items-center justify-center p-4">
  <div className="glass-surface rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-botanical-lg">
  <div className="flex items-center justify-between pb-3 border-b border-agri-border">
  <h3 className="font-display text-xl font-bold text-agri-text">Create Agricultural Crop</h3>
  <button
  onClick={() => setShowAddCrop(false)}
  className="text-agri-muted hover:text-agri-text font-bold text-lg"
  >
  ✕
  </button>
  </div>

  <form onSubmit={handleCreateCrop} className="space-y-4 text-xs">
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
  <div>
  <label className="block font-extrabold text-agri-text mb-1">Crop Name *</label>
  <input
  type="text"
  value={newCropName}
  onChange={(e) => setNewCropName(e.target.value)}
  required
  placeholder="e.g. Barley"
  className="agri-input py-2"
  />
  </div>

  <div>
  <label className="block font-extrabold text-agri-text mb-1">Scientific Name</label>
  <input
  type="text"
  value={newScientificName}
  onChange={(e) => setNewScientificName(e.target.value)}
  placeholder="e.g. Hordeum vulgare"
  className="agri-input py-2"
  />
  </div>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
  <div>
  <label className="block font-extrabold text-agri-text mb-1">Category *</label>
  <select
  value={newCategory}
  onChange={(e) => setNewCategory(e.target.value)}
  className="agri-input py-2"
  >
  <option value="Cereal">Cereal</option>
  <option value="Vegetable">Vegetable</option>
  <option value="Fruit">Fruit</option>
  <option value="Cash Crop">Cash Crop</option>
  <option value="Pulse">Pulse</option>
  <option value="Millet">Millet</option>
  </select>
  </div>

  <div>
  <label className="block font-extrabold text-agri-text mb-1">Season *</label>
  <select
  value={newSeason}
  onChange={(e) => setNewSeason(e.target.value)}
  className="agri-input py-2"
  >
  <option value="Kharif">Kharif</option>
  <option value="Rabi">Rabi</option>
  <option value="Zaid">Zaid</option>
  <option value="Year-round">Year-round</option>
  </select>
  </div>

  <div>
  <label className="block font-extrabold text-agri-text mb-1">Water Need *</label>
  <select
  value={newWater}
  onChange={(e) => setNewWater(e.target.value)}
  className="agri-input py-2"
  >
  <option value="Low">Low</option>
  <option value="Medium">Medium</option>
  <option value="High">High</option>
  </select>
  </div>
  </div>

  <div>
  <label className="block font-extrabold text-agri-text mb-1">Description *</label>
  <textarea
  value={newDescription}
  onChange={(e) => setNewDescription(e.target.value)}
  required
  rows={3}
  placeholder="Overview of the crop and agricultural importance..."
  className="agri-input py-2"
  />
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
  <div>
  <label className="block font-extrabold text-agri-text mb-1">Soil Requirements *</label>
  <input
  type="text"
  value={newSoil}
  onChange={(e) => setNewSoil(e.target.value)}
  placeholder="e.g. Loamy, Sandy Loam"
  className="agri-input py-2"
  />
  </div>

  <div>
  <label className="block font-extrabold text-agri-text mb-1">Suitable Regions *</label>
  <input
  type="text"
  value={newRegions}
  onChange={(e) => setNewRegions(e.target.value)}
  placeholder="e.g. North India, Central India"
  className="agri-input py-2"
  />
  </div>
  </div>

  <div>
  <label className="block font-extrabold text-agri-text mb-1">Image URL</label>
  <input
  type="text"
  value={newImage}
  onChange={(e) => setNewImage(e.target.value)}
  placeholder="https://..."
  className="agri-input py-2"
  />
  </div>

  <div className="flex justify-end space-x-3 pt-3 border-t border-agri-border">
  <button
  type="button"
  onClick={() => setShowAddCrop(false)}
  className="px-4 py-2 border border-agri-border rounded-xl text-agri-muted hover:bg-agri-page font-bold text-xs"
  >
  Cancel
  </button>
  <button
  type="submit"
  disabled={submitting}
  className="px-5 py-2 btn-canopy text-xs disabled:opacity-50"
  >
  {submitting ? 'Creating...' : 'Save Crop'}
  </button>
  </div>
  </form>
  </div>
  </div>
  )}
  </div>
  );
};
