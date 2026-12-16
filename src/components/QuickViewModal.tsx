import React, { useEffect, useState } from 'react';
import { calcDiscountPct, formatINR } from '../data/dresses';
import { Dress, DressSize } from '../types/store';
import { SafeImage } from './SafeImage';

interface QuickViewModalProps {
  dress: Dress | null;
  initialShadeIdx: number;
  onClose: () => void;
  onOpenSizeGuide: () => void;
  onAddToBag: (dress: Dress, shadeIdx: number, size: DressSize) => void;
  onBuyNow: (dress: Dress, shadeIdx: number, size: DressSize) => void;
  onOpenDetail: (dressId: number) => void;
}

const SIZES: DressSize[] = ['XS', 'S', 'M', 'L', 'XL'];

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  dress,
  initialShadeIdx,
  onClose,
  onOpenSizeGuide,
  onAddToBag,
  onBuyNow,
  onOpenDetail,
}) => {
  const [shadeIdx, setShadeIdx] = useState(initialShadeIdx);
  const [size, setSize] = useState<DressSize>('S');

  useEffect(() => {
    setShadeIdx(initialShadeIdx);
    setSize('S');
  }, [dress, initialShadeIdx]);

  useEffect(() => {
    if (!dress) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dress, onClose]);

  if (!dress) return null;

  const activeShade = dress.swatches[shadeIdx] || dress.swatches[0];
  const displayImg = activeShade?.img || dress.img;
  const discount = calcDiscountPct(dress.price, dress.mrp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qv-title"
        className="w-full max-w-3xl bg-white border border-fk-border rounded-[2px] overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto shadow-xl"
      >
        <div className={`aspect-[3/4] ${dress.backdrop}`}>
          <SafeImage
            src={displayImg}
            alt={dress.name}
            backdropClass={dress.backdrop}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-fk-ink-muted">
                  Maren &amp; Co. · {dress.occasion}
                </span>
                <h3
                  id="qv-title"
                  className="font-display text-[20px] font-semibold text-fk-ink mt-0.5"
                >
                  {dress.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick view"
                className="inline-flex items-center justify-center w-8 h-8 rounded-[2px] border border-fk-border text-fk-ink hover:bg-fk-canvas shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-0.5 bg-fk-green text-white text-[12px] font-bold px-1.5 py-0.5 rounded-[3px] tabular-nums">
                {dress.rating.toFixed(1)} ★
              </span>
              <span className="text-[13px] text-fk-ink-muted tabular-nums">
                {dress.reviewCount} Ratings &amp; Reviews
              </span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-[24px] font-bold text-fk-ink tabular-nums">
                {formatINR(dress.price)}
              </span>
              <span className="text-[14px] text-fk-ink-muted line-through tabular-nums">
                {formatINR(dress.mrp)}
              </span>
              {discount > 0 && (
                <span className="text-[14px] font-semibold text-fk-green tabular-nums">
                  {discount}% off
                </span>
              )}
            </div>

            <p className="text-[14px] text-fk-ink-secondary leading-relaxed">
              {dress.description}
            </p>

            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[13px] font-semibold text-fk-ink">
                Color: <span className="font-normal text-fk-ink-secondary">{activeShade.name}</span>
              </span>
              <div className="flex items-center gap-2.5">
                {dress.swatches.map((swatch, idx) => (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={() => setShadeIdx(idx)}
                    aria-label={`Choose ${swatch.name}`}
                    className={`w-6 h-6 rounded-full border cursor-pointer ${
                      idx === shadeIdx
                        ? 'border-fk-blue ring-2 ring-fk-blue ring-offset-1'
                        : 'border-fk-border'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-fk-ink">Size</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSizeGuide();
                  }}
                  className="text-[13px] font-semibold text-fk-blue hover:underline cursor-pointer"
                >
                  Size Chart (IN)
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={`py-2 rounded-[2px] font-semibold text-[13px] border transition-colors cursor-pointer ${
                      sz === size
                        ? 'border-fk-blue text-fk-blue bg-fk-blue/5'
                        : 'bg-white text-fk-ink border-fk-border hover:border-fk-ink'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onAddToBag(dress, shadeIdx, size)}
                className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-fk-amber hover:bg-[#F39700] text-white py-3 font-semibold text-[14px] uppercase tracking-wide transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  shopping_cart
                </span>
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                onClick={() => onBuyNow(dress, shadeIdx, size)}
                className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-fk-orange hover:bg-[#EA5912] text-white py-3 font-semibold text-[14px] uppercase tracking-wide transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  bolt
                </span>
                <span>Buy Now</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDetail(dress.id);
              }}
              className="w-full text-center text-[13px] font-semibold text-fk-blue hover:underline py-1 cursor-pointer"
            >
              View Full Product Specifications &amp; Fit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
