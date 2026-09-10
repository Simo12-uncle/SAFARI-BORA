import React from 'react';
import { Compass, ShieldCheck, HeartHandshake, Mountain, Award, Check } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface AboutSectionProps {
  settings: WebsiteSettings;
  onExploreClick: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ settings, onExploreClick }) => {
  return (
    <section id="about" className="py-20 bg-stone-950 text-stone-100 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-amber-500 font-semibold mb-3">
              <Compass className="w-3.5 h-3.5" />
              <span>About Safari Bora Kenya</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-white tracking-tight mb-6">
              Born In Kenya, Dedicated To Authentic Wild Journeys
            </h2>
            
            <div className="space-y-4 text-stone-300 text-base leading-relaxed mb-8">
              <p>
                {settings.about_us ||
                  'Safari Bora Kenya is a registered tour and safari agency based in Nairobi, Kenya. Our mission is to immerse travelers from across the globe in the untamed grandeur of East Africa while actively supporting local wildlife conservancies and indigenous communities.'}
              </p>
              <p>
                Every expedition is led by homegrown, silver and gold certified naturalist guides who grew up tracking wildlife and know every hidden corner of the Maasai Mara, Amboseli, and Samburu reserves.
              </p>
            </div>

            {/* Key Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="flex items-start space-x-3 p-4 rounded-xl bg-stone-900 border border-stone-800">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white text-sm">TRA Licensed & Bonded</h4>
                  <p className="text-xs text-stone-400 mt-0.5">Licensed by the Kenya Tourism Regulatory Authority.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-4 rounded-xl bg-stone-900 border border-stone-800">
                <Mountain className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white text-sm">Custom 4x4 Land Cruisers</h4>
                  <p className="text-xs text-stone-400 mt-0.5">Equipped with 360° photographic pop-up roofs and charging ports.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-4 rounded-xl bg-stone-900 border border-stone-800">
                <Award className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white text-sm">Transparent Pricing</h4>
                  <p className="text-xs text-stone-400 mt-0.5">Prices in KES with no hidden fees or extra surcharges.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-4 rounded-xl bg-stone-900 border border-stone-800">
                <HeartHandshake className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-white text-sm">Community Conservancies</h4>
                  <p className="text-xs text-stone-400 mt-0.5">Direct portion of tour proceeds funds Maasai community schools.</p>
                </div>
              </div>
            </div>

            <button
              onClick={onExploreClick}
              className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow hover:shadow-amber-600/30 transition-all cursor-pointer"
            >
              Browse Tour Packages
            </button>
          </div>

          {/* Right Image Composite Column */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-stone-700 bg-stone-900">
                <img
                  src="https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80"
                  alt="Kenya Safari Guide and Vehicle"
                  className="w-full h-[460px] object-cover"
                />
              </div>

              {/* Floating Stat Card */}
              <div className="absolute -bottom-6 -left-4 sm:-left-6 bg-stone-900/95 backdrop-blur-md p-5 rounded-2xl border border-stone-700 shadow-xl max-w-xs">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-500 flex items-center justify-center font-bold text-xl">
                    12+
                  </div>
                  <div>
                    <h5 className="font-bold text-white text-sm">Years of Experience</h5>
                    <p className="text-xs text-stone-400">Guiding thousands of happy safari travelers across Kenya.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
