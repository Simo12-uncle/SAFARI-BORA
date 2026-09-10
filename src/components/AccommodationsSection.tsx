import React, { useState } from 'react';
import { Bed, Sparkles, ArrowRight, Check } from 'lucide-react';
import { Accommodation } from '../types';

interface AccommodationsSectionProps {
  accommodations: Accommodation[];
  onBookItem: (type: 'accommodation', item: Accommodation) => void;
}

export const AccommodationsSection: React.FC<AccommodationsSectionProps> = ({
  accommodations,
  onBookItem
}) => {
  const [activePhotoIdx, setActivePhotoIdx] = useState<Record<string, number>>({});

  const setPhoto = (accId: string, idx: number) => {
    setActivePhotoIdx(prev => ({ ...prev, [accId]: idx }));
  };

  return (
    <section id="accommodations" className="py-20 bg-stone-900 text-stone-100 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-amber-500 font-semibold mb-2">
            <Bed className="w-3.5 h-3.5" />
            <span>Handpicked Lodges & Resorts</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-white tracking-tight">
            Safari Accommodations
          </h2>
          <p className="mt-3 text-stone-300 text-base sm:text-lg leading-relaxed">
            Rest in comfort nestled inside national reserves and alongside the azure Indian Ocean. From luxury tented camps to boutique beachfront resorts.
          </p>
        </div>

        {/* Accommodations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {accommodations.map((acc) => {
            const currentIdx = activePhotoIdx[acc.id] || 0;
            const photos = acc.photos && acc.photos.length > 0 ? acc.photos : ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'];
            const currentPhoto = photos[currentIdx] || photos[0];

            return (
              <div
                key={acc.id}
                id={`accommodation-card-${acc.id}`}
                className="rounded-2xl overflow-hidden bg-stone-850 bg-stone-950/70 border border-stone-800 hover:border-amber-500/50 shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                {/* Photo Viewer */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-stone-950">
                  <img
                    src={currentPhoto}
                    alt={acc.name}
                    className="w-full h-full object-cover transition-all duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-transparent to-transparent" />

                  {/* Room Type Badge */}
                  <div className="absolute top-4 left-4 flex items-center space-x-1.5 px-3 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-stone-200 text-xs font-semibold border border-stone-700">
                    <Bed className="w-3.5 h-3.5 text-amber-400" />
                    <span>{acc.room_type}</span>
                  </div>

                  {/* Price per night */}
                  <div className="absolute bottom-4 right-4 px-4 py-2 rounded-xl bg-amber-600 text-white shadow-lg backdrop-blur-md">
                    <span className="text-[10px] block uppercase font-medium text-amber-100">Price Per Night</span>
                    <span className="text-base sm:text-lg font-bold">
                      KES {acc.price_per_night.toLocaleString()}
                    </span>
                  </div>

                  {/* Photo Thumbnails if multiple */}
                  {photos.length > 1 && (
                    <div className="absolute bottom-4 left-4 flex space-x-2">
                      {photos.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() => setPhoto(acc.id, idx)}
                          className={`w-10 h-8 rounded-md overflow-hidden border-2 transition-all ${idx === currentIdx ? 'border-amber-500 scale-105' : 'border-white/50 opacity-70 hover:opacity-100'}`}
                        >
                          <img src={p} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-bold font-serif text-white mb-2 group-hover:text-amber-400 transition-colors">
                      {acc.name}
                    </h3>
                    <p className="text-stone-300 text-sm leading-relaxed mb-5">
                      {acc.description}
                    </p>

                    {/* Facilities Chips */}
                    <div className="mb-6">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-3 flex items-center space-x-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Available Facilities</span>
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {acc.facilities?.map((facility, fIdx) => (
                          <span
                            key={fIdx}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-stone-800 border border-stone-700 text-xs text-stone-200"
                          >
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>{facility}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action CTA */}
                  <div className="pt-6 border-t border-stone-800 flex items-center justify-between">
                    <span className="text-xs text-stone-400">
                      Instant booking confirmation
                    </span>
                    <button
                      onClick={() => onBookItem('accommodation', acc)}
                      id={`book-accommodation-${acc.id}`}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs sm:text-sm shadow hover:shadow-amber-600/30 transition-all cursor-pointer transform active:scale-95"
                    >
                      <span>Book Room</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
