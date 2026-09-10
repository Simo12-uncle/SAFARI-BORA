import React, { useState } from 'react';
import { Compass, Menu, X, Phone, MessageSquare, ShieldCheck, Lock } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface NavbarProps {
  settings: WebsiteSettings;
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ settings, onOpenBooking, onOpenAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-stone-900/95 backdrop-blur-md border-b border-stone-800 text-stone-100 shadow-md">
      {/* Top Utility Bar */}
      <div className="hidden md:flex justify-between items-center px-6 py-1.5 text-xs border-b border-stone-800 bg-stone-950/80 text-stone-400">
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Accredited Kenyan Tour Operator</span>
          </span>
          <span className="flex items-center space-x-1">
            <Phone className="w-3.5 h-3.5 text-amber-500" />
            <a href={`tel:${settings.phone}`} className="hover:text-amber-400 transition-colors">
              {settings.phone || '+254 722 550 889'}
            </a>
          </span>
          <span className="flex items-center space-x-1">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <a
              href={`https://wa.me/${(settings.whatsapp || '').replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-400 transition-colors"
            >
              WhatsApp Support
            </a>
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1 text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>M-Pesa Verified (PayHero)</span>
          </span>
          <button
            onClick={onOpenAdmin}
            id="nav-admin-portal-link"
            className="flex items-center space-x-1 text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
          >
            <Lock className="w-3 h-3" />
            <span>Admin Portal</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo & Brand */}
          <div
            onClick={() => scrollTo('home')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-lg shadow-amber-900/30 group-hover:scale-105 transition-transform">
              <Compass className="w-6 h-6 text-amber-100 animate-spin-slow" />
            </div>
            <div>
              <span className="block text-xl font-bold tracking-tight text-white font-serif">
                {settings.company_name || 'Safari Bora Kenya'}
              </span>
              <span className="block text-[11px] font-medium tracking-widest text-amber-500 uppercase">
                Tours & Travel Agency
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-8 text-sm font-medium">
            <button
              onClick={() => scrollTo('home')}
              id="nav-home"
              className="text-stone-300 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => scrollTo('destinations')}
              id="nav-destinations"
              className="text-stone-300 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Destinations
            </button>
            <button
              onClick={() => scrollTo('packages')}
              id="nav-packages"
              className="text-stone-300 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Tours
            </button>
            <button
              onClick={() => scrollTo('accommodations')}
              id="nav-accommodations"
              className="text-stone-300 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Accommodation
            </button>
            <button
              onClick={() => scrollTo('gallery')}
              id="nav-gallery"
              className="text-stone-300 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Gallery
            </button>
            <button
              onClick={() => scrollTo('about')}
              id="nav-about"
              className="text-stone-300 hover:text-amber-400 transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              onClick={() => scrollTo('contact')}
              id="nav-contact"
              className="text-stone-300 hover:text-amber-400 transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <button
              onClick={onOpenBooking}
              id="nav-book-safari-btn"
              className="px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold shadow-md hover:shadow-amber-600/30 transition-all cursor-pointer transform active:scale-95"
            >
              Book Safari
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center space-x-3">
            <button
              onClick={onOpenBooking}
              className="px-3.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold"
            >
              Book Now
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              id="nav-mobile-toggle"
              className="p-2 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors focus:outline-none"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-800 bg-stone-950 px-5 pt-4 pb-6 space-y-3">
          <button
            onClick={() => scrollTo('home')}
            className="block w-full text-left py-2 text-stone-200 hover:text-amber-400 text-base font-medium"
          >
            Home
          </button>
          <button
            onClick={() => scrollTo('destinations')}
            className="block w-full text-left py-2 text-stone-200 hover:text-amber-400 text-base font-medium"
          >
            Destinations
          </button>
          <button
            onClick={() => scrollTo('packages')}
            className="block w-full text-left py-2 text-stone-200 hover:text-amber-400 text-base font-medium"
          >
            Tours
          </button>
          <button
            onClick={() => scrollTo('accommodations')}
            className="block w-full text-left py-2 text-stone-200 hover:text-amber-400 text-base font-medium"
          >
            Accommodation
          </button>
          <button
            onClick={() => scrollTo('gallery')}
            className="block w-full text-left py-2 text-stone-200 hover:text-amber-400 text-base font-medium"
          >
            Gallery
          </button>
          <button
            onClick={() => scrollTo('about')}
            className="block w-full text-left py-2 text-stone-200 hover:text-amber-400 text-base font-medium"
          >
            About
          </button>
          <button
            onClick={() => scrollTo('contact')}
            className="block w-full text-left py-2 text-stone-200 hover:text-amber-400 text-base font-medium"
          >
            Contact
          </button>
          <div className="pt-3 border-t border-stone-800 flex flex-col space-y-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-center shadow"
            >
              Book Safari Now
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="flex items-center justify-center space-x-2 w-full py-2.5 text-stone-400 text-sm hover:text-amber-400"
            >
              <Lock className="w-4 h-4" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
