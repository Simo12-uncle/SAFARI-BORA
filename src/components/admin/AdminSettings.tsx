import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, Upload, Loader2, Globe, ShieldCheck } from 'lucide-react';
import { WebsiteSettings } from '../../types';
import { fetchAdminSettings, updateAdminSettings, uploadImage } from '../../lib/api';

interface AdminSettingsProps {
  onSettingsSaved: (settings: WebsiteSettings) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ onSettingsSaved }) => {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const data = await fetchAdminSettings();
        setSettings(data);
      } catch (err: any) {
        alert(err.message || 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSuccessMsg(null);
    try {
      await updateAdminSettings(settings);
      setSuccessMsg('Website settings saved successfully and live on public site!');
      onSettingsSaved(settings);
    } catch (err: any) {
      alert(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImage(file);
      setSettings({ ...settings, logo_url: url });
    } catch (err: any) {
      alert(err.message || 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setUploadingHero(true);
    try {
      const url = await uploadImage(file);
      setSettings({ ...settings, hero_image: url });
    } catch (err: any) {
      alert(err.message || 'Hero image upload failed');
    } finally {
      setUploadingHero(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="p-12 text-center text-stone-400">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
        <span className="text-xs mt-2 block">Loading website settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white">
            Website Configuration & Branding
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Modify company details, hero banners, phone numbers, and Nairobi office location.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-emerald-200 text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Brand & Agency Section */}
        <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider text-amber-500 flex items-center space-x-2">
            <Globe className="w-4 h-4" />
            <span>Brand Identity</span>
          </h3>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Tourism Agency Name *
            </label>
            <input
              type="text"
              required
              value={settings.company_name}
              onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Logo URL or Upload
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.logo_url}
                onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                className="flex-1 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500"
              />
              <label className="px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 hover:text-white text-xs flex items-center space-x-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingLogo ? '...' : 'Upload'}</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </div>
        </div>

        {/* Hero Section Banner */}
        <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider text-amber-500">
            Homepage Hero Section
          </h3>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Hero Headline *
            </label>
            <input
              type="text"
              required
              value={settings.hero_title}
              onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Hero Subtitle / Description *
            </label>
            <textarea
              rows={2}
              required
              value={settings.hero_subtitle}
              onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Hero Background Photo
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.hero_image}
                onChange={(e) => setSettings({ ...settings, hero_image: e.target.value })}
                className="flex-1 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500"
              />
              <label className="px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 hover:text-white text-xs flex items-center space-x-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingHero ? '...' : 'Upload'}</span>
                <input type="file" accept="image/*" onChange={handleHeroUpload} className="hidden" />
              </label>
            </div>
            {settings.hero_image && (
              <img src={settings.hero_image} alt="" className="w-full h-32 object-cover rounded-xl mt-2 border border-stone-700" />
            )}
          </div>
        </div>

        {/* About Us Narrative */}
        <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider text-amber-500">
            About Us Narrative
          </h3>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Company Mission & Story
            </label>
            <textarea
              rows={4}
              required
              value={settings.about_us}
              onChange={(e) => setSettings({ ...settings, about_us: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>
        </div>

        {/* Contact Info & Office */}
        <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider text-amber-500">
            Contact & Location Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
                WhatsApp Support Number *
              </label>
              <input
                type="text"
                required
                value={settings.whatsapp}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Official Email Address *
            </label>
            <input
              type="email"
              required
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Nairobi Office Physical Address *
            </label>
            <input
              type="text"
              required
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Google Maps Embed URL
            </label>
            <input
              type="text"
              value={settings.google_maps_url}
              onChange={(e) => setSettings({ ...settings, google_maps_url: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-stone-300 mb-1">
              Footer Copyright Text
            </label>
            <input
              type="text"
              value={settings.footer_text}
              onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            id="admin-save-settings-btn"
            className="px-8 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-sm shadow hover:shadow-amber-600/30 transition-all flex items-center space-x-2 cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Website Settings</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
