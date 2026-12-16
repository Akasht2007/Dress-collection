import { useEffect, useState } from 'react';
import { AdminView } from './components/AdminView';
import { BagDrawer } from './components/BagDrawer';
import { BridesmaidStudioView } from './components/BridesmaidStudioView';
import { CheckoutView } from './components/CheckoutView';
import { DressDetailView } from './components/DressDetailView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { QuickViewModal } from './components/QuickViewModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { StorefrontView } from './components/StorefrontView';
import { DRESSES, INITIAL_ORDERS } from './data/dresses';
import {
  BagItem,
  Dress,
  DressSize,
  LengthFilter,
  OccasionFilter,
  OrderRecord,
  OrderStatus,
  PriceRangeFilter,
  ProportionLength,
  SortMode,
  ViewRoute,
} from './types/store';

const STORAGE_KEYS = {
  BAG: 'maren_co_bag_in_v3',
  WISHLIST: 'maren_co_wishlist_in_v3',
  DRESSES: 'maren_co_dresses_in_v4',
  ORDERS: 'maren_co_orders_in_v1',
};

const DEFAULT_BAG: BagItem[] = [
  {
    id: 'dress-9-Warm Terracotta-S-Standard (58")',
    type: 'dress',
    dressId: 9,
    name: 'Aurelia Draped Silk Gown',
    shadeName: 'Warm Terracotta',
    size: 'S',
    proportion: 'Standard (58")',
    price: 19499,
    mrp: 24999,
    qty: 1,
    img: DRESSES.find((d) => d.id === 9)?.img,
    backdrop: 'bg-pastel-blush',
  },
  {
    id: 'dress-10-Celadon Sage-M-Standard (58")',
    type: 'dress',
    dressId: 10,
    name: 'Celeste Pleated Sweetheart Midi',
    shadeName: 'Celadon Sage',
    size: 'M',
    proportion: 'Standard (58")',
    price: 11499,
    mrp: 14999,
    qty: 1,
    img: DRESSES.find((d) => d.id === 10)?.img,
    backdrop: 'bg-pastel-sage',
  },
];

function loadInitialDresses(): Dress[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DRESSES);
    if (!raw) return DRESSES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback
  }
  return DRESSES;
}

function loadInitialOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) return INITIAL_ORDERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback
  }
  return INITIAL_ORDERS;
}

function loadInitialBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BAG);
    if (!raw) return DEFAULT_BAG;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback
  }
  return DEFAULT_BAG;
}

function loadInitialWishlist(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WISHLIST);
    if (!raw) return new Set([1, 11]);
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return new Set(parsed);
  } catch {
    // Fallback
  }
  return new Set([1, 11]);
}

