import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { BRAND_CONFIG } from "@/config/brand";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: `${BRAND_CONFIG.name} — ${BRAND_CONFIG.tagline} | Lagos Luxury Ready-to-Wear`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description:
    "Nigerian luxury ready-to-wear atelier in Victoria Island, Lagos. Hand-dyed Abeokuta Adire silk, Iseyin Aso-Oke, and architectural tailoring with worldwide DHL Express dispatch.",
  openGraph: {
    title: `${BRAND_CONFIG.name} — ${BRAND_CONFIG.tagline}`,
    description:
      "Collection 01: Heritage Draped. Limited-batch Nigerian luxury ready-to-wear crafted in Lagos and shipped worldwide.",
    images: [{ url: "/images/hero-campaign.jpg", width: 1344, height: 756, alt: "ÀSÀ Collection 01 Campaign" }],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F3EC",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#F7F3EC] text-[#141210] antialiased selection:bg-[#8C5A3C]/20 selection:text-[#141210]">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
