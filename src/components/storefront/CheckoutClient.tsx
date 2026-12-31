"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ExternalLink, Lock, MessageCircle, Ruler } from "lucide-react";
import { BRAND_CONFIG, ShippingZoneId } from "@/config/brand";
import { useStore } from "@/components/providers/StoreProvider";
import { getObjectPositionForPath, getShippingZone } from "@/lib/format";
import { PaystackSimulatorModal } from "@/components/storefront/PaystackSimulatorModal";

export function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    items,
    currency,
    shippingZone,
    setShippingZone,
    subtotalNgn,
    discountNgn,
    hasSilhouetteBundle,
    shippingFeeNgn,
    totalNgn,
    formatPrice,
    clearBag,
  } = useStore();

  const initialChannel = searchParams.get("channel") === "whatsapp" ? "whatsapp" : "paystack";
  const [channel, setChannel] = useState<"paystack" | "whatsapp">(initialChannel);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState(shippingZone === "uk_eu" ? "London" : shippingZone === "us_ca" ? "Atlanta" : "Lagos");
  const [country, setCountry] = useState(
    shippingZone === "uk_eu" ? "United Kingdom" : shippingZone === "us_ca" ? "United States" : "Nigeria"
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Paystack Simulator state
  const [simulatorData, setSimulatorData] = useState<{
    reference: string;
    simulatorToken: string;
    orderNumber: string;
    displayTotal: string;
    totalNgn: number;
  } | null>(null);

  // WhatsApp Concierge Confirmation state
  const [whatsappConfirmation, setWhatsappConfirmation] = useState<{
    orderNumber: string;
    whatsappUrl: string;
    whatsappMessage: string;
  } | null>(null);

  useEffect(() => {
    if (shippingZone === "lagos") {
      setCity((c) => (c ? c : "Lagos"));
      setCountry("Nigeria");
    } else if (shippingZone === "nigeria") {
      setCountry("Nigeria");
    } else if (shippingZone === "uk_eu") {
      setCountry("United Kingdom");
    } else if (shippingZone === "us_ca") {
      setCountry("United States");
    }
  }, [shippingZone]);

  const zone = getShippingZone(shippingZone);

  const buildPayload = () => ({
    customerName,
    customerEmail,
    customerPhone,
    shippingZone,
    shippingAddress,
    city,
    country,
    currency,
    bundleDiscountApplied: hasSilhouetteBundle,
    items: items.map((it) => ({
      productId: it.productId,
      size: it.size,
      quantity: it.quantity,
      isBespoke: it.isBespoke,
      bespokeMeasurements: it.bespokeMeasurements,
    })),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Your Atelier Bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload();

      if (channel === "paystack") {
        const res = await fetch("/api/checkout/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as {
          error?: string;
          order?: { orderNumber: string; displayTotal: string; totalNgn: number };
          paystack?: {
            mode: "live_test_api" | "interactive_simulator";
            reference: string;
            authorizationUrl?: string;
            simulatorToken?: string;
          };
        };

        if (!res.ok || !json.order || !json.paystack) {
          throw new Error(json.error || "Unable to initialize Paystack checkout.");
        }

        if (json.paystack.mode === "live_test_api" && json.paystack.authorizationUrl) {
          window.location.href = json.paystack.authorizationUrl;
          return;
        }

        if (json.paystack.simulatorToken) {
          setSimulatorData({
            reference: json.paystack.reference,
            simulatorToken: json.paystack.simulatorToken,
            orderNumber: json.order.orderNumber,
            displayTotal: json.order.displayTotal,
            totalNgn: json.order.totalNgn,
          });
        }
      } else {
        const res = await fetch("/api/checkout/whatsapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as {
          error?: string;
          order?: { orderNumber: string };
          whatsappUrl?: string;
          whatsappMessage?: string;
        };

        if (!res.ok || !json.order || !json.whatsappUrl) {
          throw new Error(json.error || "Unable to log WhatsApp concierge order.");
        }

        clearBag();
        setWhatsappConfirmation({
          orderNumber: json.order.orderNumber,
          whatsappUrl: json.whatsappUrl,
          whatsappMessage: json.whatsappMessage || "",
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (whatsappConfirmation) {
    return (
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-32 sm:px-8">
        <div className="border border-[#141210]/15 bg-[#EFE9DF]/70 p-8 sm:p-10">
          <div className="flex items-center gap-3 text-[#8C5A3C]">
            <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
            <span className="text-xs font-medium tracking-[0.14em] uppercase">
              Concierge Intent Logged
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-normal text-[#141210]">
            Reference {whatsappConfirmation.orderNumber}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5E554B]">
            Your selected pieces, shipping zone, and bespoke measurements have been reserved with
            our Victoria Island studio. Launch WhatsApp below to send your pre-formatted summary
            directly to our concierge desk.
          </p>

          <pre className="mt-6 overflow-x-auto whitespace-pre-wrap border border-[#141210]/12 bg-[#F7F3EC] p-4 font-sans text-xs leading-relaxed text-[#3D352E]">
            {whatsappConfirmation.whatsappMessage}
          </pre>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappConfirmation.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-[#141210] px-6 text-xs font-medium tracking-[0.12em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E]"
            >
              <MessageCircle className="h-4 w-4" />
              Open Pre-Filled WhatsApp Chat
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link
              href={`/order/${whatsappConfirmation.orderNumber}`}
              className="flex min-h-[48px] items-center justify-center border border-[#141210] px-6 text-xs font-medium tracking-[0.12em] uppercase text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F7F3EC]"
            >
              View Order Receipt
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 sm:px-8 lg:px-12 lg:pt-32">
      <div className="border-b border-[#141210]/12 pb-6">
        <p className="text-xs tracking-[0.16em] uppercase text-[#8C5A3C]">Hybrid Atelier Checkout</p>
        <h1 className="mt-2 font-display text-4xl font-normal text-[#141210] sm:text-5xl">
          Complete Your Order
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-display text-3xl text-[#141210]">Your Atelier Bag is empty</p>
          <p className="mt-2 text-sm text-[#5E554B]">
            Select garments from Collection 01 or our interactive lookbook spreads to proceed.
          </p>
          <Link
            href="/collections"
            className="mt-6 inline-flex min-h-[48px] items-center bg-[#141210] px-8 text-xs font-medium tracking-[0.14em] uppercase text-[#F7F3EC]"
          >
            Explore Collection 01
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Form Column */}
          <div className="space-y-10 lg:col-span-7">
            {/* Step 1: Settlement Channel */}
            <div>
              <h2 className="font-display text-2xl font-medium text-[#141210]">
                Choose How You Would Like to Complete
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setChannel("paystack")}
                  className={`cursor-pointer border p-5 text-left transition-colors ${
                    channel === "paystack"
                      ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                      : "border-[#141210]/15 bg-[#EFE9DF]/60 text-[#141210] hover:border-[#141210]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-medium tracking-[0.1em] uppercase">
                    <Lock className="h-4 w-4 text-[#A67C52]" />
                    Instant Paystack
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      channel === "paystack" ? "text-[#F7F3EC]/75" : "text-[#5E554B]"
                    }`}
                  >
                    Card, instant Nigerian bank transfer, or USSD with immediate inventory reservation.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setChannel("whatsapp")}
                  className={`cursor-pointer border p-5 text-left transition-colors ${
                    channel === "whatsapp"
                      ? "border-[#141210] bg-[#141210] text-[#F7F3EC]"
                      : "border-[#141210]/15 bg-[#EFE9DF]/60 text-[#141210] hover:border-[#141210]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-medium tracking-[0.1em] uppercase">
                    <MessageCircle className="h-4 w-4 text-[#A67C52]" />
                    WhatsApp Concierge
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      channel === "whatsapp" ? "text-[#F7F3EC]/75" : "text-[#5E554B]"
                    }`}
                  >
                    Logs your order &amp; measurements directly to our Lagos studio, then opens a
                    pre-filled WhatsApp concierge thread.
                  </p>
                </button>
              </div>
            </div>

            {/* Step 2: Client Details */}
            <div>
              <h2 className="font-display text-2xl font-medium text-[#141210]">
                Client &amp; Dispatch Details
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-name" className="block text-xs font-medium text-[#3D352E]">
                    Full Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Toluwanimi Adeyemi"
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="chk-email" className="block text-xs font-medium text-[#3D352E]">
                    Email Address
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="client@example.com"
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-medium text-[#3D352E]">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+234 809 000 1122"
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="chk-zone" className="block text-xs font-medium text-[#3D352E]">
                    Dispatch Zone
                  </label>
                  <select
                    id="chk-zone"
                    value={shippingZone}
                    onChange={(e) => setShippingZone(e.target.value as ShippingZoneId)}
                    className="mt-1.5 w-full cursor-pointer border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm"
                  >
                    {BRAND_CONFIG.shippingZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} ({z.etaDays}) —{" "}
                        {subtotalNgn - discountNgn >= z.freeThresholdNgn
                          ? "Complimentary"
                          : formatPrice(z.feeNgn)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="chk-address" className="block text-xs font-medium text-[#3D352E]">
                    Street Address
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="14 Bourdillon Road, Ikoyi"
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium text-[#3D352E]">
                    City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="chk-country" className="block text-xs font-medium text-[#3D352E]">
                    Country
                  </label>
                  <input
                    id="chk-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1.5 w-full border border-[#141210]/18 bg-white/75 px-3.5 py-3 text-sm"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-[#9F2D20]/35 bg-[#9F2D20]/8 px-4 py-3 text-sm text-[#9F2D20]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 bg-[#141210] text-xs font-medium tracking-[0.14em] uppercase text-[#F7F3EC] transition-colors hover:bg-[#3D352E] disabled:opacity-60"
            >
              {channel === "paystack" ? (
                <>
                  <Lock className="h-4 w-4" />
                  {submitting
                    ? "Initializing Paystack..."
                    : `Pay ${formatPrice(totalNgn)} via Paystack`}
                </>
              ) : (
                <>
                  <MessageCircle className="h-4 w-4" />
                  {submitting
                    ? "Logging Concierge Order..."
                    : `Reserve & Open WhatsApp Concierge (${formatPrice(totalNgn)})`}
                </>
              )}
            </button>
          </div>

          {/* Right Order Summary Column */}
          <div className="lg:col-span-5">
            <div className="border border-[#141210]/12 bg-[#EFE9DF]/70 p-6 sm:p-8">
              <h2 className="font-display text-2xl font-medium text-[#141210]">Order Summary</h2>
              <ul className="mt-5 divide-y divide-[#141210]/10">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                    <div className="h-24 w-18 shrink-0 overflow-hidden bg-[#E5DDD1]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        style={{ objectPosition: getObjectPositionForPath(item.image) }}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between gap-2">
                        <p className="font-display text-xl text-[#141210]">{item.name}</p>
                        <p className="text-sm font-medium tabular-nums text-[#141210]">
                          {formatPrice(item.priceNgn * item.quantity)}
                        </p>
                      </div>
                      <p className="text-xs text-[#5E554B]">
                        {item.isBespoke ? "Bespoke Atelier Tailoring" : `Size ${item.size}`} × {item.quantity}
                      </p>
                      {item.isBespoke && item.bespokeMeasurements && (
                        <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#8C5A3C]">
                          <Ruler className="h-3 w-3" />
                          H {item.bespokeMeasurements.height} · B {item.bespokeMeasurements.bustChest} · W{" "}
                          {item.bespokeMeasurements.waist} · Hip {item.bespokeMeasurements.hip} (
                          {item.bespokeMeasurements.unit})
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2.5 border-t border-[#141210]/12 pt-5 text-sm">
                <div className="flex justify-between text-[#5E554B]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#141210]">{formatPrice(subtotalNgn)}</span>
                </div>
                {hasSilhouetteBundle && discountNgn > 0 && (
                  <div className="flex justify-between text-[#8C5A3C]">
                    <span>Full Silhouette Savings (10%)</span>
                    <span className="tabular-nums">-{formatPrice(discountNgn)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5E554B]">
                  <span>{zone.shortLabel} ({zone.etaDays})</span>
                  <span className="tabular-nums text-[#141210]">
                    {shippingFeeNgn === 0 ? "Complimentary" : formatPrice(shippingFeeNgn)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#141210]/12 pt-3 text-lg font-medium text-[#141210]">
                  <span>Total ({currency})</span>
                  <span className="tabular-nums">{formatPrice(totalNgn)}</span>
                </div>
                {currency !== "NGN" && (
                  <p className="text-[11px] text-[#5E554B] tabular-nums">
                    Settled in Naira equivalent: ₦{new Intl.NumberFormat("en-NG").format(totalNgn)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>
      )}

      {simulatorData && (
        <PaystackSimulatorModal
          open={Boolean(simulatorData)}
          reference={simulatorData.reference}
          simulatorToken={simulatorData.simulatorToken}
          orderNumber={simulatorData.orderNumber}
          customerEmail={customerEmail}
          displayTotal={simulatorData.displayTotal}
          totalNgn={simulatorData.totalNgn}
          onClose={() => setSimulatorData(null)}
          onVerified={(orderNo) => {
            setSimulatorData(null);
            clearBag();
            router.push(`/order/${orderNo}`);
          }}
        />
      )}
    </div>
  );
}
