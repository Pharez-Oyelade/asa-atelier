"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { BRAND_CONFIG, CurrencyCode, ShippingZoneId } from "@/config/brand";
import { BespokeMeasurements, CartItem, ProductDTO } from "@/lib/types";
import { calculateShippingFeeNgn, formatMoney } from "@/lib/format";

interface StoreContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  shippingZone: ShippingZoneId;
  setShippingZone: (z: ShippingZoneId) => void;
  items: CartItem[];
  itemCount: number;
  subtotalNgn: number;
  discountNgn: number;
  hasSilhouetteBundle: boolean;
  shippingFeeNgn: number;
  totalNgn: number;
  formatPrice: (amountNgn: number) => string;
  addToBag: (params: {
    product: Pick<ProductDTO, "id" | "slug" | "name" | "subtitle" | "priceNgn" | "primaryImage">;
    size: string;
    quantity?: number;
    isBespoke?: boolean;
    bespokeMeasurements?: BespokeMeasurements;
    bundleSpreadSlug?: string;
    openDrawer?: boolean;
  }) => void;
  addFullSilhouetteBundle: (params: {
    spreadSlug: string;
    products: Array<Pick<ProductDTO, "id" | "slug" | "name" | "subtitle" | "priceNgn" | "primaryImage" | "stockCount">>;
    defaultSize?: string;
  }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearBag: () => void;
  isBagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  fitDrawerProduct: ProductDTO | null;
  openFitDrawer: (product: ProductDTO) => void;
  closeFitDrawer: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY_BAG = "asa_atelier_bag_v1";
const STORAGE_KEY_PREFS = "asa_atelier_prefs_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("NGN");
  const [shippingZone, setShippingZone] = useState<ShippingZoneId>("lagos");
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isBagOpen, setBagOpen] = useState(false);
  const [fitDrawerProduct, setFitDrawerProduct] = useState<ProductDTO | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedBag = localStorage.getItem(STORAGE_KEY_BAG);
      if (savedBag) {
        const parsed = JSON.parse(savedBag) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const savedPrefs = localStorage.getItem(STORAGE_KEY_PREFS);
      if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs) as {
          currency?: CurrencyCode;
          shippingZone?: ShippingZoneId;
        };
        if (prefs.currency && prefs.currency in BRAND_CONFIG.currencies) {
          setCurrencyState(prefs.currency);
        }
        if (prefs.shippingZone) {
          setShippingZone(prefs.shippingZone);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY_BAG, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY_PREFS,
        JSON.stringify({ currency, shippingZone })
      );
    } catch {
      // Ignore storage errors
    }
  }, [currency, shippingZone, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    const defaultZone = BRAND_CONFIG.currencies[next]?.defaultZone;
    if (defaultZone) {
      setShippingZone(defaultZone);
    }
  }, []);

  const addToBag = useCallback(
    ({
      product,
      size,
      quantity = 1,
      isBespoke = false,
      bespokeMeasurements,
      bundleSpreadSlug,
      openDrawer = true,
    }: {
      product: Pick<ProductDTO, "id" | "slug" | "name" | "subtitle" | "priceNgn" | "primaryImage">;
      size: string;
      quantity?: number;
      isBespoke?: boolean;
      bespokeMeasurements?: BespokeMeasurements;
      bundleSpreadSlug?: string;
      openDrawer?: boolean;
    }) => {
      const normalizedSize = isBespoke ? "BESPOKE" : size;
      const measureSig = bespokeMeasurements
        ? `${bespokeMeasurements.unit}-${bespokeMeasurements.bustChest}-${bespokeMeasurements.waist}-${bespokeMeasurements.hip}`
        : "rtw";
      const key = `${product.id}:${normalizedSize}:${measureSig}`;

      setItems((prev) => {
        const existing = prev.find((it) => it.key === key);
        if (existing) {
          return prev.map((it) =>
            it.key === key
              ? {
                  ...it,
                  quantity: Math.min(10, it.quantity + quantity),
                  bundleSpreadSlug: bundleSpreadSlug ?? it.bundleSpreadSlug,
                }
              : it
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            subtitle: product.subtitle,
            priceNgn: product.priceNgn,
            image: product.primaryImage,
            size: normalizedSize,
            quantity,
            isBespoke,
            bespokeMeasurements,
            bundleSpreadSlug,
          },
        ];
      });

      if (openDrawer) {
        setBagOpen(true);
      } else {
        showToast(`Added ${product.name} to Atelier Bag`);
      }
    },
    [showToast]
  );

  const addFullSilhouetteBundle = useCallback(
    ({
      spreadSlug,
      products,
      defaultSize = "M",
    }: {
      spreadSlug: string;
      products: Array<
        Pick<
          ProductDTO,
          "id" | "slug" | "name" | "subtitle" | "priceNgn" | "primaryImage" | "stockCount"
        >
      >;
      defaultSize?: string;
    }) => {
      const available = products.filter((p) => p.stockCount > 0);
      available.forEach((product) => {
        addToBag({
          product,
          size: defaultSize,
          quantity: 1,
          isBespoke: false,
          bundleSpreadSlug: spreadSlug,
          openDrawer: false,
        });
      });
      setBagOpen(true);
      showToast("Full Silhouette added — 10% Atelier bundle savings applied");
    },
    [addToBag, showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((it) => it.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((it) => (it.key === key ? { ...it, quantity: Math.min(10, quantity) } : it))
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(() => items.reduce((sum, it) => sum + it.quantity, 0), [items]);
  const subtotalNgn = useMemo(
    () => items.reduce((sum, it) => sum + it.priceNgn * it.quantity, 0),
    [items]
  );

  // Qualifies for 10% silhouette savings when 3+ distinct pieces OR bundled from a lookbook spread with >=2 pieces
  const hasSilhouetteBundle = useMemo(() => {
    const distinctProducts = new Set(items.map((it) => it.productId)).size;
    if (distinctProducts >= 3) return true;
    const spreadCounts = new Map<string, number>();
    for (const it of items) {
      if (it.bundleSpreadSlug) {
        spreadCounts.set(it.bundleSpreadSlug, (spreadCounts.get(it.bundleSpreadSlug) ?? 0) + 1);
      }
    }
    return Array.from(spreadCounts.values()).some((c) => c >= 2);
  }, [items]);

  const discountNgn = useMemo(
    () =>
      hasSilhouetteBundle
        ? Math.round((subtotalNgn * BRAND_CONFIG.silhouetteBundleDiscountPct) / 100)
        : 0,
    [hasSilhouetteBundle, subtotalNgn]
  );

  const shippingFeeNgn = useMemo(
    () => calculateShippingFeeNgn(Math.max(0, subtotalNgn - discountNgn), shippingZone),
    [subtotalNgn, discountNgn, shippingZone]
  );

  const totalNgn = Math.max(0, subtotalNgn - discountNgn) + shippingFeeNgn;

  const formatPrice = useCallback(
    (amountNgn: number) => formatMoney(amountNgn, currency),
    [currency]
  );

  const openFitDrawer = useCallback((product: ProductDTO) => {
    setFitDrawerProduct(product);
  }, []);

  const closeFitDrawer = useCallback(() => {
    setFitDrawerProduct(null);
  }, []);

  const value: StoreContextValue = {
    currency,
    setCurrency,
    shippingZone,
    setShippingZone,
    items,
    itemCount,
    subtotalNgn,
    discountNgn,
    hasSilhouetteBundle,
    shippingFeeNgn,
    totalNgn,
    formatPrice,
    addToBag,
    addFullSilhouetteBundle,
    updateQuantity,
    removeItem,
    clearBag,
    isBagOpen,
    setBagOpen,
    fitDrawerProduct,
    openFitDrawer,
    closeFitDrawer,
    toastMessage,
    showToast,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 border border-[#141210]/15 bg-[#141210] px-5 py-3 text-xs tracking-wide text-[#F7F3EC] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
