import React, { useEffect, useState } from 'react';
import { calcDiscountPct, COORDINATE_IDS, formatINR } from '../data/dresses';
import { Dress, DressSize, ProportionLength } from '../types/store';
import { SafeImage } from './SafeImage';

interface DressDetailViewProps {
  dress: Dress;
  allDresses: Dress[];
  onBackToStorefront: () => void;
  onNavigateBridesmaid: () => void;
  onOpenDetail: (dressId: number) => void;
  onOpenSizeGuide: () => void;
  onAddToBag: (
    dress: Dress,
    shadeName: string,
    size: DressSize,
    proportion: ProportionLength,
    img: string
  ) => void;
  onBuyNow: (
    dress: Dress,
    shadeName: string,
    size: DressSize,
    proportion: ProportionLength,
    img: string
  ) => void;
}

const PROPORTIONS: { value: ProportionLength; label: string }[] = [
  { value: 'Petite (55")', label: "Petite · 5'3\"−" },
  { value: 'Standard (58")', label: 'Standard' },
  { value: 'Tall (61")', label: "Tall · 5'8\"+" },
];

const SIZES: DressSize[] = ['XS', 'S', 'M', 'L', 'XL'];

export const DressDetailView: React.FC<DressDetailViewProps> = ({
  dress,
  allDresses,
  onBackToStorefront,
  onNavigateBridesmaid,
  onOpenDetail,
  onOpenSizeGuide,
  onAddToBag,
  onBuyNow,
}) => {
  const [selectedShadeIdx, setSelectedShadeIdx] = useState(0);
  const [selectedProportion, setSelectedProportion] =
    useState<ProportionLength>('Standard (58")');
  const [selectedSize, setSelectedSize] = useState<DressSize>('S');
  const [activeImage, setActiveImage] = useState(dress.gallery[0]?.img || dress.img);
  const [activeAlt, setActiveAlt] = useState(dress.gallery[0]?.alt || dress.name);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [pincode, setPincode] = useState('400050');
  const [deliveryResult, setDeliveryResult] = useState(
    'Delivery to 400050 by Fri, 18 Dec | Free Express Shipping'
  );
  const [pincodeError, setPincodeError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedShadeIdx(0);
    setSelectedProportion('Standard (58")');
    setSelectedSize('S');
    setActiveImage(dress.gallery[0]?.img || dress.img);
    setActiveAlt(dress.gallery[0]?.alt || dress.name);
    setAddedFeedback(false);
  }, [dress]);

  const activeShade = dress.swatches[selectedShadeIdx] || dress.swatches[0];
  const discount = calcDiscountPct(dress.price, dress.mrp);
  const coordinateDresses = COORDINATE_IDS.map((id) =>
    allDresses.find((d) => d.id === id)
  )
    .filter((d): d is Dress => Boolean(d))
    .filter((d) => d.id !== dress.id);

  const handlePickShade = (idx: number) => {
    setSelectedShadeIdx(idx);
    const swatch = dress.swatches[idx];
    if (swatch?.img) {
      setActiveImage(swatch.img);
      setActiveAlt(`${dress.name} in ${swatch.name}`);
    }
    setAddedFeedback(false);
  };

  const handleAdd = () => {
    onAddToBag(
      dress,
      activeShade.name,
      selectedSize,
      selectedProportion,
      activeShade.img || dress.img
    );
    setAddedFeedback(true);
  };

  const handleBuy = () => {
    onBuyNow(
      dress,
      activeShade.name,
      selectedSize,
      selectedProportion,
      activeShade.img || dress.img
    );
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPincodeError('Enter a valid 6-digit Indian PIN code (e.g. 400050 or 110001).');
      return;
    }
    setPincodeError(null);
    setDeliveryResult(
      `Delivery to ${cleaned} by Fri, 18 Dec | Free Express Shipping & Cash on Delivery available`
    );
  };

  return (
    <div className="bg-fk-canvas py-3">
      <div className="max-w-[1440px] mx-auto px-3 lg:px-6 flex flex-col gap-3">
        {/* Main White Product Container */}
        <div className="bg-white border border-fk-border-soft rounded-[2px] p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Gallery + Dual CTA Buttons (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 flex flex-col gap-3">
            <div className="grid grid-cols-12 gap-2.5">
              <div className="col-span-2 flex flex-col gap-2">
                {dress.gallery.map((item, idx) => {
                  const isSelected = activeImage === item.img;
                  return (
                    <button
                      key={`${item.alt}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveImage(item.img);
                        setActiveAlt(item.alt);
                      }}
                      className={`aspect-[3/4] overflow-hidden rounded-[2px] border p-0.5 ${dress.backdrop} cursor-pointer ${
                        isSelected
                          ? 'border-fk-blue ring-1 ring-fk-blue'
                          : 'border-fk-border hover:border-fk-blue'
                      }`}
                    >
                      <SafeImage
                        src={item.img}
                        alt={item.alt}
                        backdropClass={dress.backdrop}
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>

              <div
                className={`col-span-10 aspect-[3/4] overflow-hidden border border-fk-border-soft rounded-[2px] ${dress.backdrop}`}
              >
                <SafeImage
                  src={activeImage}
                  alt={activeAlt}
                  backdropClass={dress.backdrop}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-fk-amber hover:bg-[#F39700] text-white py-3.5 font-bold text-[15px] uppercase tracking-wide shadow-xs transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  shopping_cart
                </span>
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                onClick={handleBuy}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-fk-orange hover:bg-[#EA5912] text-white py-3.5 font-bold text-[15px] uppercase tracking-wide shadow-xs transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  bolt
                </span>
                <span>Buy Now</span>
              </button>
            </div>

            {addedFeedback && (
              <p className="text-[13px] font-semibold text-fk-green text-center bg-fk-green/10 py-2 px-3 rounded-[2px]">
                Added {dress.name} ({activeShade.name}, Size {selectedSize}) to your Cart.
              </p>
            )}
          </div>

          {/* Right Product Info, Offers, Fit Configurator & Specs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-[12px] text-fk-ink-muted"
            >
              <button
                type="button"
                onClick={onBackToStorefront}
                className="hover:text-fk-blue cursor-pointer"
              >
                Home
              </button>
              <span>&rsaquo;</span>
              <button
                type="button"
                onClick={onBackToStorefront}
                className="hover:text-fk-blue cursor-pointer"
              >
                Dresses
              </button>
              <span>&rsaquo;</span>
              <span>{dress.occasion}</span>
              <span>&rsaquo;</span>
              <span className="text-fk-ink font-medium">{dress.name}</span>
            </nav>

            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-semibold uppercase tracking-wide text-fk-ink-muted">
                Maren &amp; Co.
              </span>
              <h1 className="font-display text-[24px] font-semibold text-fk-ink">
                {dress.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-0.5 bg-fk-green text-white text-[12px] font-bold px-2 py-0.5 rounded-[3px] tabular-nums">
                  {dress.rating.toFixed(1)} ★
                </span>
                <span className="text-[13px] font-medium text-fk-ink-muted tabular-nums">
                  {dress.reviewCount} Ratings &amp; Reviews
                </span>
              </div>

              <div className="flex flex-col gap-0.5 pt-1">
                <span className="text-[13px] font-semibold text-fk-green">
                  Special Price (Inclusive of all taxes)
                </span>
                <div className="flex items-baseline gap-3 tabular-nums">
                  <span className="text-[28px] font-bold text-fk-ink">
                    {formatINR(dress.price)}
                  </span>
                  <span className="text-[16px] text-fk-ink-muted line-through">
                    {formatINR(dress.mrp)}
                  </span>
                  {discount > 0 && (
                    <span className="text-[16px] font-bold text-fk-green">
                      {discount}% off
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[14px] text-fk-ink-secondary leading-relaxed pt-1">
                {dress.description}
              </p>
            </div>

            {/* Available Offers */}
            <div className="border border-fk-border-soft rounded-[2px] p-3.5 bg-fk-surface-subtle flex flex-col gap-2">
              <span className="text-[14px] font-semibold text-fk-ink">
                Available Offers
              </span>
              <ul className="flex flex-col gap-1.5 text-[13px] text-fk-ink">
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-fk-green mt-0.5" aria-hidden="true">
                    sell
                  </span>
                  <span>
                    <strong>UPI &amp; Bank Offer:</strong> 5% instant cashback on UPI &amp; select Indian debit/credit cards
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-fk-green mt-0.5" aria-hidden="true">
                    sell
                  </span>
                  <span>
                    <strong>Studio Offer:</strong> Complimentary custom hemming included with every dress order
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-fk-green mt-0.5" aria-hidden="true">
                    sell
                  </span>
                  <span>
                    <strong>Free Swatch Kit:</strong> Request matching silk &amp; crepe fabric swatches at zero cost
                  </span>
                </li>
              </ul>
            </div>

            {/* Color / Shade Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center pt-1">
              <span className="sm:col-span-3 text-[13px] font-semibold text-fk-ink-muted">
                Color
              </span>
              <div className="sm:col-span-9 flex items-center gap-3">
                {dress.swatches.map((swatch, idx) => (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={() => handlePickShade(idx)}
                    aria-label={swatch.name}
                    title={swatch.name}
                    className={`w-8 h-8 rounded-full border cursor-pointer ${
                      idx === selectedShadeIdx
                        ? 'border-fk-blue ring-2 ring-fk-blue ring-offset-2'
                        : 'border-fk-border'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
                <span className="text-[13px] font-medium text-fk-ink ml-1">
                  {activeShade.name}
                </span>
              </div>
            </div>

            {/* Proportion / Hem Length */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <span className="sm:col-span-3 text-[13px] font-semibold text-fk-ink-muted">
                Length
              </span>
              <div className="sm:col-span-9 flex flex-wrap gap-2">
                {PROPORTIONS.map((prop) => {
                  const isActive = selectedProportion === prop.value;
                  return (
                    <button
                      key={prop.value}
                      type="button"
                      onClick={() => {
                        setSelectedProportion(prop.value);
                        setAddedFeedback(false);
                      }}
                      className={`rounded-[2px] border py-2 px-3.5 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'border-fk-blue text-fk-blue bg-fk-blue/5'
                          : 'border-fk-border bg-white text-fk-ink hover:border-fk-ink'
                      }`}
                    >
                      {prop.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
              <span className="sm:col-span-3 text-[13px] font-semibold text-fk-ink-muted pt-2">
                Size
              </span>
              <div className="sm:col-span-9 flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {SIZES.map((sz) => {
                    const isActive = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          setSelectedSize(sz);
                          setAddedFeedback(false);
                        }}
                        className={`min-w-[48px] rounded-[2px] border py-2 px-3 text-[13px] font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'border-fk-blue text-fk-blue bg-fk-blue/5'
                            : 'border-fk-border bg-white text-fk-ink hover:border-fk-ink'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="ml-2 text-[13px] font-semibold text-fk-blue hover:underline cursor-pointer"
                  >
                    Size Chart (IN)
                  </button>
                </div>
                <span className="text-[12px] text-fk-ink-muted">
                  {dress.modelNote}
                </span>
              </div>
            </div>

            {/* Indian 6-Digit PIN Code Check */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start pt-2 border-t border-fk-border-soft">
              <span className="sm:col-span-3 text-[13px] font-semibold text-fk-ink-muted pt-2">
                Delivery
              </span>
              <div className="sm:col-span-9 flex flex-col gap-1.5">
                <form
                  onSubmit={handleCheckPincode}
                  className="flex items-center gap-2 max-w-xs border-b-2 border-fk-blue pb-1"
                >
                  <span className="material-symbols-outlined text-[18px] text-fk-blue" aria-hidden="true">
                    location_on
                  </span>
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter 6-digit PIN code"
                    aria-label="6-digit PIN code for delivery estimate"
                    className="w-full text-[14px] font-medium text-fk-ink focus:outline-none tabular-nums"
                  />
                  <button
                    type="submit"
                    className="text-[13px] font-semibold text-fk-blue hover:underline cursor-pointer shrink-0"
                  >
                    Check
                  </button>
                </form>
                {pincodeError ? (
                  <span className="text-[12px] font-medium text-fk-error">{pincodeError}</span>
                ) : (
                  <span className="text-[13px] font-semibold text-fk-ink">
                    {deliveryResult}
                  </span>
                )}
              </div>
            </div>

            {/* Product Details Table */}
            <div className="border border-fk-border-soft rounded-[2px] mt-2">
              <div className="px-4 py-3 border-b border-fk-border-soft font-display text-[17px] font-semibold text-fk-ink">
                Product Details
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-y-2.5 text-[14px]">
                <span className="sm:col-span-4 text-fk-ink-muted">Fabric</span>
                <span className="sm:col-span-8 text-fk-ink">{dress.fabricShort}</span>

                <span className="sm:col-span-4 text-fk-ink-muted">Occasion</span>
                <span className="sm:col-span-8 text-fk-ink">{dress.occasion}</span>

                <span className="sm:col-span-4 text-fk-ink-muted">Construction</span>
                <span className="sm:col-span-8 text-fk-ink">{dress.constructionNote}</span>

                <span className="sm:col-span-4 text-fk-ink-muted">Returns &amp; Hemming</span>
                <span className="sm:col-span-8 text-fk-ink">
                  15-day easy returns across India · Complimentary studio hemming at checkout
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Similar / Coordinate With Shelf */}
        <section className="bg-white border border-fk-border-soft rounded-[2px] p-4 lg:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4 border-b border-fk-border-soft pb-3">
            <h2 className="font-display text-[20px] font-semibold text-fk-ink">
              Similar Products &amp; Coordinated Silhouettes
            </h2>
            <button
              type="button"
              onClick={onNavigateBridesmaid}
              className="rounded-[2px] bg-fk-blue text-white px-4 py-1.5 text-[13px] font-semibold hover:bg-fk-blue-dark whitespace-nowrap cursor-pointer"
            >
              Open Palette Studio
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {coordinateDresses.slice(0, 4).map((coord) => {
              const coordDisc = calcDiscountPct(coord.price, coord.mrp);
              return (
                <article
                  key={coord.id}
                  className="border border-fk-border-soft rounded-[2px] p-3 flex flex-col gap-2 hover:shadow-md transition-shadow"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDetail(coord.id)}
                    className={`group aspect-[4/5] rounded-[2px] overflow-hidden ${coord.backdrop} block text-left cursor-pointer`}
                  >
                    <SafeImage
                      src={coord.img}
                      alt={coord.name}
                      backdropClass={coord.backdrop}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform"
                    />
                  </button>
                  <h3 className="text-[14px] font-medium text-fk-ink truncate">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(coord.id)}
                      className="hover:text-fk-blue cursor-pointer"
                    >
                      {coord.name}
                    </button>
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center bg-fk-green text-white text-[11px] font-bold px-1.5 py-0.5 rounded-[3px] tabular-nums">
                      {coord.rating.toFixed(1)} ★
                    </span>
                    <span className="text-[12px] text-fk-ink-muted tabular-nums">
                      ({coord.reviewCount})
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-[15px] font-bold text-fk-ink">
                      {formatINR(coord.price)}
                    </span>
                    <span className="text-[12px] text-fk-ink-muted line-through">
                      {formatINR(coord.mrp)}
                    </span>
                    {coordDisc > 0 && (
                      <span className="text-[12px] font-semibold text-fk-green">{coordDisc}% off</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