export default function App() {
  const [dresses, setDresses] = useState<Dress[]>(loadInitialDresses);
  const [orders, setOrders] = useState<OrderRecord[]>(loadInitialOrders);
  const [currentView, setCurrentView] = useState<ViewRoute>('storefront');
  const [activeDressId, setActiveDressId] = useState<number>(9);
  const [activeOccasion, setActiveOccasion] = useState<OccasionFilter>('All');
  const [activeLength, setActiveLength] = useState<LengthFilter>('All');
  const [activePriceRange, setActivePriceRange] = useState<PriceRangeFilter>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<Set<number>>(loadInitialWishlist);
  const [selectedSwatches, setSelectedSwatches] = useState<Record<number, number>>(() => {
    const map: Record<number, number> = {};
    DRESSES.forEach((d) => {
      map[d.id] = 0;
    });
    return map;
  });

  const [bag, setBag] = useState<BagItem[]>(loadInitialBag);
  const [quickViewDressId, setQuickViewDressId] = useState<number | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [bagDrawerOpen, setBagDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DRESSES, JSON.stringify(dresses));
    } catch {
      // Ignore storage errors
    }
  }, [dresses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BAG, JSON.stringify(bag));
    } catch {
      // Ignore storage errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(Array.from(wishlistIds)));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);

  const navigateStorefront = (occasion: OccasionFilter = 'All') => {
    setCurrentView('storefront');
    setActiveOccasion(occasion);
    setWishlistOnly(false);
    if (occasion !== 'All') {
      requestAnimationFrame(() => {
        const el = document.getElementById('catalog');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateBridesmaid = () => {
    setCurrentView('bridesmaid');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateAdmin = () => {
    setCurrentView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDetail = (dressId: number) => {
    setActiveDressId(dressId);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddDress = (newDress: Omit<Dress, 'id'>) => {
    setDresses((prev) => {
      const nextId = prev.reduce((max, d) => Math.max(max, d.id), 0) + 1;
      return [{ id: nextId, ...newDress }, ...prev];
    });
  };

  const handleUpdateDress = (updated: Dress) => {
    setDresses((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDeleteDress = (dressId: number) => {
    setDresses((prev) => prev.filter((d) => d.id !== dressId));
    setWishlistIds((prev) => {
      const next = new Set(prev);
      next.delete(dressId);
      return next;
    });
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  };

  const handleResetAdminDefaults = () => {
    setDresses(DRESSES);
    setOrders(INITIAL_ORDERS);
  };

  const handleToggleWishlist = (dressId: number) => {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (next.has(dressId)) next.delete(dressId);
      else next.add(dressId);
      return next;
    });
  };

  const handleToggleWishlistFilter = () => {
    if (currentView !== 'storefront') {
      setCurrentView('storefront');
      setWishlistOnly(true);
      requestAnimationFrame(() => {
        const el = document.getElementById('catalog');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }
    setWishlistOnly((prev) => !prev);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (currentView !== 'storefront' && val.trim().length > 0) {
      setCurrentView('storefront');
    }
  };

  const addDressToBag = (
    dress: Dress,
    shadeName: string,
    size: DressSize,
    proportion: ProportionLength = 'Standard (58")',
    img?: string
  ) => {
    const itemId = `dress-${dress.id}-${shadeName}-${size}-${proportion}`;
    setBag((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) => (i.id === itemId ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: itemId,
          type: 'dress',
          dressId: dress.id,
          name: dress.name,
          shadeName,
          size,
          proportion,
          price: dress.price,
          mrp: dress.mrp,
          qty: 1,
          img: img || dress.img,
          backdrop: dress.backdrop,
        },
      ];
    });
  };

  const handleQuickAdd = (dress: Dress) => {
    const shadeIdx = selectedSwatches[dress.id] || 0;
    const shade = dress.swatches[shadeIdx] || dress.swatches[0];
    addDressToBag(dress, shade.name, 'S', 'Standard (58")', shade.img || dress.img);
    setBagDrawerOpen(true);
  };

  const handleRequestSwatchKit = (paletteLabel: string) => {
    const itemId = `swatch-kit-${paletteLabel}`;
    setBag((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) => (i.id === itemId ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: itemId,
          type: 'swatch-kit',
          name: '4-Fabric Swatch Kit',
          shadeName: paletteLabel,
          price: 0,
          mrp: 0,
          qty: 1,
        },
      ];
    });
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) => (item.id === itemId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setBag((prev) => prev.filter((item) => item.id !== itemId));
  };

  const activeDetailDress =
    dresses.find((d) => d.id === activeDressId) || dresses[0] || DRESSES[0];
  const quickViewDress =
    quickViewDressId !== null
      ? dresses.find((d) => d.id === quickViewDressId) || null
      : null;

  if (currentView === 'checkout') {
    return (
      <CheckoutView
        items={bag}
        onBackToStorefront={() => navigateStorefront('All')}
        onUpdateQty={handleUpdateQty}
        onClearBagAfterOrder={() => setBag([])}
        onPlaceOrder={handlePlaceOrder}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-fk-canvas text-fk-ink font-body antialiased">
      <Header
        currentView={currentView}
        activeOccasion={activeOccasion}
        wishlistOnly={wishlistOnly}
        wishlistCount={wishlistIds.size}
        bagCount={bagCount}
        onNavigateStorefront={navigateStorefront}
        onNavigateBridesmaid={navigateBridesmaid}
        onNavigateAdmin={navigateAdmin}
        onOpenBag={() => setBagDrawerOpen(true)}
        onToggleWishlistFilter={handleToggleWishlistFilter}
      />

      <main id="top" className="flex-1">
        {currentView === 'storefront' && (
          <StorefrontView
            dresses={dresses}
            activeOccasion={activeOccasion}
            activeLength={activeLength}
            activePriceRange={activePriceRange}
            minRating={minRating}
            searchQuery={searchQuery}
            sortMode={sortMode}
            wishlistOnly={wishlistOnly}
            wishlistIds={wishlistIds}
            selectedSwatches={selectedSwatches}
            onSelectOccasion={(occasion) => {
              setActiveOccasion(occasion);
              setWishlistOnly(false);
            }}
            onSelectLength={setActiveLength}
            onSelectPriceRange={setActivePriceRange}
            onSelectMinRating={setMinRating}
            onSearchChange={handleSearchChange}
            onSortChange={setSortMode}
            onResetFilters={() => {
              setActiveOccasion('All');
              setActiveLength('All');
              setActivePriceRange('all');
              setMinRating(0);
              setSearchQuery('');
              setWishlistOnly(false);
            }}
            onSelectCardSwatch={(dressId, shadeIdx) =>
              setSelectedSwatches((prev) => ({ ...prev, [dressId]: shadeIdx }))
            }
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
            onOpenQuickView={(dressId) => setQuickViewDressId(dressId)}
            onOpenDetail={openDetail}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
            onNavigateBridesmaid={navigateBridesmaid}
          />
        )}

        {currentView === 'bridesmaid' && (
          <BridesmaidStudioView
            onOpenDetail={openDetail}
            onRequestSwatchKit={handleRequestSwatchKit}
          />
        )}

        {currentView === 'detail' && (
          <DressDetailView
            dress={activeDetailDress}
            allDresses={dresses}
            onBackToStorefront={() => navigateStorefront('All')}
            onNavigateBridesmaid={navigateBridesmaid}
            onOpenDetail={openDetail}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
            onAddToBag={(dress, shadeName, size, proportion, img) => {
              addDressToBag(dress, shadeName, size, proportion, img);
            }}
            onBuyNow={(dress, shadeName, size, proportion, img) => {
              addDressToBag(dress, shadeName, size, proportion, img);
              setCurrentView('checkout');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentView === 'admin' && (
          <AdminView
            dresses={dresses}
            orders={orders}
            onAddDress={handleAddDress}
            onUpdateDress={handleUpdateDress}
            onDeleteDress={handleDeleteDress}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onResetDefaults={handleResetAdminDefaults}
            onOpenDetail={openDetail}
            onBackToStorefront={() => navigateStorefront('All')}
          />
        )}
      </main>

      <Footer
        onNavigateStorefront={navigateStorefront}
        onNavigateBridesmaid={navigateBridesmaid}
        onNavigateAdmin={navigateAdmin}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
      />

      <QuickViewModal
        dress={quickViewDress}
        initialShadeIdx={
          quickViewDress ? selectedSwatches[quickViewDress.id] || 0 : 0
        }
        onClose={() => setQuickViewDressId(null)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onAddToBag={(dress, shadeIdx, size) => {
          const shade = dress.swatches[shadeIdx] || dress.swatches[0];
          addDressToBag(
            dress,
            shade.name,
            size,
            'Standard (58")',
            shade.img || dress.img
          );
          setQuickViewDressId(null);
          setBagDrawerOpen(true);
        }}
        onBuyNow={(dress, shadeIdx, size) => {
          const shade = dress.swatches[shadeIdx] || dress.swatches[0];
          addDressToBag(
            dress,
            shade.name,
            size,
            'Standard (58")',
            shade.img || dress.img
          );
          setQuickViewDressId(null);
          setCurrentView('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenDetail={openDetail}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      <BagDrawer
        open={bagDrawerOpen}
        items={bag}
        onClose={() => setBagDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setBagDrawerOpen(false);
          setCurrentView('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
