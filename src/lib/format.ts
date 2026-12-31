import { BRAND_CONFIG, CurrencyCode, ShippingZoneConfig, ShippingZoneId } from "@/config/brand";

export function convertFromNgn(amountNgn: number, currency: CurrencyCode): number {
  const cfg = BRAND_CONFIG.currencies[currency] ?? BRAND_CONFIG.currencies.NGN;
  if (currency === "NGN") return Math.round(amountNgn);
  return Math.round(amountNgn * cfg.rate);
}

export function formatMoney(amountNgn: number, currency: CurrencyCode): string {
  const cfg = BRAND_CONFIG.currencies[currency] ?? BRAND_CONFIG.currencies.NGN;
  const converted = convertFromNgn(amountNgn, currency);
  const formattedNumber = new Intl.NumberFormat(cfg.locale, {
    maximumFractionDigits: 0,
  }).format(converted);
  return `${cfg.symbol}${formattedNumber}`;
}

export function getShippingZone(zoneId: ShippingZoneId): ShippingZoneConfig {
  return (
    BRAND_CONFIG.shippingZones.find((z) => z.id === zoneId) ??
    BRAND_CONFIG.shippingZones[0]
  );
}

export function calculateShippingFeeNgn(subtotalNgn: number, zoneId: ShippingZoneId): number {
  const zone = getShippingZone(zoneId);
  if (subtotalNgn <= 0) return 0;
  return subtotalNgn >= zone.freeThresholdNgn ? 0 : zone.feeNgn;
}

export function getFreeShippingRemainingNgn(subtotalNgn: number, zoneId: ShippingZoneId): number {
  const zone = getShippingZone(zoneId);
  return Math.max(0, zone.freeThresholdNgn - subtotalNgn);
}

export function getObjectPositionForPath(imagePath: string): string {
  if (imagePath.includes("hero-campaign")) return "68% 18%";
  if (imagePath.includes("hero-mobile")) return "50% 20%";
  if (imagePath.includes("atelier-craft")) return "50% 50%";
  if (imagePath.includes("spread-")) return "50% 25%";
  return "50% 16%";
}
