import React from 'react';
import { Star, MessageSquareQuote, CheckCircle2 } from 'lucide-react';
import { Review } from '../types';

interface ReviewsSectionProps {
  reviews: Review[];
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ reviews }) => {
  return (
    <section className="py-20 bg-stone-950 text-stone-100 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 text-xs uppercase tracking-widest text-amber-500 font-semibold mb-2">
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <span>Traveler Experiences</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-white tracking-tight">
            What Our Guests Say
          </h2>
          <p className="mt-3 text-stone-300 text-base">
            Verified testimonials from adventurers who explored Kenya’s wild parks with Safari Bora.
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-8 rounded-2xl bg-stone-900 border border-stone-800 hover:border-amber-500/40 transition-all flex flex-col justify-between shadow-lg relative"
            >
              <MessageSquareQuote className="w-10 h-10 text-amber-500/20 absolute top-6 right-6 pointer-events-none" />

              <div>
                {/* Star rating */}
                <div className="flex items-center space-x-1 mb-4 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-700'}`}
                    />
                  ))}
                </div>

                <p className="text-stone-200 text-sm sm:text-base leading-relaxed italic mb-6">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-stone-800 flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-1.5 font-bold text-white text-sm">
                    <span>{rev.author_name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <span className="text-xs text-stone-400">{rev.author_location}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-stone-800 text-stone-300 font-medium">
                  Verified Safari
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
