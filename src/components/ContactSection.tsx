import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { WebsiteSettings } from '../types';
import { submitContact } from '../lib/api';

interface ContactSectionProps {
  settings: WebsiteSettings;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await submitContact(formData);
      setSuccessMsg(res.message || 'Thank you! Your safari inquiry has been received.');
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit inquiry. Please call or WhatsApp us.');
    } finally {
      setLoading(false);
    }
  };

  const whatsappNum = (settings.whatsapp || '+254722550889').replace(/[^0-9]/g, '');

  return (
    <section id="contact" className="py-20 bg-stone-900 text-stone-100 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-amber-500 font-semibold mb-2">
            <Mail className="w-3.5 h-3.5" />
            <span>Get In Touch</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-white tracking-tight">
            Contact Safari Bora Kenya
          </h2>
          <p className="mt-3 text-stone-300 text-base">
            Have questions about custom safari itineraries, group bookings, or seasonal wildlife migrations? Talk to our Nairobi specialists today.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details & Map Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Phone */}
            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-stone-850 bg-stone-950/70 border border-stone-800">
              <div className="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-500 flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs uppercase font-bold text-stone-400">Direct Phone Calls</h4>
                <a
                  href={`tel:${settings.phone || '+254722550889'}`}
                  className="text-lg font-bold text-white hover:text-amber-400 transition-colors block mt-0.5"
                >
                  {settings.phone || '+254 722 550 889'}
                </a>
                <p className="text-xs text-stone-400 mt-1">Daily 7:00 AM - 10:00 PM EAT</p>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-stone-850 bg-stone-950/70 border border-stone-800">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs uppercase font-bold text-stone-400">Official WhatsApp</h4>
                <a
                  href={`https://wa.me/${whatsappNum}?text=Hello%20Safari%20Bora%20Kenya,%20I%20am%20interested%20in%20a%20tour`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-bold text-emerald-400 hover:text-emerald-300 transition-colors block mt-0.5"
                >
                  Chat with a Safari Consultant
                </a>
                <p className="text-xs text-stone-400 mt-1">Instant responses & custom quote PDFs</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-stone-850 bg-stone-950/70 border border-stone-800">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs uppercase font-bold text-stone-400">Email Inquiries</h4>
                <a
                  href={`mailto:${settings.email || 'info@safaribora.co.ke'}`}
                  className="text-base sm:text-lg font-bold text-white hover:text-blue-400 transition-colors block mt-0.5"
                >
                  {settings.email || 'info@safaribora.co.ke'}
                </a>
                <p className="text-xs text-stone-400 mt-1">Detailed quotations within 2 hours</p>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start space-x-4 p-5 rounded-2xl bg-stone-850 bg-stone-950/70 border border-stone-800">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs uppercase font-bold text-stone-400">Nairobi Operations Office</h4>
                <p className="text-sm font-medium text-stone-200 mt-0.5">
                  {settings.address || 'Kilimani Business Plaza, Argwings Kodhek Rd, Suite 4B, Nairobi, Kenya'}
                </p>
              </div>
            </div>

            {/* Google Maps Embed */}
            {settings.google_maps_url && (
              <div className="rounded-2xl overflow-hidden border border-stone-800 shadow-md h-52 w-full bg-stone-950">
                <iframe
                  src={settings.google_maps_url}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Safari Bora Kenya Office Map"
                />
              </div>
            )}
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="p-8 sm:p-10 rounded-3xl bg-stone-950 border border-stone-800 shadow-2xl">
              <h3 className="text-2xl font-bold font-serif text-white mb-2">
                Send Us A Message
              </h3>
              <p className="text-stone-400 text-sm mb-6">
                Tell us your travel dates, preferred national parks, and party size. We will respond promptly.
              </p>

              {successMsg && (
                <div className="mb-6 p-4 rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-emerald-200 text-sm flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="mb-6 p-4 rounded-xl bg-rose-950/80 border border-rose-600/60 text-rose-200 text-sm flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe / Sarah Kimani"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="your.email@domain.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1.5">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="+254 7..."
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1.5">
                    Your Travel Inquiries / Safari Wishlist *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="How many days are you planning? Interested in Maasai Mara Great Migration, Diani Beach, or Amboseli elephants?"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  id="submit-contact-form-btn"
                  className="w-full py-4 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-amber-600/30 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'Sending Inquiry...' : 'Submit Safari Inquiry'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
