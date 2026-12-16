import React, { useState } from 'react';
import { calcDiscountPct, formatINR } from '../data/dresses';
import {
  Dress,
  DressSwatch,
  LengthFilter,
  OccasionFilter,
  OrderRecord,
  OrderStatus,
} from '../types/store';
import { SafeImage } from './SafeImage';

interface AdminViewProps {
  dresses: Dress[];
  orders: OrderRecord[];
  onAddDress: (dress: Omit<Dress, 'id'>) => void;
  onUpdateDress: (dress: Dress) => void;
  onDeleteDress: (dressId: number) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onResetDefaults: () => void;
  onOpenDetail: (dressId: number) => void;
  onBackToStorefront: () => void;
}

type AdminTab = 'catalog' | 'orders';

const STUDIO_IMAGE_PRESETS: { label: string; url: string; backdrop: string }[] = [
  {
    label: 'Sage Organza',
    url: '/src/assets/images/rhea_organza_midi_dress_1797408779987.jpg',
    backdrop: 'bg-pastel-sage',
  },
  {
    label: 'Gold Beaded',
    url: '/src/assets/images/meera_sequin_cocktail_dress_1797408781324.jpg',
    backdrop: 'bg-pastel-lilac',
  },
  {
    label: 'Crimson Brocade',
    url: '/src/assets/images/tara_brocade_column_gown_1797408781568.jpg',
    backdrop: 'bg-pastel-cream',
  },
  {
    label: 'Rose Satin',
    url: '/src/assets/images/kavya_satin_bridesmaid_gown_1797408779344.jpg',
    backdrop: 'bg-pastel-blush',
  },
  {
    label: 'Emerald Cape',
    url: '/src/assets/images/ishita_cape_midi_dress_1797408784346.jpg',
    backdrop: 'bg-pastel-sage',
  },
];

const BACKDROP_OPTIONS = [
  { label: 'Blush', value: 'bg-pastel-blush' },
  { label: 'Sage', value: 'bg-pastel-sage' },
  { label: 'Cream', value: 'bg-pastel-cream' },
  { label: 'Lilac', value: 'bg-pastel-lilac' },
];

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  Placed: 'bg-[#FFF7E6] text-[#B26A00] border-[#FFE1A8]',
  Hemming: 'bg-[#EEF4FF] text-fk-blue border-[#C9DCFF]',
  Shipped: 'bg-[#F0F7FF] text-[#1D5FD4] border-[#C9DCFF]',
  Delivered: 'bg-[#EBF7EE] text-fk-green border-[#BFE6C8]',
};

interface DressFormState {
  id?: number;
  name: string;
  occasion: Exclude<OccasionFilter, 'All'>;
  length: Exclude<LengthFilter, 'All'>;
  fabricShort: string;
  fabric: string;
  price: string;
  mrp: string;
  stock: string;
  rating: string;
  reviewCount: string;
  img: string;
  backdrop: string;
  description: string;
  constructionNote: string;
  modelNote: string;
  inStorefront: boolean;
  assured: boolean;
  swatches: DressSwatch[];
}

function createEmptyForm(): DressFormState {
  return {
    name: '',
    occasion: 'Garden Party',
    length: 'Midi',
    fabricShort: 'Mulberry Silk',
    fabric: 'Mulberry silk · Midi length',
    price: '12499',
    mrp: '16499',
    stock: '15',
    rating: '4.7',
    reviewCount: '24',
    img: STUDIO_IMAGE_PRESETS[0].url,
    backdrop: STUDIO_IMAGE_PRESETS[0].backdrop,
    description: '',
    constructionNote:
      'French-seamed silk interior with breathable organic cotton voile lining. Dry clean recommended.',
    modelNote: "Model is 5'9\" wearing S",
    inStorefront: true,
    assured: true,
    swatches: [
      { name: 'Celadon Sage', hex: '#C8D5CD' },
      { name: 'Warm Ivory', hex: '#F2ECE1' },
      { name: 'Midnight Ink', hex: '#232938' },
    ],
  };
}

