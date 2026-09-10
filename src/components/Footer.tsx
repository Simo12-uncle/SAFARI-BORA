import React from 'react';
import { Compass, Phone, Mail, MapPin, ShieldCheck, Lock } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface FooterProps {
  settings: WebsiteSettings;
  onOpenAdmin: () => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onOpenAdmin, onOpenBooking }) => {
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-stone-950 text-stone-400 border-t border-stone-800 text-sm">
      {/* Top Banner */}
      <div className="border-b border-stone-900 py-10 bg-stone-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-amber-600 flex items-center justify-center text-white font-bold text-xl shadow">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-serif">
                Ready For Your Dream Kenya Safari?
              </h3>
              <p className="text-xs text-stone-400">
                Book online with instant M-Pesa (PayHero) confirmation or get a personalized quote.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenBooking}
            className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow hover:shadow-amber-600/30 transition-all cursor-pointer"
          >
            Start Booking Now
          </button>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Col 1: About */}
        <div>
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center text-white">
              <Compass className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-white font-serif">
              {settings.company_name || 'Safari Bora Kenya'}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-stone-400 mb-4">
            Licensed inbound tour operator in Kenya providing wildlife game drives, mountain trekking, cultural safaris, and beach getaways.
          </p>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-[11px] text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PayHero Verified M-Pesa Gateway</span>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="text-xs uppercase font-bold tracking-wider text-stone-200 mb-4">
            Navigation
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => scrollTo('home')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Home
              </button>
            </li>
            <li>
              <button onClick={() => scrollTo('destinations')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Destinations
              </button>
            </li>
            <li>
              <button onClick={() => scrollTo('packages')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Tour Packages
              </button>
            </li>
            <li>
              <button onClick={() => scrollTo('accommodations')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Accommodations
              </button>
            </li>
            <li>
              <button onClick={() => scrollTo('gallery')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Photo Gallery
              </button>
            </li>
            <li>
              <button onClick={() => scrollTo('about')} className="hover:text-amber-400 transition-colors cursor-pointer">
                About Our Agency
              </button>
            </li>
            <li>
              <button onClick={() => scrollTo('contact')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Contact & Location
              </button>
            </li>
          </ul>
        </div>

        {/* Col 3: Popular Destinations */}
        <div>
          <h4 className="text-xs uppercase font-bold tracking-wider text-stone-200 mb-4">
            Top Kenyan Safaris
          </h4>
          <ul className="space-y-2 text-xs">
            <li>Maasai Mara Great Migration</li>
            <li>Amboseli Kilimanjaro Elephants</li>
            <li>Diani Beach & Wasini Dolphin Tour</li>
            <li>Lake Nakuru Rhino & Bird Sanctuary</li>
            <li>Samburu Special Five Safari</li>
            <li>Tsavo West Mzima Springs Expedition</li>
          </ul>
        </div>

        {/* Col 4: Contact & Office */}
        <div>
          <h4 className="text-xs uppercase font-bold tracking-wider text-stone-200 mb-4">
            Nairobi Head Office
          </h4>
          <ul className="space-y-3 text-xs">
            <li className="flex items-start space-x-2">
              <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>{settings.address || 'Kilimani Business Plaza, Argwings Kodhek Rd, Nairobi, Kenya'}</span>
            </li>
            <li className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-amber-500 shrink-0" />
              <a href={`tel:${settings.phone}`} className="hover:text-amber-400">
                {settings.phone || '+254 722 550 889'}
              </a>
            </li>
            <li className="flex items-center space-x-2">
              <Mail className="w-4 h-4 text-amber-500 shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-amber-400">
                {settings.email || 'info@safaribora.co.ke'}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar with Admin Portal Link */}
      <div className="border-t border-stone-900 py-6 bg-stone-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>
            {settings.footer_text || '© 2026 Safari Bora Kenya Tours & Travel. All rights reserved.'}
          </p>

          <div className="flex items-center space-x-4">
            <span>Powered by PayHero M-Pesa</span>
            <span>•</span>
            <button
              onClick={onOpenAdmin}
              id="footer-admin-login-btn"
              className="flex items-center space-x-1.5 text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>Administrator Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
