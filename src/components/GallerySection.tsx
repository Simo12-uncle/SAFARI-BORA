import React, { useState } from 'react';
import { Camera, X, ZoomIn } from 'lucide-react';
import { GalleryItem } from '../types';

interface GallerySectionProps {
  items: GalleryItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ items }) => {
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  return (
    <section id="gallery" className="py-20 bg-stone-900 text-stone-100 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-amber-500 font-semibold mb-2">
            <Camera className="w-3.5 h-3.5" />
            <span>Photographic Safari</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-white tracking-tight">
            Kenya Wildlife & Scenery Gallery
          </h2>
          <p className="mt-3 text-stone-300 text-base">
            Glimpses captured by our travelers and professional naturalist guides across Kenya’s greatest ecosystems.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              id={`gallery-item-${item.id}`}
              className="group relative h-72 rounded-2xl overflow-hidden cursor-pointer bg-stone-950 border border-stone-800 shadow-md hover:shadow-2xl transition-all"
            >
              <img
                src={item.photo}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

              {/* Caption Overlay */}
              <div className="absolute bottom-0 inset-x-0 p-5 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold font-serif text-white group-hover:text-amber-400 transition-colors">
                    {item.title}
                  </h3>
                  <div className="w-8 h-8 rounded-full bg-amber-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-4 h-4" />
                  </div>
                </div>
                {item.caption && (
                  <p className="text-xs text-stone-300 mt-1 line-clamp-2">
                    {item.caption}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/90 backdrop-blur-md p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-stone-900 rounded-2xl overflow-hidden border border-stone-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-stone-950/80 text-stone-300 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-h-[75vh] w-full overflow-hidden bg-black flex items-center justify-center">
              <img
                src={selectedItem.photo}
                alt={selectedItem.title}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>
            <div className="p-6 bg-stone-900">
              <h3 className="text-2xl font-bold font-serif text-white">
                {selectedItem.title}
              </h3>
              {selectedItem.caption && (
                <p className="text-sm text-stone-300 mt-2">
                  {selectedItem.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
