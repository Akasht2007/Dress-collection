import React, { useState } from 'react';
import { calcDiscountPct, formatINR, PALETTES } from '../data/dresses';
import { PaletteKey } from '../types/store';
import { SafeImage } from './SafeImage';

interface BridesmaidStudioViewProps {
  onOpenDetail: (dressId: number) => void;
  onRequestSwatchKit: (paletteLabel: string) => void;
}

const PALETTE_KEYS: PaletteKey[] = ['sage', 'rose', 'lilac', 'ink'];

export const BridesmaidStudioView: React.FC<BridesmaidStudioViewProps> = ({
  onOpenDetail,
  onRequestSwatchKit,
}) => {
  const [selectedKey, setSelectedKey] = useState<PaletteKey>('sage');
  const [swatchConfirmed, setSwatchConfirmed] = useState<string | null>(null);

  const activePalette = PALETTES[selectedKey];

  const handleRequestSwatches = () => {
    onRequestSwatchKit(activePalette.label);
    setSwatchConfirmed(activePalette.label);
  };

  return (
    <div className="bg-fk-canvas py-3">
      <div className="max-w-[1440px] mx-auto px-3 lg:px-6 flex flex-col gap-3">
        <section className="bg-white border border-fk-border-soft rounded-[2px] p-6 lg:p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="text-[12px] font-bold uppercase tracking-widest text-fk-blue">
              Bridesmaid Palette Studio
            </span>
            <h1 className="font-display text-[28px] lg:text-[34px] font-bold text-fk-ink text-balance">
              Mix silhouettes in one cohesive color story
            </h1>
            <p className="text-[15px] text-fk-ink-secondary">
              Select a wedding palette below to compare four complementary dresses side by side, or add a complimentary 4-fabric swatch kit to your cart.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-2.5"
            role="tablist"
            aria-label="Wedding color palettes"
          >
            {PALETTE_KEYS.map((key) => {
              const p = PALETTES[key];
              const isActive = key === selectedKey;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedKey(key);
                    setSwatchConfirmed(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-[2px] border px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-fk-blue bg-fk-blue text-white'
                      : 'border-fk-border bg-white text-fk-ink hover:border-fk-blue'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: p.dotHex }}
                  />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-fk-border-soft rounded-[2px] p-6 lg:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-fk-border-soft pb-4">
            <div>
              <h2 className="font-display text-[22px] font-semibold text-fk-ink">
                {activePalette.title}
              </h2>
              <p className="text-[14px] text-fk-ink-muted">{activePalette.sub}</p>
            </div>
            <button
              type="button"
              onClick={handleRequestSwatches}
              className="rounded-[2px] bg-fk-amber hover:bg-[#F39700] text-white px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
            >
              Order Free Swatch Kit
            </button>
          </div>

          {swatchConfirmed && (
            <p className="rounded-[2px] bg-fk-green/10 border border-fk-green/25 px-4 py-3 text-[13px] font-semibold text-fk-green">
              Complimentary 4-fabric swatch kit ({swatchConfirmed}) added to your cart.
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {activePalette.dresses.map((d) => {
              const disc = calcDiscountPct(d.price, d.mrp);
              return (
                <article
                  key={`${activePalette.key}-${d.dressId}`}
                  className="h-full flex flex-col justify-between border border-fk-border-soft rounded-[2px] p-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(d.dressId)}
                      className={`group aspect-[4/5] w-full overflow-hidden rounded-[2px] ${d.bg} block text-left cursor-pointer`}
                    >
                      <SafeImage
                        src={d.img}
                        alt={d.name}
                        backdropClass={d.bg}
                        className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform"
                      />
                    </button>

                    <h3 className="text-[14px] font-semibold text-fk-ink pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(d.dressId)}
                        className="text-left hover:text-fk-blue cursor-pointer"
                      >
                        {d.name}
                      </button>
                    </h3>
                    <p className="text-[12px] text-fk-ink-muted">{d.role}</p>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center bg-fk-green text-white text-[11px] font-bold px-1.5 py-0.5 rounded-[3px] tabular-nums">
                        {d.rating.toFixed(1)} ★
                      </span>
                      <span className="text-[12px] text-fk-ink-muted tabular-nums">
                        ({d.reviewCount})
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-[16px] font-bold text-fk-ink">
                        {formatINR(d.price)}
                      </span>
                      <span className="text-[12px] text-fk-ink-muted line-through">
                        {formatINR(d.mrp)}
                      </span>
                      {disc > 0 && (
                        <span className="text-[12px] font-semibold text-fk-green">{disc}% off</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetail(d.dressId)}
                    className="mt-3 w-full rounded-[2px] bg-fk-blue hover:bg-fk-blue-dark text-white py-2 px-4 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Select Size &amp; Length
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
