import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Bed, Eye, EyeOff, Loader2, Upload, X } from 'lucide-react';
import { Accommodation } from '../../types';
import {
  fetchAdminAccommodations,
  createAccommodation,
  updateAccommodation,
  deleteAccommodation,
  toggleAccommodation,
  uploadImage
} from '../../lib/api';

export const AdminAccommodations: React.FC = () => {
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAcc, setEditingAcc] = useState<Accommodation | null>(null);

  // Form
  const [name, setName] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoInput, setPhotoInput] = useState('');
  const [description, setDescription] = useState('');
  const [roomType, setRoomType] = useState('Luxury Safari Tent');
  const [pricePerNight, setPricePerNight] = useState<number>(28000);
  const [facilities, setFacilities] = useState<string[]>([]);
  const [facilityInput, setFacilityInput] = useState('');
  const [isPublished, setIsPublished] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminAccommodations();
      setAccommodations(data);
    } catch (err: any) {
      alert(err.message || 'Failed to load accommodations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingAcc(null);
    setName('');
    setPhotos(['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80']);
    setPhotoInput('');
    setDescription('');
    setRoomType('Luxury Safari Tent');
    setPricePerNight(28000);
    setFacilities(['Private En-suite Bathroom', 'Veranda with Game View', 'Swimming Pool', 'Bush Dining', 'Free Wi-Fi in Lounge']);
    setIsPublished(1);
    setModalOpen(true);
  };

  const openEditModal = (acc: Accommodation) => {
    setEditingAcc(acc);
    setName(acc.name);
    setPhotos(acc.photos || []);
    setPhotoInput('');
    setDescription(acc.description);
    setRoomType(acc.room_type);
    setPricePerNight(acc.price_per_night);
    setFacilities(acc.facilities || []);
    setIsPublished(acc.is_published);
    setModalOpen(true);
  };

  const addFacility = () => {
    if (!facilityInput.trim()) return;
    setFacilities([...facilities, facilityInput.trim()]);
    setFacilityInput('');
  };

  const removeFacility = (idx: number) => {
    setFacilities(facilities.filter((_, i) => i !== idx));
  };

  const addPhotoUrl = () => {
    if (!photoInput.trim()) return;
    setPhotos([...photos, photoInput.trim()]);
    setPhotoInput('');
  };

  const removePhoto = (idx: number) => {
    setPhotos(photos.filter((_, i) => i !== idx));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPhotos([...photos, url]);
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
      if (editingAcc) {
        await updateAccommodation(editingAcc.id, {
          name,
          photos,
          description,
          room_type: roomType,
          price_per_night: Number(pricePerNight),
          facilities,
          is_published: isPublished
        });
      } else {
        await createAccommodation({
          name,
          photos,
          description,
          room_type: roomType,
          price_per_night: Number(pricePerNight),
          facilities,
          is_published: isPublished
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to save accommodation');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, accName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${accName}"?`)) return;
    try {
      await deleteAccommodation(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleAccommodation(id);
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
            Accommodations Manager
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Manage safari lodges, tented camps, and coastal resorts.
          </p>
        </div>
        <button
          onClick={openAddModal}
          id="admin-add-accommodation-btn"
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow flex items-center space-x-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Accommodation</span>
        </button>
      </div>

      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
            <span className="text-xs mt-2 block">Loading accommodations...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
                <tr>
                  <th className="p-4">Photo</th>
                  <th className="p-4">Lodge / Camp Name</th>
                  <th className="p-4">Room Type</th>
                  <th className="p-4">Price / Night</th>
                  <th className="p-4">Facilities</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {accommodations.map((acc) => (
                  <tr key={acc.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="p-4">
                      <img
                        src={acc.photos?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'}
                        alt=""
                        className="w-14 h-10 rounded-lg object-cover bg-stone-950 border border-stone-700"
                      />
                    </td>
                    <td className="p-4 font-semibold text-white">
                      {acc.name}
                      <span className="block text-stone-400 text-[11px] font-normal truncate max-w-xs">
                        {acc.description}
                      </span>
                    </td>
                    <td className="p-4 text-stone-200 flex items-center space-x-1">
                      <Bed className="w-3.5 h-3.5 text-amber-500" />
                      <span>{acc.room_type}</span>
                    </td>
                    <td className="p-4 font-bold text-amber-400">
                      KES {acc.price_per_night.toLocaleString()}
                    </td>
                    <td className="p-4 text-stone-300">
                      <span className="text-xs font-semibold text-white">
                        {acc.facilities?.length || 0} amenities
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggle(acc.id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                          acc.is_published
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-stone-800 text-stone-400 border border-stone-700'
                        }`}
                      >
                        {acc.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{acc.is_published ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(acc)}
                        className="p-1.5 rounded-lg text-stone-300 hover:text-amber-400 hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(acc.id, acc.name)}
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
              {editingAcc ? 'Edit Accommodation' : 'Add Accommodation Option'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Accommodation Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Mara Serena Safari Lodge"
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Room Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    placeholder="e.g. Deluxe Safari Tent, Suite, Beachfront Villa"
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Price / Night (KES) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pricePerNight}
                    onChange={(e) => setPricePerNight(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Photos manager */}
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Photos (URL or Upload)
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={photoInput}
                    onChange={(e) => setPhotoInput(e.target.value)}
                    placeholder="Paste image URL..."
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={addPhotoUrl}
                    className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-400 text-xs font-semibold border border-stone-700 cursor-pointer"
                  >
                    Add URL
                  </button>
                  <label className="px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 hover:text-white text-xs flex items-center space-x-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? '...' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {photos.map((p, idx) => (
                    <div key={idx} className="relative group w-16 h-12 rounded-lg overflow-hidden border border-stone-700">
                      <img src={p} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute inset-0 bg-stone-950/80 text-rose-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe location, views, rooms, dining, and wildlife watering holes..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Facilities Tag List */}
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Available Facilities & Amenities
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={facilityInput}
                    onChange={(e) => setFacilityInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFacility();
                      }
                    }}
                    placeholder="e.g. Swimming pool, Bush spa, Wi-Fi"
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={addFacility}
                    className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-400 text-xs font-semibold border border-stone-700 cursor-pointer"
                  >
                    Add Facility
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {facilities.map((fac, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-stone-800 text-xs text-stone-200 border border-stone-700"
                    >
                      <span>{fac}</span>
                      <button
                        type="button"
                        onClick={() => removeFacility(idx)}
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
                  id="acc-published"
                  checked={isPublished === 1}
                  onChange={(e) => setIsPublished(e.target.checked ? 1 : 0)}
                  className="w-4 h-4 rounded text-amber-600 bg-stone-800 border-stone-700 focus:ring-amber-500"
                />
                <label htmlFor="acc-published" className="text-xs text-stone-300 font-medium cursor-pointer">
                  Publish to accommodations catalog immediately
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
                  {saving ? 'Saving...' : 'Save Accommodation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
