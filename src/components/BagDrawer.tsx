import React, { useEffect } from 'react';
import { formatINR } from '../data/dresses';
import { BagItem } from '../types/store';
import { SafeImage } from './SafeImage';

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onProceedToCheckout: () => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const savings = Math.max(0, mrpTotal - subtotal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        className="w-full max-w-md bg-white border-l border-fk-border h-full flex flex-col justify-between"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-fk-blue text-white">
          <h3 id="bag-title" className="font-display text-[18px] font-semibold">
            My Cart ({items.reduce((s, i) => s + i.qty, 0)})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[2px] text-white hover:bg-white/15 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 bg-fk-canvas">
          {items.length === 0 ? (
            <div className="bg-white p-8 rounded-[2px] text-center flex flex-col items-center gap-3 border border-fk-border-soft">
              <span className="material-symbols-outlined text-[40px] text-fk-ink-muted" aria-hidden="true">
                shopping_cart
              </span>
              <p className="text-[15px] font-semibold text-fk-ink">Your cart is empty!</p>
              <p className="text-[13px] text-fk-ink-muted">Add dresses from the collection to get started.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white p-4 rounded-[2px] border border-fk-border-soft flex gap-4"
              >
                {item.type === 'swatch-kit' ? (
                  <div className="w-20 h-24 rounded-[2px] shrink-0 bg-pastel-sage flex items-center justify-center border border-fk-border">
                    <div className="grid grid-cols-2 gap-1">
                      <span className="w-3 h-3 rounded-full bg-[#C8D5CD]" />
                      <span className="w-3 h-3 rounded-full bg-[#EBD5CE]" />
                      <span className="w-3 h-3 rounded-full bg-[#D9CEE3]" />
                      <span className="w-3 h-3 rounded-full bg-[#232938]" />
                    </div>
                  </div>
                ) : (
                  <div
                    className={`w-20 h-24 rounded-[2px] shrink-0 overflow-hidden ${
                      item.backdrop || 'bg-pastel-blush'
                    }`}
                  >
                    <SafeImage
                      src={item.img}
                      alt={item.name}
                      backdropClass={item.backdrop}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-[14px] font-semibold text-fk-ink leading-snug">
                      {item.name}
                    </h4>
                    <p className="text-[12px] text-fk-ink-muted mt-0.5">
                      {item.shadeName}
                      {item.size ? ` · Size ${item.size}` : ''}
                      {item.proportion ? ` · ${item.proportion.split(' ')[0]}` : ''}
                    </p>
                    <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
                      <span className="text-[16px] font-bold text-fk-ink">
                        {item.price === 0 ? 'Free' : formatINR(item.price * item.qty)}
                      </span>
                      {item.mrp > item.price && (
                        <span className="text-[12px] text-fk-ink-muted line-through">
                          {formatINR(item.mrp * item.qty)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-full border border-fk-border flex items-center justify-center font-semibold text-[14px] hover:bg-fk-canvas cursor-pointer"
                      >
                        −
                      </button>
                      <span className="text-[13px] font-semibold tabular-nums w-6 text-center border border-fk-border-soft py-0.5">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-full border border-fk-border flex items-center justify-center font-semibold text-[14px] hover:bg-fk-canvas cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="text-[12px] font-semibold uppercase text-fk-ink-secondary hover:text-fk-blue cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-5 border-t border-fk-border bg-white flex flex-col gap-3 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
          <div className="flex items-baseline justify-between">
            <span className="text-[14px] text-fk-ink-secondary">Total Amount</span>
            <span className="text-[20px] font-bold text-fk-ink tabular-nums">
              {formatINR(subtotal)}
            </span>
          </div>
          {savings > 0 && (
            <p className="text-[13px] font-semibold text-fk-green tabular-nums">
              You will save {formatINR(savings)} on this order
            </p>
          )}
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onProceedToCheckout}
            className="w-full rounded-[2px] bg-fk-orange hover:bg-[#EA5912] text-white py-3.5 font-semibold text-[15px] uppercase tracking-wide transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
};
