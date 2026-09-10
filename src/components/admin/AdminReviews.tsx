import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Star, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Review } from '../../types';
import {
  fetchAdminReviews,
  createReview,
  updateReview,
  deleteReview,
  toggleReview
} from '../../lib/api';

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRev, setEditingRev] = useState<Review | null>(null);

  // Form
  const [authorName, setAuthorName] = useState('');
  const [authorLocation, setAuthorLocation] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [isPublished, setIsPublished] = useState<number>(1);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminReviews();
      setReviews(data);
    } catch (err: any) {
      alert(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingRev(null);
    setAuthorName('');
    setAuthorLocation('Nairobi, Kenya');
    setRating(5);
    setComment('');
    setIsPublished(1);
    setModalOpen(true);
  };

  const openEditModal = (rev: Review) => {
    setEditingRev(rev);
    setAuthorName(rev.author_name);
    setAuthorLocation(rev.author_location);
    setRating(rev.rating);
    setComment(rev.comment);
    setIsPublished(rev.is_published);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingRev) {
        await updateReview(editingRev.id, {
          author_name: authorName,
          author_location: authorLocation,
          rating: Number(rating),
          comment,
          is_published: isPublished
        });
      } else {
        await createReview({
          author_name: authorName,
          author_location: authorLocation,
          rating: Number(rating),
          comment,
          is_published: isPublished
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to save review');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await deleteReview(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleReview(id);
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
            Guest Reviews & Feedback
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Moderate testimonials and ratings shown on the homepage.
          </p>
        </div>
        <button
          onClick={openAddModal}
          id="admin-add-review-btn"
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow flex items-center space-x-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
            <span className="text-xs mt-2 block">Loading reviews...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
                <tr>
                  <th className="p-4">Author</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Comment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="p-4 font-semibold text-white">
                      {r.author_name}
                    </td>
                    <td className="p-4 text-stone-400">
                      {r.author_location}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center text-amber-400">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-stone-300 max-w-sm truncate">
                      "{r.comment}"
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggle(r.id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                          r.is_published
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-stone-800 text-stone-400 border border-stone-700'
                        }`}
                      >
                        {r.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{r.is_published ? 'Published' : 'Hidden'}</span>
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(r)}
                        className="p-1.5 rounded-lg text-stone-300 hover:text-amber-400 hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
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

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-stone-900 border border-stone-700 p-6 shadow-2xl text-stone-100">
            <h3 className="text-xl font-bold font-serif text-white mb-4">
              {editingRev ? 'Edit Review' : 'Add Guest Testimonial'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Guest Name *
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. David & Laura W."
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Country / Origin *
                  </label>
                  <input
                    type="text"
                    required
                    value={authorLocation}
                    onChange={(e) => setAuthorLocation(e.target.value)}
                    placeholder="e.g. United Kingdom"
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                    Rating (1-5 Stars) *
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  >
                    <option value={5}>5 Stars (Exceptional)</option>
                    <option value={4}>4 Stars (Very Good)</option>
                    <option value={3}>3 Stars (Average)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                  Review Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share their experience, guide compliments, wildlife seen..."
                  className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="rev-published"
                  checked={isPublished === 1}
                  onChange={(e) => setIsPublished(e.target.checked ? 1 : 0)}
                  className="w-4 h-4 rounded text-amber-600 bg-stone-800 border-stone-700 focus:ring-amber-500"
                />
                <label htmlFor="rev-published" className="text-xs text-stone-300 font-medium cursor-pointer">
                  Display on public website testimonials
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
                  {saving ? 'Saving...' : 'Save Testimonial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
