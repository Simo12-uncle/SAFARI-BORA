import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { GalleryItem } from '../../types';
import { fetchAdminGallery, createGalleryItem, deleteGalleryItem, uploadImage } from '../../lib/api';

export const AdminGallery: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form
  const [title, setTitle] = useState('');
  const [photo, setPhoto] = useState('');
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminGallery();
      setItems(data);
    } catch (err: any) {
      alert(err.message || 'Failed to load gallery');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPhoto(url);
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo || !title) {
      alert('Photo and title are required');
      return;
    }
    setSaving(true);
    try {
      await createGalleryItem({ title, photo, caption, is_published: 1 });
      setModalOpen(false);
      setTitle('');
      setPhoto('');
      setCaption('');
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to add gallery photo');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!window.confirm(`Delete "${itemTitle}" from gallery?`)) return;
    try {
      await deleteGalleryItem(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete photo');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white">
            Photo Gallery
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Upload and manage wildlife photography and safari moments displayed on the website.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          id="admin-add-photo-btn"
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow flex items-center space-x-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Photo</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-stone-400">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
          <span className="text-xs mt-2 block">Loading gallery photos...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl overflow-hidden bg-stone-900 border border-stone-800 shadow-md group relative flex flex-col justify-between"
            >
              <div className="relative h-48 w-full bg-stone-950">
                <img
                  src={item.photo}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => handleDelete(item.id, item.title)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-stone-950/80 text-stone-300 hover:text-rose-400 hover:bg-stone-900 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-white text-sm truncate">{item.title}</h4>
                {item.caption && (
                  <p className="text-xs text-stone-400 mt-1 line-clamp-2">{item.caption}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-stone-900 border border-stone-700 p-6 shadow-2xl text-stone-100">
            <h3 className="text-xl font-bold font-serif text-white mb-4">
              Add Photo to Gallery
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Photo Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Cheetah Hunt in Maasai Mara"
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Photo URL or File Upload *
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
                  <img src={photo} alt="Preview" className="w-full h-36 object-cover rounded-xl mt-2 border border-stone-700" />
                )}
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Caption (Optional)
                </label>
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="e.g. Dawn game drive encounter near the Mara River."
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-stone-800 flex justify-end space-x-3">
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
                  {saving ? 'Saving...' : 'Add Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
