import React from 'react';
import { OccasionFilter, ViewRoute } from '../types/store';

interface HeaderProps {
  currentView: ViewRoute;
  activeOccasion: OccasionFilter;
  wishlistOnly: boolean;
  wishlistCount: number;
  bagCount: number;
  onNavigateStorefront: (occasion?: OccasionFilter) => void;
  onNavigateBridesmaid: () => void;
  onNavigateAdmin: () => void;
  onOpenBag: () => void;
  onToggleWishlistFilter: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  activeOccasion,
  wishlistOnly,
  wishlistCount,
  bagCount,
  onNavigateStorefront,
  onNavigateBridesmaid,
  onNavigateAdmin,
  onOpenBag,
  onToggleWishlistFilter,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-fk-blue text-white shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateStorefront('All')}
          className="font-display italic text-[23px] font-extrabold tracking-tight text-white border-b-2 border-fk-yellow pb-0.5 hover:text-fk-yellow transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Maren &amp; Co.
        </button>

        {/* Zone 2: Standard 5 Single-Line Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => onNavigateStorefront('All')}
            className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              currentView === 'storefront' && activeOccasion === 'All' && !wishlistOnly
                ? 'text-fk-yellow underline underline-offset-8'
                : 'text-white/90 hover:text-white hover:underline underline-offset-8'
            }`}
          >
            All Dresses
          </button>
          <button
            type="button"
            onClick={() => onNavigateStorefront('Black Tie')}
            className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              currentView === 'storefront' && activeOccasion === 'Black Tie'
                ? 'text-fk-yellow underline underline-offset-8'
                : 'text-white/90 hover:text-white hover:underline underline-offset-8'
            }`}
          >
            Black Tie
          </button>
          <button
            type="button"
            onClick={onNavigateBridesmaid}
            className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              currentView === 'bridesmaid'
                ? 'text-fk-yellow underline underline-offset-8'
                : 'text-white/90 hover:text-white hover:underline underline-offset-8'
            }`}
          >
            Bridesmaid
          </button>
          <button
            type="button"
            onClick={onToggleWishlistFilter}
            aria-pressed={wishlistOnly}
            className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              wishlistOnly && currentView === 'storefront'
                ? 'text-fk-yellow underline underline-offset-8'
                : 'text-white/90 hover:text-white hover:underline underline-offset-8'
            }`}
          >
            Wishlist ({wishlistCount})
          </button>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className={`text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              currentView === 'admin'
                ? 'text-fk-yellow underline underline-offset-8'
                : 'text-white/90 hover:text-white hover:underline underline-offset-8'
            }`}
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 bg-white text-fk-blue hover:bg-fk-yellow hover:text-fk-ink px-4 py-2 rounded-[2px] font-semibold text-[14px] shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              shopping_cart
            </span>
            <span>
              Cart (<span className="tabular-nums">{bagCount}</span>)
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Nav */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center justify-around border-t border-white/15 px-3 py-2 overflow-x-auto gap-4"
      >
        <button
          type="button"
          onClick={() => onNavigateStorefront('All')}
          className={`text-[12px] font-medium whitespace-nowrap shrink-0 ${
            currentView === 'storefront' && activeOccasion === 'All' && !wishlistOnly
              ? 'text-fk-yellow underline underline-offset-4'
              : 'text-white/90'
          }`}
        >
          All Dresses
        </button>
        <button
          type="button"
          onClick={() => onNavigateStorefront('Black Tie')}
          className={`text-[12px] font-medium whitespace-nowrap shrink-0 ${
            currentView === 'storefront' && activeOccasion === 'Black Tie'
              ? 'text-fk-yellow underline underline-offset-4'
              : 'text-white/90'
          }`}
        >
          Black Tie
        </button>
        <button
          type="button"
          onClick={onNavigateBridesmaid}
          className={`text-[12px] font-medium whitespace-nowrap shrink-0 ${
            currentView === 'bridesmaid'
              ? 'text-fk-yellow underline underline-offset-4'
              : 'text-white/90'
          }`}
        >
          Bridesmaid
        </button>
        <button
          type="button"
          onClick={onNavigateAdmin}
          className={`text-[12px] font-medium whitespace-nowrap shrink-0 ${
            currentView === 'admin'
              ? 'text-fk-yellow underline underline-offset-4'
              : 'text-white/90'
          }`}
        >
          Admin
        </button>
      </nav>
    </header>
  );
};
