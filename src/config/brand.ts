export type CurrencyCode = "NGN" | "GBP" | "USD";

export type ShippingZoneId = "lagos" | "nigeria" | "uk_eu" | "us_ca";

export interface ShippingZoneConfig {
  id: ShippingZoneId;
  label: string;
  shortLabel: string;
  region: string;
  etaDays: string;
  feeNgn: number;
  freeThresholdNgn: number;
  defaultCurrency: CurrencyCode;
}

export const BRAND_CONFIG = {
  name: "ÀSÀ",
  tagline: "Draped in Heritage",
  editionLabel: "Collection 01 — ÀṢÀ: Heritage Draped",
  city: "Victoria Island, Lagos",
  studioAddress: "Adeola Odeku, Victoria Island, Lagos",
  supportEmail: "concierge@asa-atelier.ng",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348090001122",
  instagramHandle: "@asa.atelier",
  defaultCurrency: "NGN" as CurrencyCode,
  currencies: {
    NGN: {
      code: "NGN" as CurrencyCode,
      symbol: "₦",
      rate: 1,
      locale: "en-NG",
      label: "NGN (₦)",
      defaultZone: "lagos" as ShippingZoneId,
    },
    GBP: {
      code: "GBP" as CurrencyCode,
      symbol: "£",
      rate: 0.00051,
      locale: "en-GB",
      label: "GBP (£)",
      defaultZone: "uk_eu" as ShippingZoneId,
    },
    USD: {
      code: "USD" as CurrencyCode,
      symbol: "$",
      rate: 0.00064,
      locale: "en-US",
      label: "USD ($)",
      defaultZone: "us_ca" as ShippingZoneId,
    },
  },
  shippingZones: [
    {
      id: "lagos" as ShippingZoneId,
      label: "Lagos Same/Next-Day Courier",
      shortLabel: "Lagos Atelier Courier",
      region: "Victoria Island, Ikoyi, Lekki & Mainland",
      etaDays: "1–2 days",
      feeNgn: 6500,
      freeThresholdNgn: 250000,
      defaultCurrency: "NGN" as CurrencyCode,
    },
    {
      id: "nigeria" as ShippingZoneId,
      label: "Abuja, PH & Nationwide Express",
      shortLabel: "Nationwide Express",
      region: "Abuja, Port Harcourt & major Nigerian cities",
      etaDays: "2–4 days",
      feeNgn: 14500,
      freeThresholdNgn: 350000,
      defaultCurrency: "NGN" as CurrencyCode,
    },
    {
      id: "uk_eu" as ShippingZoneId,
      label: "United Kingdom & Europe (DHL Express)",
      shortLabel: "UK & Europe DHL",
      region: "London, Manchester, Paris & EU tracked air",
      etaDays: "4–6 business days",
      feeNgn: 68000,
      freeThresholdNgn: 600000,
      defaultCurrency: "GBP" as CurrencyCode,
    },
    {
      id: "us_ca" as ShippingZoneId,
      label: "United States & Canada (DHL Express)",
      shortLabel: "US & Canada DHL",
      region: "New York, Atlanta, Houston, Toronto & nationwide",
      etaDays: "5–7 business days",
      feeNgn: 78000,
      freeThresholdNgn: 650000,
      defaultCurrency: "USD" as CurrencyCode,
    },
  ] as ShippingZoneConfig[],
  sizeConversionMatrix: [
    { rtw: "XS", ng: "6", uk: "6", us: "2", bustIn: "32–33", waistIn: "24–25", hipIn: "35–36" },
    { rtw: "S", ng: "8–10", uk: "8–10", us: "4–6", bustIn: "34–35", waistIn: "26–27", hipIn: "37–38" },
    { rtw: "M", ng: "12", uk: "12", us: "8", bustIn: "36–37", waistIn: "28–29", hipIn: "39–40" },
    { rtw: "L", ng: "14", uk: "14", us: "10", bustIn: "38–40", waistIn: "30–32", hipIn: "41–43" },
    { rtw: "XL", ng: "16–18", uk: "16–18", us: "12–14", bustIn: "41–44", waistIn: "33–36", hipIn: "44–47" },
  ],
  silhouetteBundleDiscountPct: 10,
} as const;
