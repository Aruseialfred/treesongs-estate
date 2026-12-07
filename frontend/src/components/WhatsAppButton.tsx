import React from "react";
import { MessageCircle } from "lucide-react";
import { Plot } from "../types";

interface WhatsAppButtonProps {
  selectedPlot: Plot | null;
}

// Replace with your real Kenya WhatsApp sales number (country code 254, no + or leading 0)
const WHATSAPP_SALES_NUMBER = "254722486088";

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ selectedPlot }) => {
  const text = selectedPlot
    ? `Hello Treesongs Sales Team, I would like more details and a site visit for Plot ${selectedPlot.plot_number} (${selectedPlot.collection}).`
    : "Hello Treesongs Sales Team, I would like to enquire about available plots and book a site visit in Limuru.";

  const href = `https://wa.me/${WHATSAPP_SALES_NUMBER}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Treesongs Sales on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-xs font-semibold text-white shadow-xl hover:bg-[#1EBE5D] hover:scale-105 transition"
    >
      <MessageCircle className="w-4 h-4 fill-current" />
      <span className="hidden sm:inline">WhatsApp Sales</span>
    </a>
  );
};
