import React from 'react';
import { MessageSquare } from 'lucide-react';

interface WhatsAppButtonProps {
  whatsappNumber?: string;
  companyName?: string;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  whatsappNumber = '+254722550889',
  companyName = 'Safari Bora Kenya'
}) => {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
  const message = encodeURIComponent(`Hello ${companyName}, I would like to inquire about booking a safari tour in Kenya!`);
  const url = `https://wa.me/${cleanNumber}?text=${message}`;

  return (
    <aside aria-label="WhatsApp quick chat" className="fixed bottom-6 right-6 z-40 flex items-center group">
      {/* Tooltip on hover */}
      <span className="hidden sm:inline-block mr-3 px-3 py-1.5 rounded-lg bg-stone-900 text-stone-200 text-xs font-medium border border-stone-700 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
        Chat with a Safari Specialist on WhatsApp
      </span>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        id="floating-whatsapp-btn"
        className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl hover:shadow-emerald-600/50 hover:scale-110 active:scale-95 transition-all duration-300 relative"
        aria-label="Chat on WhatsApp"
      >
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 rounded-full border-2 border-stone-900 flex items-center justify-center">
          <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
        </span>
        <MessageSquare className="w-7 h-7" />
      </a>
    </aside>
  );
};
