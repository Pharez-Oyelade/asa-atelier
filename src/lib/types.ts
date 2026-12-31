import { CurrencyCode, ShippingZoneId } from "@/config/brand";

export interface BespokeMeasurements {
  unit: "in" | "cm";
  height: string;
  bustChest: string;
  waist: string;
  hip: string;
  hollowToHem: string;
  fitNotes?: string;
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  description: string;
  craftStory: string;
  fabricNotes: string;
  careGuide: string;
  priceNgn: number;
  batchCode: string;
  batchTotal: number;
  stockCount: number;
  sizes: string[];
  primaryImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  collection?: {
    id: string;
    slug: string;
    name: string;
    subtitle: string;
    season: string;
  };
  waitlistCount?: number;
}

export interface LookbookHotspotDTO {
  id: string;
  xPercent: number;
  yPercent: number;
  label: string;
  product: ProductDTO;
}

export interface LookbookSpreadDTO {
  id: string;
  slug: string;
  title: string;
  caption: string;
  imageUrl: string;
  bundleSavePct: number;
  hotspots: LookbookHotspotDTO[];
}

export interface CartItem {
  key: string; // productId + size + bespoke hash
  productId: string;
  slug: string;
  name: string;
  subtitle: string;
  priceNgn: number;
  image: string;
  size: string;
  quantity: number;
  isBespoke: boolean;
  bespokeMeasurements?: BespokeMeasurements;
  bundleSpreadSlug?: string;
}

export interface CheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingZone: ShippingZoneId;
  shippingAddress: string;
  city: string;
  country: string;
  currency: CurrencyCode;
  bundleDiscountApplied?: boolean;
  items: Array<{
    productId: string;
    size: string;
    quantity: number;
    isBespoke: boolean;
    bespokeMeasurements?: BespokeMeasurements;
  }>;
}
