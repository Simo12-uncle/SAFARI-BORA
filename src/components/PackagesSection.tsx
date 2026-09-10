import React from 'react';
import { Clock, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { TourPackage } from '../types';

interface PackagesSectionProps {
  packages: TourPackage[];
  onBookItem: (type: 'tour', item: TourPackage) => void;
}

export const PackagesSection: React.FC<PackagesSectionProps> = ({ packages, onBookItem }) => {
  return (
    <section id="packages" className="py-20 bg-stone-950 text-stone-100 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-amber-500 font-semibold mb-2">
            <Clock className="w-3.5 h-3.5" />
            <span>Curated Safari Experiences</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-white tracking-tight">
            Featured Tour Packages
          </h2>
          <p className="mt-3 text-stone-300 text-base sm:text-lg leading-relaxed">
            Carefully scheduled expeditions led by certified safari driver-guides. All packages include 4x4 Land Cruisers, park entrance fees, and luxury lodging.
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              id={`package-card-${pkg.id}`}
              className="rounded-2xl overflow-hidden bg-stone-900 border border-stone-800 hover:border-amber-500/50 shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              {/* Photo & Duration Badge */}
              <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-stone-950">
                <img
                  src={pkg.photo}
                  alt={pkg.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/20 to-transparent" />

                {/* Days Badge */}
                <div className="absolute top-4 left-4 flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-stone-950/80 backdrop-blur-md text-amber-400 font-bold text-xs border border-amber-500/30 shadow-md">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{pkg.days} Days / {pkg.days - 1} Nights</span>
                </div>

                {/* Price Pill */}
                <div className="absolute bottom-4 right-4 px-4 py-2 rounded-xl bg-amber-600 text-white shadow-lg backdrop-blur-md">
                  <span className="text-[11px] block uppercase font-medium text-amber-100">Package Price</span>
                  <span className="text-lg sm:text-xl font-bold">
                    KES {pkg.price.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-amber-200 block">per person</span>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl font-bold font-serif text-white mb-3 group-hover:text-amber-400 transition-colors">
                    {pkg.name}
                  </h3>
                  <p className="text-stone-300 text-sm sm:text-base leading-relaxed mb-6">
                    {pkg.description}
                  </p>

                  {/* Included Services Checklist */}
                  <div className="mb-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-3 flex items-center space-x-1">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Included In This Safari</span>
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-stone-300">
                      {pkg.included_services?.map((service, idx) => (
                        <li key={idx} className="flex items-start space-x-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="pt-6 border-t border-stone-800 flex items-center justify-between">
                  <div className="text-xs text-stone-400">
                    Pay securely via <strong className="text-emerald-400">M-Pesa (PayHero)</strong>
                  </div>
                  <button
                    onClick={() => onBookItem('tour', pkg)}
                    id={`book-package-${pkg.id}`}
                    className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow-md hover:shadow-amber-600/30 transition-all cursor-pointer transform active:scale-95"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
