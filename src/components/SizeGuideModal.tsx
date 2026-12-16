import React, { useEffect } from 'react';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const SIZE_ROWS = [
  { size: 'XS', india: '32 / UK 6', bust: '32–33"', waist: '25–26"', hip: '35–36"' },
  { size: 'S', india: '34 / UK 8', bust: '34–35"', waist: '27–28"', hip: '37–38"' },
  { size: 'M', india: '36 / UK 10', bust: '36–37"', waist: '29–30"', hip: '39–40"' },
  { size: 'L', india: '38 / UK 12', bust: '38.5–40"', waist: '31.5–33"', hip: '41.5–43"' },
  { size: 'XL', india: '40 / UK 14', bust: '41.5–43"', waist: '34.5–36"', hip: '44.5–46"' },
];

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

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
        aria-labelledby="sg-title"
        className="w-full max-w-xl bg-white border border-fk-border rounded-[2px] p-6 flex flex-col gap-5 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-fk-border pb-3">
          <h3 id="sg-title" className="font-display text-[20px] font-semibold text-fk-ink">
            Indian Size &amp; Length Chart
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[2px] border border-fk-border text-fk-ink hover:bg-fk-canvas cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-fk-border bg-fk-canvas">
                <th className="py-2.5 px-3 text-[12px] font-semibold uppercase text-fk-ink-secondary">Size</th>
                <th className="py-2.5 px-3 text-[12px] font-semibold uppercase text-fk-ink-secondary">IN / UK</th>
                <th className="py-2.5 px-3 text-[12px] font-semibold uppercase text-fk-ink-secondary">Bust</th>
                <th className="py-2.5 px-3 text-[12px] font-semibold uppercase text-fk-ink-secondary">Waist</th>
                <th className="py-2.5 px-3 text-[12px] font-semibold uppercase text-fk-ink-secondary">Hip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fk-border-soft text-[14px] text-fk-ink tabular-nums">
              {SIZE_ROWS.map((row) => (
                <tr key={row.size}>
                  <td className="py-2.5 px-3 font-semibold">{row.size}</td>
                  <td className="py-2.5 px-3">{row.india}</td>
                  <td className="py-2.5 px-3">{row.bust}</td>
                  <td className="py-2.5 px-3">{row.waist}</td>
                  <td className="py-2.5 px-3">{row.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[13px] text-fk-ink-secondary">
          Midi hems measure 46&quot; (117 cm) from shoulder in Standard; Maxi gowns measure 58&quot; (147 cm). Between sizes? Size down for bias-cut silk slips.
        </p>
      </div>
    </div>
  );
};
