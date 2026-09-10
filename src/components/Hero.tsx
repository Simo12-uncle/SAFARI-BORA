import React from 'react';
import { Compass, ShieldCheck, Award, Users, ChevronRight, Calendar, MapPin } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface HeroProps {
  settings: WebsiteSettings;
  onExploreClick: () => void;
  onOpenBooking: () => void;
}

export const Hero: React.FC<HeroProps> = ({ settings, onExploreClick, onOpenBooking }) => {
  return (
    <section id="home" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-stone-950">
      {/* Background Hero Image with Deep Contrast Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={settings.hero_image || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1920&q=85'}
          alt="Kenyan Safari Landscape"
          className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/75 to-stone-900/60" />
        <div className="absolute inset-0 bg-radial from-transparent via-stone-950/40 to-stone-950/90" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        {/* Welcome Tag */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-semibold tracking-wide uppercase mb-6 backdrop-blur-sm shadow-inner">
          <Compass className="w-4 h-4 text-amber-400 animate-spin-slow" />
          <span>Karibu Kenya • Licensed Tour & Safari Operator</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-serif text-white tracking-tight leading-[1.1] mb-6 drop-shadow-md">
          {settings.hero_title || 'Experience The Untamed Heart Of Kenya'}
        </h1>

        {/* Hero Subtitle */}
        <p className="max-w-2xl mx-auto text-stone-200 text-base sm:text-lg md:text-xl font-normal leading-relaxed mb-10 text-balance">
          {settings.hero_subtitle || 'From the majestic lions of Maasai Mara and Amboseli elephants under Kilimanjaro to the white sands of Diani Beach. Handcrafted tours with instant M-Pesa booking.'}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={onExploreClick}
            id="hero-explore-kenya-btn"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-base shadow-xl shadow-amber-600/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Explore Kenya Safaris</span>
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            onClick={onOpenBooking}
            id="hero-book-now-btn"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-stone-900/90 hover:bg-stone-800 text-stone-100 border border-stone-700 font-semibold text-base backdrop-blur-sm transition-all hover:border-amber-500/50 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Calendar className="w-5 h-5 text-amber-400" />
            <span>Plan Custom Booking</span>
          </button>
        </div>

        {/* Value Props & Trust Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-stone-800/80">
          <div className="flex flex-col items-center p-3 rounded-lg bg-stone-900/50 backdrop-blur-sm border border-stone-800/60">
            <ShieldCheck className="w-6 h-6 text-emerald-400 mb-1.5" />
            <span className="text-stone-100 font-semibold text-xs sm:text-sm">PayHero Live M-Pesa</span>
            <span className="text-stone-400 text-[11px]">Instant STK push payment</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-stone-900/50 backdrop-blur-sm border border-stone-800/60">
            <Award className="w-6 h-6 text-amber-400 mb-1.5" />
            <span className="text-stone-100 font-semibold text-xs sm:text-sm">TRA Accredited</span>
            <span className="text-stone-400 text-[11px]">Tourism Authority licensed</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-stone-900/50 backdrop-blur-sm border border-stone-800/60">
            <Users className="w-6 h-6 text-blue-400 mb-1.5" />
            <span className="text-stone-100 font-semibold text-xs sm:text-sm">Local Expert Guides</span>
            <span className="text-stone-400 text-[11px]">Silver & Gold KPSGA rated</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-stone-900/50 backdrop-blur-sm border border-stone-800/60">
            <MapPin className="w-6 h-6 text-rose-400 mb-1.5" />
            <span className="text-stone-100 font-semibold text-xs sm:text-sm">4x4 Land Cruisers</span>
            <span className="text-stone-400 text-[11px]">Pop-up roofs & binoculars</span>
          </div>
        </div>
      </div>
    </section>
  );
};
