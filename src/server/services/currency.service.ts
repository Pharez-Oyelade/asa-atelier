import { BRAND_CONFIG, CurrencyCode, ShippingZoneId } from "@/config/brand";
import { calculateShippingFeeNgn, convertFromNgn, formatMoney, getShippingZone } from "@/lib/format";

export interface PricingSummary {
  currency: CurrencyCode;
  shippingZone: ShippingZoneId;
  subtotalNgn: number;
  discountNgn: number;
  shippingFeeNgn: number;
  totalNgn: number;
  displaySubtotal: string;
  displayDiscount: string;
  displayShipping: string;
  displayTotal: string;
  etaDays: string;
  shippingLabel: string;
  isDiaspora: boolean;
}

export function computeOrderPricing(params: {
  subtotalNgn: number;
  shippingZone: ShippingZoneId;
  currency: CurrencyCode;
  bundleDiscountApplied?: boolean;
}): PricingSummary {
  const zone = getShippingZone(params.shippingZone);
  const discountNgn = params.bundleDiscountApplied
    ? Math.round((params.subtotalNgn * BRAND_CONFIG.silhouetteBundleDiscountPct) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, params.subtotalNgn - discountNgn);
  const shippingFeeNgn = calculateShippingFeeNgn(discountedSubtotal, zone.id);
  const totalNgn = discountedSubtotal + shippingFeeNgn;

  return {
    currency: params.currency,
    shippingZone: zone.id,
    subtotalNgn: params.subtotalNgn,
    discountNgn,
    shippingFeeNgn,
    totalNgn,
    displaySubtotal: formatMoney(params.subtotalNgn, params.currency),
    displayDiscount: formatMoney(discountNgn, params.currency),
    displayShipping: shippingFeeNgn === 0 ? "Complimentary" : formatMoney(shippingFeeNgn, params.currency),
    displayTotal: formatMoney(totalNgn, params.currency),
    etaDays: zone.etaDays,
    shippingLabel: zone.label,
    isDiaspora: zone.id === "uk_eu" || zone.id === "us_ca",
  };
}

export function toPaystackKobo(totalNgn: number): number {
  return Math.max(100, Math.round(totalNgn * 100));
}

export { convertFromNgn, formatMoney, getShippingZone };
