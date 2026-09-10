import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MapPin, Eye, EyeOff, Loader2, Upload } from 'lucide-react';
import { Destination } from '../../types';
import {
  fetchAdminDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  toggleDestination,
  uploadImage
} from '../../lib/api';

export const AdminDestinations: React.FC = () => {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);

  // Form
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [startingPrice, setStartingPrice] = useState<number>(30000);
  const [isPublished, setIsPublished] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDestinations();
      setDestinations(data);
    } catch (err: any) {
      alert(err.message || 'Failed to load destinations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingDest(null);
    setName('');
    setPhoto('https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80');
    setLocation('Kenya');
    setDescription('');
    setStartingPrice(30000);
    setIsPublished(1);
    setModalOpen(true);
  };

  const openEditModal = (dest: Destination) => {
    setEditingDest(dest);
    setName(dest.name);
    setPhoto(dest.photo);
    setLocation(dest.location);
    setDescription(dest.description);
    setStartingPrice(dest.starting_price);
    setIsPublished(dest.is_published);
    setModalOpen(true);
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
      if (editingDest) {
        await updateDestination(editingDest.id, {
          name,
          photo,
          location,
          description,
          starting_price: Number(startingPrice),
          is_published: isPublished
        });
      } else {
        await createDestination({
          name,
          photo,
          location,
          description,
          starting_price: Number(startingPrice),
          is_published: isPublished
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to save destination');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, destName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${destName}"?`)) return;
    try {
      await deleteDestination(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleDestination(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to toggle status');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white">
            Destinations Directory
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Manage tourist hubs, national parks, and reserves displayed on the public website.
          </p>
        </div>
        <button
          onClick={openAddModal}
          id="admin-add-destination-btn"
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow flex items-center space-x-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Destination</span>
        </button>
      </div>

      {/* List Table */}
      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
            <span className="text-xs mt-2 block">Loading destinations...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
                <tr>
                  <th className="p-4">Photo</th>
                  <th className="p-4">Destination Name</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Starting Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {destinations.map((d) => (
                  <tr key={d.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="p-4">
                      <img
                        src={d.photo}
                        alt=""
                        className="w-14 h-10 rounded-lg object-cover bg-stone-950 border border-stone-700"
                      />
                    </td>
                    <td className="p-4 font-semibold text-white">
                      {d.name}
                      <span className="block text-stone-400 text-[11px] font-normal truncate max-w-xs">
                        {d.description}
                      </span>
                    </td>
                    <td className="p-4 flex items-center space-x-1 text-stone-300">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" />
                      <span>{d.location}</span>
                    </td>
                    <td className="p-4 font-bold text-amber-400">
                      KES {d.starting_price.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggle(d.id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                          d.is_published
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-stone-800 text-stone-400 border border-stone-700'
                        }`}
                      >
                        {d.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{d.is_published ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(d)}
                        className="p-1.5 rounded-lg text-stone-300 hover:text-amber-400 hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id, d.name)}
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
          <div className="relative w-full max-w-lg rounded-2xl bg-stone-900 border border-stone-700 p-6 shadow-2xl text-stone-100">
            <h3 className="text-xl font-bold font-serif text-white mb-4">
              {editingDest ? 'Edit Destination' : 'Add New Destination'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Destination Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maasai Mara National Reserve"
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Location / Region *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Narok County, South-Western Kenya"
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Starting Price (KES) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Destination Photo URL or Upload *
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
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the wildlife, seasons, landscapes, and highlight activities..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="dest-published"
                  checked={isPublished === 1}
                  onChange={(e) => setIsPublished(e.target.checked ? 1 : 0)}
                  className="w-4 h-4 rounded text-amber-600 bg-stone-800 border-stone-700 focus:ring-amber-500"
                />
                <label htmlFor="dest-published" className="text-xs text-stone-300 font-medium cursor-pointer">
                  Publish to public website immediately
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
                  {saving ? 'Saving...' : 'Save Destination'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
