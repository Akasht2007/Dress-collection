import React from 'react';
import { OccasionFilter } from '../types/store';

interface FooterProps {
  onNavigateStorefront: (occasion?: OccasionFilter) => void;
  onNavigateBridesmaid: () => void;
  onNavigateAdmin: () => void;
  onOpenSizeGuide: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateStorefront,
  onNavigateBridesmaid,
  onNavigateAdmin,
  onOpenSizeGuide,
}) => {
  return (
    <footer className="bg-[#172337] text-white mt-8 border-t border-[#2D3B52]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-semibold tracking-wider text-[#878787] uppercase mb-1">
            About Maren &amp; Co. India
          </span>
          <p className="text-[13px] text-white/85 leading-relaxed">
            An independent dress marketplace dedicated to mulberry silk slips, pleated midis, and evening gowns tailored for Indian celebrations.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 items-start">
          <span className="text-[12px] font-semibold tracking-wider text-[#878787] uppercase mb-1">
            Shop by Occasion
          </span>
          <button
            type="button"
            onClick={() => onNavigateStorefront('Black Tie')}
            className="text-[13px] text-white/90 hover:underline cursor-pointer"
          >
            Black Tie Gowns
          </button>
          <button
            type="button"
            onClick={() => onNavigateStorefront('Garden Party')}
            className="text-[13px] text-white/90 hover:underline cursor-pointer"
          >
            Garden Party Midis
          </button>
          <button
            type="button"
            onClick={() => onNavigateStorefront('City Cocktail')}
            className="text-[13px] text-white/90 hover:underline cursor-pointer"
          >
            City Cocktail Dresses
          </button>
          <button
            type="button"
            onClick={onNavigateBridesmaid}
            className="text-[13px] text-white/90 hover:underline cursor-pointer"
          >
            Bridesmaid Palette Studio
          </button>
        </div>

        <div className="flex flex-col gap-1.5 items-start">
          <span className="text-[12px] font-semibold tracking-wider text-[#878787] uppercase mb-1">
            Customer Care
          </span>
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="text-[13px] text-white/90 hover:underline cursor-pointer"
          >
            Indian Size &amp; Length Chart
          </button>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="text-[13px] text-white/90 hover:underline cursor-pointer"
          >
            Admin Console
          </button>
          <span className="text-[13px] text-white/80">15-Day Easy Returns</span>
          <span className="text-[13px] text-white/80">Complimentary Studio Hemming</span>
          <span className="text-[13px] text-white/80">Pan-India Express Delivery &amp; COD</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold tracking-wider text-[#878787] uppercase mb-1">
            Registered Office (India)
          </span>
          <span className="text-[13px] text-white/85">
            Linking Road, Bandra West, Mumbai 400050 &amp; Khan Market, New Delhi
          </span>
          <span className="text-[13px] text-white/80">atelier@marenco.in</span>
          <span className="text-[13px] text-white/75">+91 22 4890 3210 · IST 10 AM – 7 PM</span>
        </div>
      </div>

      <div className="border-t border-[#2D3B52] py-4 px-4 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4 text-[12px] text-white/75">
          <span>© 2026 Maren &amp; Co. India</span>
          <span>Free Pan-India Delivery · UPI &amp; Cash on Delivery · Complimentary Hemming</span>
        </div>
      </div>
    </footer>
  );
};
