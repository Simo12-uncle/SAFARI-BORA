import React from 'react';
import { MapPin, ArrowRight, Tag } from 'lucide-react';
import { Destination } from '../types';

interface DestinationsSectionProps {
  destinations: Destination[];
  onBookItem: (type: 'destination', item: Destination) => void;
}

export const DestinationsSection: React.FC<DestinationsSectionProps> = ({
  destinations,
  onBookItem
}) => {
  return (
    <section id="destinations" className="py-20 bg-stone-900 text-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-amber-500 font-semibold mb-2">
              <MapPin className="w-3.5 h-3.5" />
              <span>Magical Kenya</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
              Featured Destinations
            </h2>
            <p className="mt-2 text-stone-400 text-base max-w-xl">
              From iconic game reserves with the Big Five to idyllic coastal islands and Great Rift Valley lakes.
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-sm text-stone-400 font-medium">
            Showing {destinations.length} premier safari hubs
          </div>
        </div>

        {/* Destinations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {destinations.map((dest) => (
            <div
              key={dest.id}
              id={`destination-card-${dest.id}`}
              className="group rounded-2xl overflow-hidden bg-stone-800/80 border border-stone-700/80 hover:border-amber-500/50 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between"
            >
              {/* Destination Photo */}
              <div className="relative h-60 w-full overflow-hidden bg-stone-950">
                <img
                  src={dest.photo}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
                
                {/* Location Badge */}
                <div className="absolute bottom-3 left-3 flex items-center space-x-1 px-3 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-xs font-medium text-stone-200 border border-stone-700/60">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  <span>{dest.location}</span>
                </div>

                {/* Starting Price Tag */}
                {dest.starting_price > 0 && (
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-amber-600/90 backdrop-blur-md text-xs font-bold text-white shadow-md">
                    From KES {dest.starting_price.toLocaleString()}
                  </div>
                )}
              </div>

              {/* Destination Content */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold font-serif text-white mb-2 group-hover:text-amber-400 transition-colors">
                    {dest.name}
                  </h3>
                  <p className="text-stone-300 text-sm leading-relaxed line-clamp-3 mb-4">
                    {dest.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-700/60 flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-xs text-stone-400">
                    <Tag className="w-3.5 h-3.5 text-amber-500" />
                    <span>Customizable Itinerary</span>
                  </div>
                  <button
                    onClick={() => onBookItem('destination', dest)}
                    id={`book-destination-${dest.id}`}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow hover:shadow-amber-600/30 transition-all cursor-pointer"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
