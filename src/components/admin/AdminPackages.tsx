import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Clock, Eye, EyeOff, Loader2, Upload, X } from 'lucide-react';
import { TourPackage } from '../../types';
import {
  fetchAdminPackages,
  createPackage,
  updatePackage,
  deletePackage,
  togglePackage,
  uploadImage
} from '../../lib/api';

export const AdminPackages: React.FC = () => {
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<TourPackage | null>(null);

  // Form
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState('');
  const [description, setDescription] = useState('');
  const [days, setDays] = useState<number>(3);
  const [price, setPrice] = useState<number>(45000);
  const [includedServices, setIncludedServices] = useState<string[]>([]);
  const [serviceInput, setServiceInput] = useState('');
  const [isPublished, setIsPublished] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminPackages();
      setPackages(data);
    } catch (err: any) {
      alert(err.message || 'Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingPkg(null);
    setName('');
    setPhoto('https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80');
    setDescription('');
    setDays(3);
    setPrice(48000);
    setIncludedServices([
      '4x4 Land Cruiser with pop-up roof',
      'Certified English-speaking safari guide',
      'Park entrance & conservation fees',
      'Full board safari lodge accommodation'
    ]);
    setIsPublished(1);
    setModalOpen(true);
  };

  const openEditModal = (pkg: TourPackage) => {
    setEditingPkg(pkg);
    setName(pkg.name);
    setPhoto(pkg.photo);
    setDescription(pkg.description);
    setDays(pkg.days);
    setPrice(pkg.price);
    setIncludedServices(pkg.included_services || []);
    setIsPublished(pkg.is_published);
    setModalOpen(true);
  };

  const addService = () => {
    if (!serviceInput.trim()) return;
    setIncludedServices([...includedServices, serviceInput.trim()]);
    setServiceInput('');
  };

  const removeService = (index: number) => {
    setIncludedServices(includedServices.filter((_, i) => i !== index));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPhoto(url);
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingPkg) {
        await updatePackage(editingPkg.id, {
          name,
          photo,
          description,
          days: Number(days),
          price: Number(price),
          included_services: includedServices,
          is_published: isPublished
        });
      } else {
        await createPackage({
          name,
          photo,
          description,
          days: Number(days),
          price: Number(price),
          included_services: includedServices,
          is_published: isPublished
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to save package');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, pkgName: string) => {
    if (!window.confirm(`Are you sure you want to delete package "${pkgName}"?`)) return;
    try {
      await deletePackage(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await togglePackage(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to toggle status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white">
            Tour Packages Manager
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Configure safari itineraries, prices in KES, duration, and inclusions.
          </p>
        </div>
        <button
          onClick={openAddModal}
          id="admin-add-package-btn"
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow flex items-center space-x-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Package</span>
        </button>
      </div>

      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
            <span className="text-xs mt-2 block">Loading tour packages...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
                <tr>
                  <th className="p-4">Photo</th>
                  <th className="p-4">Package Name</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Price (KES)</th>
                  <th className="p-4">Included Services</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {packages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="p-4">
                      <img
                        src={pkg.photo}
                        alt=""
                        className="w-14 h-10 rounded-lg object-cover bg-stone-950 border border-stone-700"
                      />
                    </td>
                    <td className="p-4 font-semibold text-white">
                      {pkg.name}
                      <span className="block text-stone-400 text-[11px] font-normal truncate max-w-xs">
                        {pkg.description}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-stone-300 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>{pkg.days} Days</span>
                    </td>
                    <td className="p-4 font-bold text-amber-400">
                      KES {pkg.price.toLocaleString()}
                    </td>
                    <td className="p-4 text-stone-300">
                      <span className="text-xs font-semibold text-white">
                        {pkg.included_services?.length || 0} features
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggle(pkg.id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                          pkg.is_published
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-stone-800 text-stone-400 border border-stone-700'
                        }`}
                      >
                        {pkg.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{pkg.is_published ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(pkg)}
                        className="p-1.5 rounded-lg text-stone-300 hover:text-amber-400 hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(pkg.id, pkg.name)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-rose-400 hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-xl rounded-2xl bg-stone-900 border border-stone-700 p-6 shadow-2xl text-stone-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold font-serif text-white mb-4">
              {editingPkg ? 'Edit Tour Package' : 'Create New Safari Package'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 3-Day Maasai Mara Big Five Safari"
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Duration (Days) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Price in KES (per person) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Main Photo URL or Upload *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                  <label className="px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 hover:text-white text-xs flex items-center space-x-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? '...' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                {photo && (
                  <img src={photo} alt="Preview" className="w-full h-28 object-cover rounded-xl mt-2 border border-stone-700" />
                )}
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Package Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail the itinerary, wildlife encounters, and accommodation highlights..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Included Services Tag List */}
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Included Services (Checklist Items)
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={serviceInput}
                    onChange={(e) => setServiceInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addService();
                      }
                    }}
                    placeholder="e.g. Park fees, 4x4 Jeep, All meals"
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={addService}
                    className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-400 text-xs font-semibold border border-stone-700 cursor-pointer"
                  >
                    Add Service
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {includedServices.map((srv, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-stone-800 text-xs text-stone-200 border border-stone-700"
                    >
                      <span>{srv}</span>
                      <button
                        type="button"
                        onClick={() => removeService(idx)}
                        className="text-stone-400 hover:text-rose-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="pkg-published"
                  checked={isPublished === 1}
                  onChange={(e) => setIsPublished(e.target.checked ? 1 : 0)}
                  className="w-4 h-4 rounded text-amber-600 bg-stone-800 border-stone-700 focus:ring-amber-500"
                />
                <label htmlFor="pkg-published" className="text-xs text-stone-300 font-medium cursor-pointer">
                  Publish to public tours catalog immediately
                </label>
              </div>

              <div className="pt-4 border-t border-stone-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold shadow cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