function dressToForm(d: Dress): DressFormState {
  return {
    id: d.id,
    name: d.name,
    occasion: d.occasion,
    length: d.length,
    fabricShort: d.fabricShort,
    fabric: d.fabric,
    price: String(d.price),
    mrp: String(d.mrp),
    stock: String(d.stock ?? 12),
    rating: String(d.rating),
    reviewCount: String(d.reviewCount),
    img: d.img,
    backdrop: d.backdrop,
    description: d.description,
    constructionNote: d.constructionNote,
    modelNote: d.modelNote,
    inStorefront: d.inStorefront,
    assured: Boolean(d.assured),
    swatches: d.swatches.length > 0 ? d.swatches.map((s) => ({ ...s })) : [
      { name: 'Champagne Blush', hex: '#EBD5CE' },
    ],
  };
}

export const AdminView: React.FC<AdminViewProps> = ({
  dresses,
  orders,
  onAddDress,
  onUpdateDress,
  onDeleteDress,
  onUpdateOrderStatus,
  onResetDefaults,
  onOpenDetail,
  onBackToStorefront,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('catalog');
  const [searchTerm, setSearchTerm] = useState('');
  const [occasionFilter, setOccasionFilter] = useState<OccasionFilter>('All');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'live' | 'hidden'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');

  const [formOpen, setFormOpen] = useState(false);
  const [formState, setFormState] = useState<DressFormState>(createEmptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const visibleCount = dresses.filter((d) => d.inStorefront).length;
  const totalStock = dresses.reduce((sum, d) => sum + (d.stock ?? 12), 0);
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const avgRating =
    dresses.length > 0
      ? (dresses.reduce((sum, d) => sum + d.rating, 0) / dresses.length).toFixed(1)
      : '0.0';

  const filteredCatalog = dresses.filter((d) => {
    if (occasionFilter !== 'All' && d.occasion !== occasionFilter) return false;
    if (visibilityFilter === 'live' && !d.inStorefront) return false;
    if (visibilityFilter === 'hidden' && d.inStorefront) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const match =
        d.name.toLowerCase().includes(q) ||
        d.fabricShort.toLowerCase().includes(q) ||
        d.occasion.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const filteredOrders = orders.filter((o) =>
    orderStatusFilter === 'All' ? true : o.status === orderStatusFilter
  );

  const openCreateModal = () => {
    setFormState(createEmptyForm());
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (dress: Dress) => {
    setFormState(dressToForm(dress));
    setFormError(null);
    setFormOpen(true);
  };

  const handleSwatchChange = (idx: number, field: 'name' | 'hex', value: string) => {
    setFormState((prev) => ({
      ...prev,
      swatches: prev.swatches.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(formState.price);
    const mrpNum = Number(formState.mrp);
    const stockNum = Number(formState.stock);
    const ratingNum = Number(formState.rating);
    const reviewNum = Number(formState.reviewCount);

    if (!formState.name.trim()) {
      setFormError('Please enter a dress title.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError('Selling price must be a positive INR amount.');
      return;
    }
    if (!Number.isFinite(mrpNum) || mrpNum < priceNum) {
      setFormError('MRP must be equal to or greater than the selling price.');
      return;
    }
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      setFormError('Stock quantity cannot be negative.');
      return;
    }

    const cleanSwatches = formState.swatches.filter((s) => s.name.trim().length > 0);
    const finalSwatches =
      cleanSwatches.length > 0
        ? cleanSwatches
        : [{ name: 'Signature Shade', hex: '#EBD5CE' }];

    const payload: Omit<Dress, 'id'> = {
      name: formState.name.trim(),
      occasion: formState.occasion,
      length: formState.length,
      fabricShort: formState.fabricShort.trim() || 'Mulberry Silk',
      fabric: formState.fabric.trim() || `${formState.fabricShort.trim()} · ${formState.length}`,
      price: Math.round(priceNum),
      mrp: Math.round(mrpNum),
      stock: Math.round(stockNum),
      rating: Math.min(5, Math.max(1, Number.isFinite(ratingNum) ? ratingNum : 4.7)),
      reviewCount: Math.max(0, Number.isFinite(reviewNum) ? Math.round(reviewNum) : 0),
      assured: formState.assured,
      img: formState.img.trim() || STUDIO_IMAGE_PRESETS[0].url,
      backdrop: formState.backdrop,
      description:
        formState.description.trim() ||
        'Tailored silhouette crafted in breathable silk and lined for effortless celebration wear.',
      constructionNote: formState.constructionNote.trim(),
      modelNote: formState.modelNote.trim() || "Model is 5'9\" wearing S",
      inStorefront: formState.inStorefront,
      swatches: finalSwatches,
      gallery: [
        {
          img: formState.img.trim() || STUDIO_IMAGE_PRESETS[0].url,
          alt: `${formState.name.trim()} in ${finalSwatches[0].name}`,
        },
      ],
    };

    if (formState.id !== undefined) {
      onUpdateDress({ id: formState.id, ...payload });
      setBannerMessage(`Updated "${payload.name}" in catalog.`);
    } else {
      onAddDress(payload);
      setBannerMessage(`Added "${payload.name}" to catalog.`);
    }

    setFormOpen(false);
  };

  const handleAdjustStock = (dress: Dress, delta: number) => {
    const nextStock = Math.max(0, (dress.stock ?? 12) + delta);
    onUpdateDress({ ...dress, stock: nextStock });
  };

  const handleToggleStorefront = (dress: Dress) => {
    onUpdateDress({ ...dress, inStorefront: !dress.inStorefront });
  };

  return (
    <div className="bg-fk-canvas py-4">
      <div className="max-w-[1440px] mx-auto px-3 lg:px-6 flex flex-col gap-3">
        {/* Top Workspace Header */}
        <div className="bg-white border border-fk-border-soft rounded-[2px] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-[12px] text-fk-ink-muted">
              Maren &amp; Co. / <span className="text-fk-ink font-semibold">Admin Console</span>
            </span>
            <h1 className="font-display text-[22px] font-bold text-fk-ink">
              Catalog &amp; Order Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-[2px] bg-fk-blue hover:bg-fk-blue-dark text-white px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Add New Dress</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setBannerMessage('Catalog and order defaults restored.');
              }}
              className="rounded-[2px] border border-fk-border bg-white hover:bg-fk-surface-subtle text-fk-ink px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="rounded-[2px] border border-fk-border bg-white hover:bg-fk-surface-subtle text-fk-blue px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Storefront
            </button>
          </div>
        </div>

        {bannerMessage && (
          <div className="bg-[#EBF7EE] border border-[#BFE6C8] text-fk-green rounded-[2px] px-4 py-2.5 flex items-center justify-between gap-3 text-[13px] font-semibold">
            <span>{bannerMessage}</span>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              className="text-fk-green hover:underline text-[12px] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 4-Column Summary KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-fk-border-soft rounded-[2px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-fk-ink-muted">
              Catalog Dresses
            </span>
            <span className="text-[24px] font-bold text-fk-ink tabular-nums">
              {dresses.length}
            </span>
            <span className="text-[12px] text-fk-ink-muted tabular-nums">
              {visibleCount} live on storefront · {dresses.length - visibleCount} hidden
            </span>
          </div>

          <div className="bg-white border border-fk-border-soft rounded-[2px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-fk-ink-muted">
              Total Stock Units
            </span>
            <span className="text-[24px] font-bold text-fk-ink tabular-nums">
              {totalStock}
            </span>
            <span className="text-[12px] text-fk-ink-muted tabular-nums">
              Across {dresses.length} studio silhouettes
            </span>
          </div>

          <div className="bg-white border border-fk-border-soft rounded-[2px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-fk-ink-muted">
              Orders Recorded
            </span>
            <span className="text-[24px] font-bold text-fk-ink tabular-nums">
              {orders.length}
            </span>
            <span className="text-[12px] text-fk-green font-semibold tabular-nums">
              Gross value {formatINR(totalRevenue)}
            </span>
          </div>

          <div className="bg-white border border-fk-border-soft rounded-[2px] p-4 flex flex-col gap-1">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-fk-ink-muted">
              Average Rating
            </span>
            <span className="text-[24px] font-bold text-fk-ink tabular-nums">
              {avgRating} ★
            </span>
            <span className="text-[12px] text-fk-ink-muted">
              Verified pan-India customer reviews
            </span>
          </div>
        </section>

        {/* Main Workspace Panel with Tabs */}
        <section className="bg-white border border-fk-border-soft rounded-[2px] overflow-hidden">
          <div className="px-5 pt-3 border-b border-fk-border-soft flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className={`pb-3 text-[14px] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'catalog'
                    ? 'border-fk-blue text-fk-blue'
                    : 'border-transparent text-fk-ink-muted hover:text-fk-ink'
                }`}
              >
                Dress Catalog ({dresses.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`pb-3 text-[14px] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'orders'
                    ? 'border-fk-blue text-fk-blue'
                    : 'border-transparent text-fk-ink-muted hover:text-fk-ink'
                }`}
              >
                Orders &amp; Fulfillment ({orders.length})
              </button>
            </div>

            {activeTab === 'catalog' && (
              <div className="flex flex-wrap items-center gap-2.5 pb-3">
                <div className="relative">
                  <span
                    className="material-symbols-outlined text-[17px] text-fk-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search dress or fabric..."
                    aria-label="Filter catalog dresses"
                    className="rounded-[2px] border border-fk-border bg-fk-surface-subtle pl-8 pr-3 py-1.5 text-[13px] text-fk-ink focus:border-fk-blue focus:bg-white focus:outline-none w-52"
                  />
                </div>

                <select
                  value={occasionFilter}
                  onChange={(e) => setOccasionFilter(e.target.value as OccasionFilter)}
                  aria-label="Filter by dress code"
                  className="rounded-[2px] border border-fk-border bg-white px-3 py-1.5 text-[13px] text-fk-ink focus:border-fk-blue focus:outline-none"
                >
                  <option value="All">All Dress Codes</option>
                  <option value="Black Tie">Black Tie</option>
                  <option value="Garden Party">Garden Party</option>
                  <option value="City Cocktail">City Cocktail</option>
                  <option value="Bridesmaid">Bridesmaid</option>
                </select>

                <select
                  value={visibilityFilter}
                  onChange={(e) =>
                    setVisibilityFilter(e.target.value as 'all' | 'live' | 'hidden')
                  }
                  aria-label="Filter by storefront status"
                  className="rounded-[2px] border border-fk-border bg-white px-3 py-1.5 text-[13px] text-fk-ink focus:border-fk-blue focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="live">Live on Store</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="flex flex-wrap items-center gap-1.5 pb-3">
                {(['All', 'Placed', 'Hemming', 'Shipped', 'Delivered'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1 rounded-[2px] text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      orderStatusFilter === st
                        ? 'bg-fk-blue text-white'
                        : 'bg-fk-surface-subtle text-fk-ink hover:bg-fk-canvas'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab === 'catalog' ? (
            filteredCatalog.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-fk-border-soft bg-fk-surface-subtle text-[12px] font-semibold uppercase tracking-wide text-fk-ink-muted">
                      <th className="py-3 px-4">Dress</th>
                      <th className="py-3 px-3">Dress Code · Length</th>
                      <th className="py-3 px-3 text-right">Price (INR)</th>
                      <th className="py-3 px-3 text-right">Stock</th>
                      <th className="py-3 px-3 text-right">Rating</th>
                      <th className="py-3 px-3">Storefront</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fk-border-soft text-[13px]">
                    {filteredCatalog.map((dress) => {
                      const discount = calcDiscountPct(dress.price, dress.mrp);
                      const stockCount = dress.stock ?? 12;
                      const isConfirmingDelete = pendingDeleteId === dress.id;

                      return (
                        <tr
                          key={dress.id}
                          className="hover:bg-fk-surface-subtle/60 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-[230px]">
                              <div
                                className={`w-11 h-14 rounded-[2px] overflow-hidden shrink-0 ${dress.backdrop}`}
                              >
                                <SafeImage
                                  src={dress.img}
                                  alt={dress.name}
                                  backdropClass={dress.backdrop}
                                  className="w-full h-full object-cover object-top"
                                />
                              </div>
                              <div className="flex flex-col min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onOpenDetail(dress.id)}
                                  className="font-semibold text-fk-ink hover:text-fk-blue text-left truncate cursor-pointer"
                                >
                                  {dress.name}
                                </button>
                                <span className="text-[12px] text-fk-ink-muted truncate">
                                  {dress.fabricShort} · {dress.swatches.length} shades
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap text-fk-ink">
                            {dress.occasion} · {dress.length}
                          </td>

                          <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                            <div className="font-bold text-fk-ink">
                              {formatINR(dress.price)}
                            </div>
                            <div className="text-[11px] text-fk-ink-muted">
                              <span className="line-through mr-1">
                                {formatINR(dress.mrp)}
                              </span>
                              {discount > 0 && (
                                <span className="text-fk-green font-semibold">
                                  {discount}% off
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(dress, -1)}
                                aria-label={`Decrease stock for ${dress.name}`}
                                className="w-6 h-6 rounded-[2px] border border-fk-border hover:bg-fk-canvas text-[13px] font-semibold cursor-pointer"
                              >
                                −
                              </button>
                              <span
                                className={`w-7 text-center font-semibold ${
                                  stockCount <= 5 ? 'text-[#B26A00]' : 'text-fk-ink'
                                }`}
                              >
                                {stockCount}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(dress, 1)}
                                aria-label={`Increase stock for ${dress.name}`}
                                className="w-6 h-6 rounded-[2px] border border-fk-border hover:bg-fk-canvas text-[13px] font-semibold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                            <span className="font-semibold text-fk-ink">
                              {dress.rating.toFixed(1)} ★
                            </span>
                            <span className="text-[12px] text-fk-ink-muted ml-1">
                              ({dress.reviewCount})
                            </span>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleStorefront(dress)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] border text-[12px] font-semibold cursor-pointer ${
                                dress.inStorefront
                                  ? 'bg-[#EBF7EE] text-fk-green border-[#BFE6C8]'
                                  : 'bg-fk-surface-subtle text-fk-ink-muted border-fk-border'
                              }`}
                            >
                              <span
                                className="material-symbols-outlined text-[14px]"
                                aria-hidden="true"
                              >
                                {dress.inStorefront ? 'visibility' : 'visibility_off'}
                              </span>
                              <span>{dress.inStorefront ? 'Visible' : 'Hidden'}</span>
                            </button>
                          </td>

                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteDress(dress.id);
                                    setPendingDeleteId(null);
                                    setBannerMessage(`Removed "${dress.name}" from catalog.`);
                                  }}
                                  className="rounded-[2px] bg-fk-error text-white px-2.5 py-1 text-[12px] font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(null)}
                                  className="rounded-[2px] border border-fk-border px-2.5 py-1 text-[12px] font-semibold text-fk-ink cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(dress)}
                                  className="rounded-[2px] border border-fk-border hover:border-fk-blue hover:text-fk-blue px-2.5 py-1 text-[12px] font-semibold text-fk-ink cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(dress.id)}
                                  className="rounded-[2px] border border-fk-border hover:border-fk-error hover:text-fk-error px-2.5 py-1 text-[12px] font-semibold text-fk-ink-muted cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 px-6 text-center flex flex-col items-center gap-2">
                <p className="text-[15px] font-semibold text-fk-ink">
                  No dresses match the current admin filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setOccasionFilter('All');
                    setVisibilityFilter('all');
                  }}
                  className="text-[13px] font-semibold text-fk-blue hover:underline cursor-pointer"
                >
                  Clear Catalog Filters
                </button>
              </div>
            )
          ) : filteredOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-fk-border-soft bg-fk-surface-subtle text-[12px] font-semibold uppercase tracking-wide text-fk-ink-muted">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-3">Customer &amp; Destination</th>
                    <th className="py-3 px-3">Items</th>
                    <th className="py-3 px-3">Payment</th>
                    <th className="py-3 px-3 text-right">Total (INR)</th>
                    <th className="py-3 px-4 text-right">Fulfillment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-fk-border-soft text-[13px]">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-fk-surface-subtle/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-bold text-fk-ink tabular-nums">
                          #{order.id}
                        </div>
                        <div className="text-[12px] text-fk-ink-muted">
                          {order.createdAt}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-fk-ink">
                          {order.customerName}
                        </div>
                        <div className="text-[12px] text-fk-ink-muted">
                          {order.city}, {order.state} · {order.pincode}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex flex-col gap-0.5">
                          {order.items.map((item, idx) => (
                            <span key={`${order.id}-${idx}`} className="text-fk-ink">
                              {item.qty}× {item.name}{' '}
                              <span className="text-fk-ink-muted">
                                ({item.shadeName}
                                {item.size ? ` · ${item.size}` : ''})
                              </span>
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap text-fk-ink">
                        <div>{order.paymentLabel}</div>
                        <div className="text-[11px] text-fk-ink-muted">
                          {order.shippingLabel}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-right font-bold text-fk-ink tabular-nums whitespace-nowrap">
                        {formatINR(order.total)}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          aria-label={`Update status for order ${order.id}`}
                          className={`rounded-[2px] border px-2.5 py-1 text-[12px] font-semibold cursor-pointer focus:outline-none ${
                            ORDER_STATUS_STYLES[order.status]
                          }`}
                        >
                          <option value="Placed">Placed</option>
                          <option value="Hemming">Hemming</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 px-6 text-center text-[14px] text-fk-ink-muted">
              No orders with status &ldquo;{orderStatusFilter}&rdquo;.
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Dress Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id !== undefined ? 'Edit Dress' : 'Add New Dress'}
        >
          <div className="bg-white rounded-[2px] border border-fk-border w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 z-10 bg-fk-blue text-white px-5 py-3.5 flex items-center justify-between">
              <h2 className="font-display text-[18px] font-bold">
                {formState.id !== undefined ? 'Edit Dress Details' : 'Add New Dress to Catalog'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close dress form"
                className="text-white/90 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-5 flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Live Image Preview + Studio Presets */}
                <div className="md:col-span-4 flex flex-col gap-3">
                  <div
                    className={`aspect-[4/5] w-full rounded-[2px] overflow-hidden border border-fk-border-soft ${formState.backdrop}`}
                  >
                    <SafeImage
                      src={formState.img}
                      alt={formState.name || 'Dress Preview'}
                      backdropClass={formState.backdrop}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-fk-ink-muted">
                      Studio Photo Presets
                    </span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {STUDIO_IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              img: preset.url,
                              backdrop: preset.backdrop,
                            }))
                          }
                          title={preset.label}
                          className={`aspect-[3/4] rounded-[2px] overflow-hidden border cursor-pointer ${
                            formState.img === preset.url
                              ? 'border-fk-blue ring-2 ring-fk-blue/40'
                              : 'border-fk-border-soft'
                          }`}
                        >
                          <SafeImage
                            src={preset.url}
                            alt={preset.label}
                            backdropClass={preset.backdrop}
                            className="w-full h-full object-cover object-top"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Image URL
                    </span>
                    <input
                      type="text"
                      value={formState.img}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, img: e.target.value }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-1.5 text-[12px] text-fk-ink focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Card Backdrop Tint
                    </span>
                    <select
                      value={formState.backdrop}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, backdrop: e.target.value }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-1.5 text-[13px] text-fk-ink bg-white focus:border-fk-blue focus:outline-none"
                    >
                      {BACKDROP_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Form Fields */}
                <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Dress Name
                    </span>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g. Zoya Handwoven Chanderi Midi"
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Dress Code
                    </span>
                    <select
                      value={formState.occasion}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          occasion: e.target.value as Exclude<OccasionFilter, 'All'>,
                        }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink bg-white focus:border-fk-blue focus:outline-none"
                    >
                      <option value="Black Tie">Black Tie</option>
                      <option value="Garden Party">Garden Party</option>
                      <option value="City Cocktail">City Cocktail</option>
                      <option value="Bridesmaid">Bridesmaid</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Hem Length
                    </span>
                    <select
                      value={formState.length}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          length: e.target.value as Exclude<LengthFilter, 'All'>,
                        }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink bg-white focus:border-fk-blue focus:outline-none"
                    >
                      <option value="Midi">Midi</option>
                      <option value="Maxi">Maxi</option>
                      <option value="Cocktail">Cocktail</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Fabric Short Title
                    </span>
                    <input
                      type="text"
                      value={formState.fabricShort}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, fabricShort: e.target.value }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Catalog Subtitle
                    </span>
                    <input
                      type="text"
                      value={formState.fabric}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, fabric: e.target.value }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Selling Price (₹)
                    </span>
                    <input
                      type="number"
                      min={100}
                      required
                      value={formState.price}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, price: e.target.value }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      MRP (₹)
                    </span>
                    <input
                      type="number"
                      min={100}
                      required
                      value={formState.mrp}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, mrp: e.target.value }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Stock Units
                    </span>
                    <input
                      type="number"
                      min={0}
                      required
                      value={formState.stock}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, stock: e.target.value }))
                      }
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-fk-ink-muted">
                        Rating
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={formState.rating}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, rating: e.target.value }))
                        }
                        className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-fk-ink-muted">
                        Reviews
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={formState.reviewCount}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            reviewCount: e.target.value,
                          }))
                        }
                        className="rounded-[2px] border border-fk-border px-3 py-2 text-[14px] text-fk-ink tabular-nums focus:border-fk-blue focus:outline-none"
                      />
                    </label>
                  </div>

                  {/* Swatch Shades */}
                  <div className="sm:col-span-2 flex flex-col gap-2">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Color Shades
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {formState.swatches.map((sw, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 border border-fk-border rounded-[2px] px-2 py-1.5"
                        >
                          <input
                            type="color"
                            value={sw.hex}
                            onChange={(e) =>
                              handleSwatchChange(idx, 'hex', e.target.value)
                            }
                            aria-label={`Color picker for shade ${idx + 1}`}
                            className="w-6 h-6 border-0 bg-transparent p-0 cursor-pointer shrink-0"
                          />
                          <input
                            type="text"
                            value={sw.name}
                            onChange={(e) =>
                              handleSwatchChange(idx, 'name', e.target.value)
                            }
                            placeholder={`Shade ${idx + 1}`}
                            className="w-full text-[12px] text-fk-ink focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-[12px] font-semibold text-fk-ink-muted">
                      Description
                    </span>
                    <textarea
                      rows={2}
                      value={formState.description}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Describe silhouette, drape, and occasion fit..."
                      className="rounded-[2px] border border-fk-border px-3 py-2 text-[13px] text-fk-ink focus:border-fk-blue focus:outline-none"
                    />
                  </label>

                  <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-1">
                    <label className="flex items-center gap-2 text-[13px] font-medium text-fk-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.inStorefront}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            inStorefront: e.target.checked,
                          }))
                        }
                        className="accent-fk-blue"
                      />
                      <span>Visible in Storefront Catalog</span>
                    </label>
                    <label className="flex items-center gap-2 text-[13px] font-medium text-fk-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.assured}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            assured: e.target.checked,
                          }))
                        }
                        className="accent-fk-blue"
                      />
                      <span>Atelier Assured Quality</span>
                    </label>
                  </div>
                </div>
              </div>

              {formError && (
                <p className="rounded-[2px] bg-fk-error/10 text-fk-error p-3 text-[13px] font-semibold">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-fk-border-soft">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-[2px] border border-fk-border bg-white hover:bg-fk-surface-subtle px-5 py-2 text-[13px] font-semibold text-fk-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-[2px] bg-fk-orange hover:bg-[#EA5912] text-white px-6 py-2 text-[13px] font-bold uppercase tracking-wide cursor-pointer"
                >
                  {formState.id !== undefined ? 'Save Changes' : 'Create Dress'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
