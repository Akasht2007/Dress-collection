import React from 'react';
import { calcDiscountPct, formatINR } from '../data/dresses';
import {
  Dress,
  LengthFilter,
  OccasionFilter,
  PriceRangeFilter,
  SortMode,
} from '../types/store';
import { SafeImage } from './SafeImage';

interface StorefrontViewProps {
  dresses: Dress[];
  activeOccasion: OccasionFilter;
  activeLength: LengthFilter;
  activePriceRange: PriceRangeFilter;
  minRating: number;
  searchQuery: string;
  sortMode: SortMode;
  wishlistOnly: boolean;
  wishlistIds: Set<number>;
  selectedSwatches: Record<number, number>;
  onSelectOccasion: (occasion: OccasionFilter) => void;
  onSelectLength: (length: LengthFilter) => void;
  onSelectPriceRange: (range: PriceRangeFilter) => void;
  onSelectMinRating: (rating: number) => void;
  onSearchChange: (val: string) => void;
  onSortChange: (sort: SortMode) => void;
  onResetFilters: () => void;
  onSelectCardSwatch: (dressId: number, shadeIdx: number) => void;
  onToggleWishlist: (dressId: number) => void;
  onQuickAdd: (dress: Dress) => void;
  onOpenQuickView: (dressId: number) => void;
  onOpenDetail: (dressId: number) => void;
  onOpenSizeGuide: () => void;
  onNavigateBridesmaid: () => void;
}

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'featured', label: 'Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Top Rated' },
];

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  dresses,
  activeOccasion,
  activeLength,
  activePriceRange,
  minRating,
  searchQuery,
  sortMode,
  wishlistOnly,
  wishlistIds,
  selectedSwatches,
  onSelectOccasion,
  onSelectLength,
  onSelectPriceRange,
  onSelectMinRating,
  onSearchChange,
  onSortChange,
  onResetFilters,
  onSelectCardSwatch,
  onToggleWishlist,
  onQuickAdd,
  onOpenQuickView,
  onOpenDetail,
  onOpenSizeGuide,
  onNavigateBridesmaid,
}) => {
  const storefrontDresses = dresses.filter((d) => d.inStorefront);
  const heroDress =
    dresses.find((d) => d.id === 13 && d.inStorefront) ||
    storefrontDresses[0] ||
    dresses[0];

  const countByOccasion = (occ: OccasionFilter) =>
    occ === 'All'
      ? storefrontDresses.length
      : storefrontDresses.filter((d) => d.occasion === occ).length;

  const findThumb = (id: number, fallbackIdx: number) =>
    dresses.find((d) => d.id === id)?.img ||
    storefrontDresses[fallbackIdx]?.img ||
    heroDress?.img ||
    '';

  const categoryStrip: {
    label: string;
    subtitle: string;
    img: string;
    action: 'occasion' | 'bridesmaid';
    occasion?: OccasionFilter;
  }[] = [
    {
      label: 'All Dresses',
      subtitle: `${countByOccasion('All')} styles`,
      img: findThumb(1, 0),
      action: 'occasion',
      occasion: 'All',
    },
    {
      label: 'Black Tie',
      subtitle: `${countByOccasion('Black Tie')} floor gowns`,
      img: findThumb(13, 1),
      action: 'occasion',
      occasion: 'Black Tie',
    },
    {
      label: 'Garden Party',
      subtitle: `${countByOccasion('Garden Party')} daytime midis`,
      img: findThumb(11, 2),
      action: 'occasion',
      occasion: 'Garden Party',
    },
    {
      label: 'City Cocktail',
      subtitle: `${countByOccasion('City Cocktail')} evening wear`,
      img: findThumb(15, 4),
      action: 'occasion',
      occasion: 'City Cocktail',
    },
    {
      label: 'Bridesmaid Studio',
      subtitle: 'Color palette sets',
      img: findThumb(14, 0),
      action: 'bridesmaid',
    },
  ];

  const filteredDresses = storefrontDresses
    .filter((d) => {
      if (activeOccasion !== 'All' && d.occasion !== activeOccasion) return false;
      if (activeLength !== 'All' && d.length !== activeLength) return false;
      if (activePriceRange === 'under-10k' && d.price >= 10000) return false;
      if (activePriceRange === '10k-15k' && (d.price < 10000 || d.price > 15000)) return false;
      if (activePriceRange === 'above-15k' && d.price <= 15000) return false;
      if (minRating > 0 && d.rating < minRating) return false;
      if (wishlistOnly && !wishlistIds.has(d.id)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          d.name.toLowerCase().includes(q) ||
          d.fabric.toLowerCase().includes(q) ||
          d.fabricShort.toLowerCase().includes(q) ||
          d.occasion.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      if (sortMode === 'rating-desc') return b.rating - a.rating;
      return a.id - b.id;
    });

  const hasActiveFilters =
    activeOccasion !== 'All' ||
    activeLength !== 'All' ||
    activePriceRange !== 'all' ||
    minRating > 0 ||
    wishlistOnly ||
    searchQuery.trim().length > 0;

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-fk-canvas">
      {/* Top Category Strip with clear counts & subtitles */}
      <section className="bg-white border-b border-fk-border shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between sm:justify-center gap-6 lg:gap-14 overflow-x-auto">
          {categoryStrip.map((cat) => {
            const isSelected =
              cat.action === 'occasion' && cat.occasion === activeOccasion && !wishlistOnly;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => {
                  if (cat.action === 'bridesmaid') {
                    onNavigateBridesmaid();
                  } else if (cat.occasion) {
                    onSelectOccasion(cat.occasion);
                    scrollToCatalog();
                  }
                }}
                className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer"
              >
                <div
                  className={`w-14 h-14 rounded-full overflow-hidden border transition-colors ${
                    isSelected
                      ? 'border-fk-blue ring-2 ring-fk-blue/30'
                      : 'border-fk-border-soft group-hover:border-fk-blue'
                  }`}
                >
                  <SafeImage
                    src={cat.img}
                    alt={cat.label}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <span
                  className={`text-[13px] font-semibold whitespace-nowrap ${
                    isSelected ? 'text-fk-blue' : 'text-fk-ink group-hover:text-fk-blue'
                  }`}
                >
                  {cat.label}
                </span>
                <span className="text-[11px] text-fk-ink-muted whitespace-nowrap tabular-nums">
                  {cat.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clear Hero Showcase Banner */}
      <section className="max-w-[1440px] mx-auto px-3 lg:px-6 pt-3">
        <div className="bg-gradient-to-r from-[#174FB8] via-fk-blue to-[#357FF5] rounded-[2px] text-white overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-8 p-6 sm:p-10 flex flex-col justify-between gap-6">
              <div className="flex flex-col items-start gap-3">
                <span className="text-[12px] font-bold uppercase tracking-widest text-fk-yellow">
                  Maren &amp; Co. India · Wedding &amp; Occasion Store
                </span>
                <h1 className="font-display text-[28px] sm:text-[40px] font-bold leading-[1.15] text-balance max-w-2xl">
                  Silk &amp; occasion dresses tailored to your height and fit
                </h1>
                <p className="text-[15px] text-white/90 max-w-xl leading-relaxed">
                  Shop mulberry silk slips, embroidered organza midis, and brocade evening gowns in Indian sizes 32 to 40 — each available in Petite, Standard, and Tall hem lengths.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="rounded-[2px] bg-fk-yellow text-fk-ink hover:bg-[#FFD800] px-6 py-2.5 font-bold text-[14px] uppercase tracking-wide shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Browse All {storefrontDresses.length} Dresses
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateBridesmaid}
                    className="rounded-[2px] bg-white text-fk-blue hover:bg-fk-surface-subtle px-5 py-2.5 font-semibold text-[14px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Bridesmaid Color Studio
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="rounded-[2px] bg-white/15 hover:bg-white/25 text-white border border-white/35 px-5 py-2.5 font-semibold text-[14px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Indian Size Chart
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-white/90 pt-1 border-t border-white/15">
                  <span>Free Pan-India Express Delivery</span>
                  <span aria-hidden="true">·</span>
                  <span>UPI, Cards &amp; Cash on Delivery</span>
                  <span aria-hidden="true">·</span>
                  <span>Complimentary Studio Hemming</span>
                  <span aria-hidden="true">·</span>
                  <span>15-Day Easy Returns</span>
                </div>
              </div>
            </div>

            {heroDress && (
              <div className="lg:col-span-4 bg-white/10 p-5 sm:p-6 flex items-center justify-center">
                <div className="w-full max-w-[280px] bg-white rounded-[2px] p-3 text-fk-ink shadow-md flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-fk-ink-muted">
                    <span>Featured Arrival</span>
                    <span className="text-fk-green">{heroDress.rating.toFixed(1)} ★</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(heroDress.id)}
                    className={`aspect-[4/5] w-full overflow-hidden block cursor-pointer group ${heroDress.backdrop}`}
                  >
                    <SafeImage
                      src={heroDress.img}
                      alt={heroDress.name}
                      backdropClass={heroDress.backdrop}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform"
                    />
                  </button>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(heroDress.id)}
                      className="text-[14px] font-semibold truncate hover:text-fk-blue cursor-pointer text-left"
                    >
                      {heroDress.name}
                    </button>
                    <div className="flex items-baseline justify-between gap-2 tabular-nums">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[15px] font-bold text-fk-ink">
                          {formatINR(heroDress.price)}
                        </span>
                        <span className="text-[12px] text-fk-ink-muted line-through">
                          {formatINR(heroDress.mrp)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenQuickView(heroDress.id)}
                        className="text-[12px] font-semibold text-fk-blue hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Quick View
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-Width Dress Catalog */}
      <section id="catalog" className="max-w-[1440px] mx-auto px-3 lg:px-6 py-3">
        <div className="bg-white border border-fk-border-soft rounded-[2px] shadow-2xs">
            <div className="px-4 pt-3.5 pb-0 border-b border-fk-border-soft flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <div className="text-[12px] text-fk-ink-muted">
                    Home &rsaquo; Women &rsaquo; Dresses &rsaquo;{' '}
                    <span className="text-fk-ink font-medium">
                      {wishlistOnly
                        ? 'Saved Wishlist'
                        : activeOccasion === 'All'
                        ? 'All Occasion Dresses'
                        : activeOccasion}
                    </span>
                  </div>
                  <h2 className="font-display text-[18px] font-bold text-fk-ink tabular-nums">
                    Showing {filteredDresses.length}{' '}
                    {filteredDresses.length === 1 ? 'Dress' : 'Dresses'}
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="ml-3 text-[12px] font-semibold text-fk-blue hover:underline cursor-pointer"
                      >
                        Show all {storefrontDresses.length}
                      </button>
                    )}
                  </h2>
                </div>

                <div className="relative w-full sm:w-72">
                  <span
                    className="material-symbols-outlined text-[18px] text-fk-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search silk, brocade, organza..."
                    aria-label="Search dresses"
                    className="w-full rounded-[2px] border border-fk-border bg-fk-surface-subtle pl-9 pr-3 py-1.5 text-[13px] text-fk-ink placeholder:text-fk-ink-muted focus:border-fk-blue focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <span className="text-[13px] font-semibold text-fk-ink py-2">
                  Sort By
                </span>
                {SORT_OPTIONS.map((opt) => {
                  const isActive = sortMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onSortChange(opt.value)}
                      className={`text-[13px] py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'border-fk-blue text-fk-blue font-semibold'
                          : 'border-transparent text-fk-ink hover:text-fk-blue'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredDresses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
                {filteredDresses.map((dress) => {
                  const activeShadeIdx = selectedSwatches[dress.id] || 0;
                  const activeShade = dress.swatches[activeShadeIdx] || dress.swatches[0];
                  const isSaved = wishlistIds.has(dress.id);
                  const discount = calcDiscountPct(dress.price, dress.mrp);
                  const isOutOfStock = dress.stock === 0;
                  const displayImg = activeShade?.img || dress.img;

                  return (
                    <article
                      key={dress.id}
                      className="group flex flex-col justify-between bg-white border border-fk-border-soft hover:shadow-md transition-shadow rounded-[2px] p-3.5"
                    >
                      <div className="flex flex-col gap-2">
                        <div className={`relative aspect-[4/5] w-full overflow-hidden ${dress.backdrop}`}>
                          <button
                            type="button"
                            onClick={() => onOpenDetail(dress.id)}
                            className="w-full h-full block text-left cursor-pointer"
                            aria-label={`View ${dress.name}`}
                          >
                            <SafeImage
                              src={displayImg}
                              alt={`${dress.name} in ${activeShade.name}`}
                              backdropClass={dress.backdrop}
                              className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleWishlist(dress.id)}
                            aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
                            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-fk-border-soft flex items-center justify-center shadow-2xs cursor-pointer"
                          >
                            <span
                              className={`material-symbols-outlined text-[17px] ${
                                isSaved ? 'text-[#FF4343]' : 'text-fk-ink-muted'
                              }`}
                              style={
                                isSaved
                                  ? { fontVariationSettings: "'FILL' 1" }
                                  : undefined
                              }
                              aria-hidden="true"
                            >
                              favorite
                            </span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 text-[11px] font-semibold uppercase tracking-wide text-fk-ink-muted">
                          <span>{dress.occasion} · {dress.length}</span>
                          {isOutOfStock && (
                            <span className="text-fk-error">Sold Out</span>
                          )}
                        </div>

                        <h3 className="text-[15px] font-semibold text-fk-ink leading-snug line-clamp-1">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(dress.id)}
                            className="text-left hover:text-fk-blue cursor-pointer"
                          >
                            {dress.name}
                          </button>
                        </h3>

                        <p className="text-[13px] text-fk-ink-muted truncate">
                          {dress.fabricShort} · {activeShade.name}
                        </p>

                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-0.5 bg-fk-green text-white text-[11px] font-bold px-1.5 py-0.5 rounded-[3px] tabular-nums">
                            {dress.rating.toFixed(1)} ★
                          </span>
                          <span className="text-[12px] text-fk-ink-muted tabular-nums">
                            ({dress.reviewCount} reviews)
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-[17px] font-bold text-fk-ink">
                            {formatINR(dress.price)}
                          </span>
                          <span className="text-[13px] text-fk-ink-muted line-through">
                            {formatINR(dress.mrp)}
                          </span>
                          {discount > 0 && (
                            <span className="text-[12px] font-semibold text-fk-green">
                              {discount}% off
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-fk-border-soft">
                        <div className="flex items-center gap-1.5">
                          {dress.swatches.map((swatch, idx) => (
                            <button
                              key={swatch.name}
                              type="button"
                              onClick={() => onSelectCardSwatch(dress.id, idx)}
                              aria-label={`Select ${swatch.name} for ${dress.name}`}
                              title={swatch.name}
                              className={`w-4 h-4 rounded-full border cursor-pointer ${
                                idx === activeShadeIdx
                                  ? 'border-fk-blue ring-1 ring-fk-blue ring-offset-1'
                                  : 'border-fk-border'
                              }`}
                              style={{ backgroundColor: swatch.hex }}
                            />
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenQuickView(dress.id)}
                            className="rounded-[2px] border border-fk-border bg-white hover:border-fk-blue hover:text-fk-blue text-fk-ink px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Quick View
                          </button>
                          <button
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => onQuickAdd(dress)}
                            className="rounded-[2px] bg-fk-amber hover:bg-[#F39700] text-white px-3 py-1.5 text-[12px] font-semibold cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 px-6 text-center flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[42px] text-fk-ink-muted" aria-hidden="true">
                  search_off
                </span>
                <h3 className="font-display text-[20px] font-semibold text-fk-ink">
                  No dresses match your current filters
                </h3>
                <p className="text-[14px] text-fk-ink-muted max-w-md">
                  Try clearing one of your selected occasion, length, or budget filters to view all available silhouettes.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-1 rounded-[2px] bg-fk-blue text-white px-6 py-2.5 text-[14px] font-semibold hover:bg-fk-blue-dark cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            )}
        </div>
      </section>

      {/* Clear 3-Step Shopping Guide */}
      <section className="max-w-[1440px] mx-auto px-3 lg:px-6 pb-4">
        <div className="bg-white border border-fk-border-soft rounded-[2px] p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-fk-border-soft pb-3">
            <div>
              <h2 className="font-display text-[19px] font-bold text-fk-ink">
                How Ordering Works at Maren &amp; Co.
              </h2>
              <p className="text-[13px] text-fk-ink-muted">
                Clear sizing, tailored hem proportions, and pan-India delivery included with every order.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="text-[13px] font-semibold text-fk-blue hover:underline cursor-pointer whitespace-nowrap"
            >
              View Indian Size &amp; Height Guide &rsaquo;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <span className="font-display text-[18px] font-bold text-fk-blue tabular-nums shrink-0">
                01.
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-fk-ink">
                  Pick Occasion, Fabric &amp; Shade
                </h3>
                <p className="text-[13px] text-fk-ink-muted mt-0.5 leading-relaxed">
                  Preview multiple silk, organza, and brocade shades directly on each dress card, or coordinate a full bridal group in Bridesmaid Studio.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="font-display text-[18px] font-bold text-fk-blue tabular-nums shrink-0">
                02.
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-fk-ink">
                  Select Size &amp; Hem Proportion
                </h3>
                <p className="text-[13px] text-fk-ink-muted mt-0.5 leading-relaxed">
                  Choose Indian sizes 32 to 40 (XS–XL) with Petite (5&apos;3&quot;−), Standard, or Tall (5&apos;8&quot;+) cuts so you receive a ready-to-wear hem.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="font-display text-[18px] font-bold text-fk-blue tabular-nums shrink-0">
                03.
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-fk-ink">
                  Pay via UPI, Card or COD
                </h3>
                <p className="text-[13px] text-fk-ink-muted mt-0.5 leading-relaxed">
                  Enjoy free pan-India express shipping, doorstep Cash on Delivery, complimentary studio hemming, and 15-day hassle-free returns.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
