import { PrismaClient, OrderChannel, OrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ÀSÀ — Draped in Heritage database...");

  // 1. Default Atelier Owner Account
  const ownerEmail = (process.env.ADMIN_DEFAULT_EMAIL || "atelier@asa-atelier.ng").toLowerCase();
  const ownerPassword = process.env.ADMIN_DEFAULT_PASSWORD || "AsaAtelier2026!";
  const passwordHash = await bcrypt.hash(ownerPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: ownerEmail },
    update: { name: "ÀSÀ Creative Director" },
    create: {
      email: ownerEmail,
      name: "ÀSÀ Creative Director",
      passwordHash,
      role: "OWNER",
    },
  });

  // 2. Debut Capsule Collection
  const collection = await prisma.collection.upsert({
    where: { slug: "heritage-draped" },
    update: {
      name: "Collection 01 — ÀṢÀ: Heritage Draped",
      subtitle: "Lagos Atelier • Hand-Finished Ready-to-Wear",
      season: "Dry Season Edition",
      description:
        "Eight architectural silhouettes cut in Victoria Island from Abeokuta hand-resist Adire silk, Iseyin hand-loomed Aso-Oke, and washed organic linen.",
      heroImage: "/images/hero-campaign.jpg",
      isActive: true,
    },
    create: {
      slug: "heritage-draped",
      name: "Collection 01 — ÀṢÀ: Heritage Draped",
      subtitle: "Lagos Atelier • Hand-Finished Ready-to-Wear",
      season: "Dry Season Edition",
      description:
        "Eight architectural silhouettes cut in Victoria Island from Abeokuta hand-resist Adire silk, Iseyin hand-loomed Aso-Oke, and washed organic linen.",
      heroImage: "/images/hero-campaign.jpg",
      isActive: true,
    },
  });

  // 3. Curated 8-Piece Heritage Catalog
  const productsData = [
    {
      slug: "iyalode",
      name: "Ìyálóde",
      subtitle: "Draped Adire Silk Boubou",
      category: "Womenswear",
      description:
        "A floor-grazing silhouette cut from fluid mulberry silk twill, balancing hand-resist Abeokuta indigo panels against an unbleached raw ivory drape.",
      craftStory:
        "Dyed in small vats by third-generation women artisans in Kemta, Abeokuta using cassava-paste resist before being French-seamed by hand at our Victoria Island atelier.",
      fabricNotes: "100% 22-momme mulberry silk twill; hand-dyed natural indigo resist; raw ivory silk contrast panel.",
      careGuide: "Specialist dry clean only. Steam gently on low heat from the reverse side. Store hung on padded linen hangers away from direct sunlight.",
      priceNgn: 245000,
      batchCode: "Batch 01",
      batchTotal: 15,
      stockCount: 4,
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/iyalode.jpg",
      galleryImages: ["/images/pieces/iyalode.jpg", "/images/atelier-craft.jpg", "/images/hero-campaign.jpg"],
      isFeatured: true,
    },
    {
      slug: "oba",
      name: "Ọba",
      subtitle: "Structured Heritage Kaftan",
      category: "Co-ed",
      description:
        "An architectural two-piece kaftan in heavyweight espresso-obsidian cotton-linen, distinguished by crisp shoulder structure and tonal hand-stitched placket geometry.",
      craftStory:
        "Tailored on traditional Lagos canvas interlining with over 14 hours of tonal geometric needlework inspired by royal Yoruba ceremonial architecture.",
      fabricNotes: "70% heavyweight combed Lagos cotton, 30% Belgian flax linen; breathable unlined weave; matching wide-straight trousers.",
      careGuide: "Dry clean recommended, or cold gentle hand wash separately. Press with steam cloth on medium setting.",
      priceNgn: 195000,
      batchCode: "Batch 01",
      batchTotal: 20,
      stockCount: 6,
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/oba.jpg",
      galleryImages: ["/images/pieces/oba.jpg", "/images/lookbook/spread-lagos-atelier.jpg"],
      isFeatured: true,
    },
    {
      slug: "aso-ola",
      name: "Aṣọ-Ọlá",
      subtitle: "Sculpted Aso-Oke Wrap Dress",
      category: "Occasion",
      description:
        "A commanding evening column uniting a structured hand-loomed Iseyin Aso-Oke bodice with a fluid, high-drape raw ivory silk-crepe wrap skirt.",
      craftStory:
        "Narrow-strip Aso-Oke woven in warm sandstone and burnished bronze by master weavers in Iseyin, Oyo State, then sculpted onto silk-crepe in Lagos.",
      fabricNotes: "Hand-loomed cotton-silk Aso-Oke bodice; 100% heavy silk-crepe wrap skirt; concealed side zip and internal waist stay.",
      careGuide: "Specialist dry clean only to preserve the hand-loomed Aso-Oke grain and crepe fall.",
      priceNgn: 285000,
      batchCode: "Batch 01",
      batchTotal: 12,
      stockCount: 3,
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/aso-ola.jpg",
      galleryImages: ["/images/pieces/aso-ola.jpg", "/images/atelier-craft.jpg"],
      isFeatured: true,
    },
    {
      slug: "irin-ajo",
      name: "Ìrìn-Àjò",
      subtitle: "Flowing Sandstone Resort Set",
      category: "Resort",
      description:
        "Effortless warm-climate tailoring in enzyme-washed sandstone raw linen: a relaxed dropped-shoulder tunic paired with wide flowing resort trousers.",
      craftStory:
        "Designed for coastal Lagos afternoons and effortless transit between Victoria Island, London, and Lisbon without sacrificing silhouette discipline.",
      fabricNotes: "100% washed organic mid-weight raw linen; horn button cuffs; deep side pockets and elasticated internal drawcord waist.",
      careGuide: "Cold hand wash or gentle cycle inside mesh bag. Line dry in shade; steam lightly to preserve natural linen texture.",
      priceNgn: 165000,
      batchCode: "Batch 02",
      batchTotal: 20,
      stockCount: 9,
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/irin-ajo.jpg",
      galleryImages: ["/images/pieces/irin-ajo.jpg", "/images/lookbook/spread-lagos-atelier.jpg"],
      isFeatured: true,
    },
    {
      slug: "ewa",
      name: "Ẹwà",
      subtitle: "Pleated Bronze Column Dress",
      category: "Occasion",
      description:
        "A liquid, architectural micro-pleated column dress in burnished bronze cupro silk with an understated draped boat neckline that catches evening light with every step.",
      craftStory:
        "Precision accordion-pleated in small numbered runs of ten, finished with hand-rolled armholes and a weighted hem for sculptural movement.",
      fabricNotes: "100% Bemberg cupro silk satin; permanent architectural micro-pleating; breathable cooling drape.",
      careGuide: "Dry clean only. Never iron directly; store rolled loosely in the supplied cotton dust bag to preserve pleat memory.",
      priceNgn: 260000,
      batchCode: "Batch 01",
      batchTotal: 10,
      stockCount: 2,
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/ewa.jpg",
      galleryImages: ["/images/pieces/ewa.jpg", "/images/lookbook/spread-heritage-evening.jpg"],
      isFeatured: true,
    },
    {
      slug: "orunmila",
      name: "Ọ̀rúnmìlà",
      subtitle: "Heritage Belted Kimono Coat",
      category: "Co-ed",
      description:
        "An enveloping mid-calf architectural coat crafted from hand-woven charcoal-and-sandstone cotton jacquard with wide kimono sleeves and a detachable obi waist sash.",
      craftStory:
        "Cut from heavy textured West African jacquard cloth engineered to bridge crisp Harmattan evenings and northern autumn layering.",
      fabricNotes: "100% hand-woven heavy cotton jacquard; unlined bound interior seams; deep patch pockets and sculpted obi belt.",
      careGuide: "Dry clean or cool spot clean. Steam vertically to refresh natural cotton fibers.",
      priceNgn: 220000,
      batchCode: "Batch 01",
      batchTotal: 15,
      stockCount: 5,
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/orunmila.jpg",
      galleryImages: ["/images/pieces/orunmila.jpg", "/images/lookbook/spread-heritage-evening.jpg"],
      isFeatured: true,
    },
    {
      slug: "osupa",
      name: "Òṣùpá",
      subtitle: "Indigo Evening Adire Two-Piece",
      category: "Womenswear",
      description:
        "Deep moonlit natural indigo silk satin rendered as an asymmetric draped sleeveless tunic paired with a floor-sweeping bias-cut evening skirt.",
      craftStory:
        "Dipped seven times in fermented natural indigo vats for an iridescent midnight hue before bias-cutting in our Lagos studio. Batch 01 is complete; Batch 02 waitlist is now open.",
      fabricNotes: "100% heavyweight silk charmeuse satin; hand-dyed cassava-paste indigo; concealed side zip on bias skirt.",
      careGuide: "Specialist dry clean only. Natural indigo deepens gracefully with wear.",
      priceNgn: 235000,
      batchCode: "Batch 01",
      batchTotal: 12,
      stockCount: 0, // Intentionally sold out for live Drop Waitlist showcase!
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/osupa.jpg",
      galleryImages: ["/images/pieces/osupa.jpg", "/images/atelier-craft.jpg"],
      isFeatured: true,
    },
    {
      slug: "adun",
      name: "Adùn",
      subtitle: "Tailored Ivory Heritage Tunic Set",
      category: "Co-ed",
      description:
        "Quiet monochrome minimalism in unbleached organic ivory cotton: a crisp blind-stitched mandarin tunic paired with ankle-skimming tailored trousers.",
      craftStory:
        "Finished with invisible hand-blind hems and mother-of-pearl inner collar buttons, embodying ÀSÀ's restrained architectural philosophy.",
      fabricNotes: "100% unbleached organic heavyweight cotton twill; concealed placket; structured collar stand.",
      careGuide: "Dry clean or cold gentle wash with mild pH-neutral detergent. Press with warm steam.",
      priceNgn: 180000,
      batchCode: "Batch 02",
      batchTotal: 18,
      stockCount: 7,
      sizes: ["XS", "S", "M", "L", "XL", "BESPOKE"],
      primaryImage: "/images/pieces/adun.jpg",
      galleryImages: ["/images/pieces/adun.jpg", "/images/lookbook/spread-lagos-atelier.jpg"],
      isFeatured: true,
    },
  ];

  const productBySlug: Record<string, { id: string; name: string; priceNgn: number }> = {};

  for (const item of productsData) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        subtitle: item.subtitle,
        category: item.category,
        description: item.description,
        craftStory: item.craftStory,
        fabricNotes: item.fabricNotes,
        careGuide: item.careGuide,
        priceNgn: item.priceNgn,
        batchCode: item.batchCode,
        batchTotal: item.batchTotal,
        stockCount: item.stockCount,
        sizes: item.sizes,
        primaryImage: item.primaryImage,
        galleryImages: item.galleryImages,
        isFeatured: item.isFeatured,
        collectionId: collection.id,
      },
      create: {
        ...item,
        collectionId: collection.id,
      },
    });
    productBySlug[item.slug] = { id: product.id, name: product.name, priceNgn: product.priceNgn };
  }

  // 4. Two Interactive "Shop the Look" Editorial Spreads
  const spread1 = await prisma.lookbookSpread.upsert({
    where: { slug: "heritage-evening" },
    update: {
      title: "Heritage Evening — Study in Indigo & Bronze",
      caption:
        "Hand-dyed Abeokuta Adire silk, woven charcoal jacquard, and architectural bronze pleating styled for Lagos gallery nights and diaspora black-tie salons.",
      imageUrl: "/images/lookbook/spread-heritage-evening.jpg",
      bundleSavePct: 10,
    },
    create: {
      slug: "heritage-evening",
      title: "Heritage Evening — Study in Indigo & Bronze",
      caption:
        "Hand-dyed Abeokuta Adire silk, woven charcoal jacquard, and architectural bronze pleating styled for Lagos gallery nights and diaspora black-tie salons.",
      imageUrl: "/images/lookbook/spread-heritage-evening.jpg",
      bundleSavePct: 10,
    },
  });

  await prisma.lookbookHotspot.deleteMany({ where: { spreadId: spread1.id } });
  await prisma.lookbookHotspot.createMany({
    data: [
      {
        spreadId: spread1.id,
        productId: productBySlug["iyalode"].id,
        xPercent: 18,
        yPercent: 52,
        label: "Ìyálóde Draped Adire Silk Boubou",
      },
      {
        spreadId: spread1.id,
        productId: productBySlug["orunmila"].id,
        xPercent: 50,
        yPercent: 48,
        label: "Ọ̀rúnmìlà Heritage Belted Kimono Coat",
      },
      {
        spreadId: spread1.id,
        productId: productBySlug["ewa"].id,
        xPercent: 83,
        yPercent: 50,
        label: "Ẹwà Pleated Bronze Column Dress",
      },
    ],
  });

  const spread2 = await prisma.lookbookSpread.upsert({
    where: { slug: "lagos-atelier" },
    update: {
      title: "Lagos Atelier — Co-ed Tailoring in Sandstone & Obsidian",
      caption:
        "Structured cotton-linen kaftans, washed raw resort linen, and draped ivory silhouettes calibrated for warm-climate poise from Ikoyi to Mayfair.",
      imageUrl: "/images/lookbook/spread-lagos-atelier.jpg",
      bundleSavePct: 10,
    },
    create: {
      slug: "lagos-atelier",
      title: "Lagos Atelier — Co-ed Tailoring in Sandstone & Obsidian",
      caption:
        "Structured cotton-linen kaftans, washed raw resort linen, and draped ivory silhouettes calibrated for warm-climate poise from Ikoyi to Mayfair.",
      imageUrl: "/images/lookbook/spread-lagos-atelier.jpg",
      bundleSavePct: 10,
    },
  });

  await prisma.lookbookHotspot.deleteMany({ where: { spreadId: spread2.id } });
  await prisma.lookbookHotspot.createMany({
    data: [
      {
        spreadId: spread2.id,
        productId: productBySlug["oba"].id,
        xPercent: 18,
        yPercent: 50,
        label: "Ọba Structured Heritage Kaftan",
      },
      {
        spreadId: spread2.id,
        productId: productBySlug["irin-ajo"].id,
        xPercent: 50,
        yPercent: 48,
        label: "Ìrìn-Àjò Flowing Sandstone Resort Set",
      },
      {
        spreadId: spread2.id,
        productId: productBySlug["adun"].id,
        xPercent: 83,
        yPercent: 50,
        label: "Adùn Tailored Ivory Heritage Tunic Set",
      },
    ],
  });

  // 5. Seed 14 Realistic Orders (only if none exist yet so user test orders are preserved)
  const existingOrdersCount = await prisma.order.count();
  if (existingOrdersCount === 0) {
    const now = Date.now();
    const daysAgo = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000);

    const seededOrders: Array<{
      orderNumber: string;
      channel: OrderChannel;
      status: OrderStatus;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      shippingZone: string;
      shippingAddress: string;
      city: string;
      country: string;
      currency: string;
      subtotalNgn: number;
      shippingFeeNgn: number;
      discountNgn: number;
      totalNgn: number;
      displayTotal: string;
      paystackReference?: string;
      paystackChannel?: string;
      whatsappPayload?: string;
      createdAt: Date;
      items: Array<{
        slug: string;
        size: string;
        quantity: number;
        isBespoke?: boolean;
        bespokeMeasurements?: Record<string, string>;
      }>;
    }> = [
      {
        orderNumber: "ASA-2601-0011",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.DELIVERED,
        customerName: "Toluwanimi Adeyemi",
        customerEmail: "tolu.adeyemi@example.com",
        customerPhone: "+234 809 221 4401",
        shippingZone: "lagos",
        shippingAddress: "14 Bourdillon Road, Ikoyi",
        city: "Lagos",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 285000,
        shippingFeeNgn: 0,
        discountNgn: 0,
        totalNgn: 285000,
        displayTotal: "₦285,000",
        paystackReference: "ASA_PS_SEED_0011",
        paystackChannel: "card",
        createdAt: daysAgo(18),
        items: [{ slug: "aso-ola", size: "M", quantity: 1 }],
      },
      {
        orderNumber: "ASA-2601-0012",
        channel: OrderChannel.WHATSAPP_CONCIERGE,
        status: OrderStatus.IN_ATELIER_TAILORING,
        customerName: "Chidinma Okonkwo",
        customerEmail: "chidinma.okonkwo@example.co.uk",
        customerPhone: "+44 7700 900412",
        shippingZone: "uk_eu",
        shippingAddress: "28 Kensington Park Road",
        city: "London",
        country: "United Kingdom",
        currency: "GBP",
        subtotalNgn: 505000,
        shippingFeeNgn: 68000,
        discountNgn: 0,
        totalNgn: 573000,
        displayTotal: "£292",
        whatsappPayload:
          "ÀSÀ Private Concierge Order ASA-2601-0012 — Ìyálóde (Bespoke) + Ẹwà (M) • London DHL Express • Total £292",
        createdAt: daysAgo(15),
        items: [
          {
            slug: "iyalode",
            size: "BESPOKE",
            quantity: 1,
            isBespoke: true,
            bespokeMeasurements: {
              unit: "in",
              height: "5'9\"",
              bustChest: "36",
              waist: "28.5",
              hip: "40",
              hollowToHem: "59",
              fitNotes: "Prefer fluid drape at shoulder; 2-inch heel allowance on hem.",
            },
          },
          { slug: "ewa", size: "M", quantity: 1 },
        ],
      },
      {
        orderNumber: "ASA-2601-0013",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.DISPATCHED,
        customerName: "Damilola Fashola",
        customerEmail: "dami.fashola@example.com",
        customerPhone: "+234 803 771 9820",
        shippingZone: "nigeria",
        shippingAddress: "8 Danube Street, Maitama",
        city: "Abuja",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 415000,
        shippingFeeNgn: 0,
        discountNgn: 0,
        totalNgn: 415000,
        displayTotal: "₦415,000",
        paystackReference: "ASA_PS_SEED_0013",
        paystackChannel: "bank_transfer",
        createdAt: daysAgo(13),
        items: [
          { slug: "oba", size: "L", quantity: 1 },
          { slug: "orunmila", size: "L", quantity: 1 },
        ],
      },
      {
        orderNumber: "ASA-2601-0014",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.PAID,
        customerName: "Nadia Mensah-Cole",
        customerEmail: "nadia.cole@example.com",
        customerPhone: "+1 (404) 555-0194",
        shippingZone: "us_ca",
        shippingAddress: "1180 Peachtree St NE, Apt 2402",
        city: "Atlanta, GA",
        country: "United States",
        currency: "USD",
        subtotalNgn: 725000,
        shippingFeeNgn: 0,
        discountNgn: 72500,
        totalNgn: 652500,
        displayTotal: "$418",
        paystackReference: "ASA_PS_SEED_0014",
        paystackChannel: "card",
        createdAt: daysAgo(11),
        items: [
          { slug: "iyalode", size: "S", quantity: 1 },
          { slug: "orunmila", size: "S", quantity: 1 },
          { slug: "ewa", size: "S", quantity: 1 },
        ],
      },
      {
        orderNumber: "ASA-2601-0015",
        channel: OrderChannel.WHATSAPP_CONCIERGE,
        status: OrderStatus.PAID,
        customerName: "Babajide Ogunleye",
        customerEmail: "jide.ogunleye@example.com",
        customerPhone: "+234 812 504 1190",
        shippingZone: "lagos",
        shippingAddress: "22 Adeola Odeku, Victoria Island",
        city: "Lagos",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 195000,
        shippingFeeNgn: 6500,
        discountNgn: 0,
        totalNgn: 201500,
        displayTotal: "₦201,500",
        whatsappPayload:
          "ÀSÀ Private Concierge Order ASA-2601-0015 — Ọba Structured Heritage Kaftan (Bespoke) • Victoria Island Same-Day • Total ₦201,500",
        createdAt: daysAgo(10),
        items: [
          {
            slug: "oba",
            size: "BESPOKE",
            quantity: 1,
            isBespoke: true,
            bespokeMeasurements: {
              unit: "in",
              height: "6'1\"",
              bustChest: "42",
              waist: "34",
              hip: "40",
              hollowToHem: "43",
              fitNotes: "Tailored shoulder seam, slim-straight ankle trouser hem at 31.5 in.",
            },
          },
        ],
      },
      {
        orderNumber: "ASA-2601-0016",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.DELIVERED,
        customerName: "Zainab Danjuma",
        customerEmail: "zainab.danjuma@example.com",
        customerPhone: "+234 809 883 2104",
        shippingZone: "nigeria",
        shippingAddress: "19 Yakubu Gowon Crescent, Asokoro",
        city: "Abuja",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 260000,
        shippingFeeNgn: 14500,
        discountNgn: 0,
        totalNgn: 274500,
        displayTotal: "₦274,500",
        paystackReference: "ASA_PS_SEED_0016",
        paystackChannel: "card",
        createdAt: daysAgo(9),
        items: [{ slug: "ewa", size: "S", quantity: 1 }],
      },
      {
        orderNumber: "ASA-2601-0017",
        channel: OrderChannel.WHATSAPP_CONCIERGE,
        status: OrderStatus.WHATSAPP_INITIATED,
        customerName: "Amaka Nwachukwu",
        customerEmail: "amaka.n@example.ca",
        customerPhone: "+1 (416) 555-0148",
        shippingZone: "us_ca",
        shippingAddress: "88 Yorkville Avenue",
        city: "Toronto, ON",
        country: "Canada",
        currency: "USD",
        subtotalNgn: 285000,
        shippingFeeNgn: 78000,
        discountNgn: 0,
        totalNgn: 363000,
        displayTotal: "$232",
        whatsappPayload:
          "ÀSÀ Private Concierge Order ASA-2601-0017 — Aṣọ-Ọlá Sculpted Aso-Oke Wrap Dress (Bespoke) • Toronto DHL Express • Total $232",
        createdAt: daysAgo(7),
        items: [
          {
            slug: "aso-ola",
            size: "BESPOKE",
            quantity: 1,
            isBespoke: true,
            bespokeMeasurements: {
              unit: "cm",
              height: "171",
              bustChest: "91",
              waist: "72",
              hip: "102",
              hollowToHem: "148",
              fitNotes: "Structured waist cinch; attending gallery wedding in May.",
            },
          },
        ],
      },
      {
        orderNumber: "ASA-2601-0018",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.IN_ATELIER_TAILORING,
        customerName: "Kemi Balogun",
        customerEmail: "kemi.balogun@example.co.uk",
        customerPhone: "+44 7700 900771",
        shippingZone: "uk_eu",
        shippingAddress: "41 Marylebone High Street",
        city: "London",
        country: "United Kingdom",
        currency: "GBP",
        subtotalNgn: 425000,
        shippingFeeNgn: 68000,
        discountNgn: 0,
        totalNgn: 493000,
        displayTotal: "£251",
        paystackReference: "ASA_PS_SEED_0018",
        paystackChannel: "card",
        createdAt: daysAgo(6),
        items: [
          {
            slug: "iyalode",
            size: "BESPOKE",
            quantity: 1,
            isBespoke: true,
            bespokeMeasurements: {
              unit: "in",
              height: "5'7\"",
              bustChest: "38",
              waist: "30",
              hip: "42",
              hollowToHem: "57",
              fitNotes: "Slightly narrower cuff opening on sleeves.",
            },
          },
          { slug: "adun", size: "M", quantity: 1 },
        ],
      },
      {
        orderNumber: "ASA-2601-0019",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.DISPATCHED,
        customerName: "Oluwaseun Ajayi",
        customerEmail: "seun.ajayi@example.com",
        customerPhone: "+234 805 612 8840",
        shippingZone: "lagos",
        shippingAddress: "7 Admiralty Way, Lekki Phase 1",
        city: "Lagos",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 345000,
        shippingFeeNgn: 0,
        discountNgn: 0,
        totalNgn: 345000,
        displayTotal: "₦345,000",
        paystackReference: "ASA_PS_SEED_0019",
        paystackChannel: "ussd",
        createdAt: daysAgo(5),
        items: [
          { slug: "irin-ajo", size: "L", quantity: 1 },
          { slug: "adun", size: "L", quantity: 1 },
        ],
      },
      {
        orderNumber: "ASA-2601-0020",
        channel: OrderChannel.WHATSAPP_CONCIERGE,
        status: OrderStatus.IN_ATELIER_TAILORING,
        customerName: "Folake Coker",
        customerEmail: "folake.coker@example.com",
        customerPhone: "+234 809 301 5521",
        shippingZone: "lagos",
        shippingAddress: "31 Glover Road, Ikoyi",
        city: "Lagos",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 540000,
        shippingFeeNgn: 0,
        discountNgn: 54000,
        totalNgn: 486000,
        displayTotal: "₦486,000",
        whatsappPayload:
          "ÀSÀ Private Concierge Order ASA-2601-0020 — Lagos Atelier Full Silhouette (10% Savings) • Ikoyi Same-Day • Total ₦486,000",
        createdAt: daysAgo(4),
        items: [
          { slug: "oba", size: "M", quantity: 1 },
          { slug: "irin-ajo", size: "M", quantity: 1 },
          { slug: "adun", size: "S", quantity: 1 },
        ],
      },
      {
        orderNumber: "ASA-2601-0021",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.PAID,
        customerName: "Ifeoma Eze",
        customerEmail: "ifeoma.eze@example.com",
        customerPhone: "+1 (713) 555-0182",
        shippingZone: "us_ca",
        shippingAddress: "2727 Kirby Drive, River Oaks",
        city: "Houston, TX",
        country: "United States",
        currency: "USD",
        subtotalNgn: 465000,
        shippingFeeNgn: 78000,
        discountNgn: 0,
        totalNgn: 543000,
        displayTotal: "$348",
        paystackReference: "ASA_PS_SEED_0021",
        paystackChannel: "card",
        createdAt: daysAgo(3),
        items: [
          { slug: "iyalode", size: "M", quantity: 1 },
          { slug: "orunmila", size: "M", quantity: 1 },
        ],
      },
      {
        orderNumber: "ASA-2601-0022",
        channel: OrderChannel.WHATSAPP_CONCIERGE,
        status: OrderStatus.WHATSAPP_INITIATED,
        customerName: "Sadiq Ibrahim",
        customerEmail: "sadiq.ibrahim@example.com",
        customerPhone: "+234 803 992 1140",
        shippingZone: "nigeria",
        shippingAddress: "12 Tombia Extension, GRA Phase 2",
        city: "Port Harcourt",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 220000,
        shippingFeeNgn: 14500,
        discountNgn: 0,
        totalNgn: 234500,
        displayTotal: "₦234,500",
        whatsappPayload:
          "ÀSÀ Private Concierge Order ASA-2601-0022 — Ọ̀rúnmìlà Belted Kimono Coat (XL) • Port Harcourt Express • Total ₦234,500",
        createdAt: daysAgo(2),
        items: [{ slug: "orunmila", size: "XL", quantity: 1 }],
      },
      {
        orderNumber: "ASA-2601-0023",
        channel: OrderChannel.PAYSTACK,
        status: OrderStatus.PAID,
        customerName: "Adebisi Williams",
        customerEmail: "bisi.williams@example.co.uk",
        customerPhone: "+44 7700 900208",
        shippingZone: "uk_eu",
        shippingAddress: "15 King Street West",
        city: "Manchester",
        country: "United Kingdom",
        currency: "GBP",
        subtotalNgn: 285000,
        shippingFeeNgn: 68000,
        discountNgn: 0,
        totalNgn: 353000,
        displayTotal: "£180",
        paystackReference: "ASA_PS_SEED_0023",
        paystackChannel: "card",
        createdAt: daysAgo(1),
        items: [{ slug: "aso-ola", size: "S", quantity: 1 }],
      },
      {
        orderNumber: "ASA-2601-0024",
        channel: OrderChannel.WHATSAPP_CONCIERGE,
        status: OrderStatus.WHATSAPP_INITIATED,
        customerName: "Yewande Olatunji",
        customerEmail: "yewande.o@example.com",
        customerPhone: "+234 809 445 7712",
        shippingZone: "lagos",
        shippingAddress: "5 Musa Yar'Adua Street, Victoria Island",
        city: "Lagos",
        country: "Nigeria",
        currency: "NGN",
        subtotalNgn: 260000,
        shippingFeeNgn: 0,
        discountNgn: 0,
        totalNgn: 260000,
        displayTotal: "₦260,000",
        whatsappPayload:
          "ÀSÀ Private Concierge Order ASA-2601-0024 — Ẹwà Pleated Bronze Column Dress (Bespoke) • Victoria Island • Total ₦260,000",
        createdAt: new Date(now - 6 * 60 * 60 * 1000),
        items: [
          {
            slug: "ewa",
            size: "BESPOKE",
            quantity: 1,
            isBespoke: true,
            bespokeMeasurements: {
              unit: "in",
              height: "5'10\"",
              bustChest: "35",
              waist: "27",
              hip: "39",
              hollowToHem: "60",
              fitNotes: "Full floor skim with 3-inch heels.",
            },
          },
        ],
      },
    ];

    for (const o of seededOrders) {
      await prisma.order.create({
        data: {
          orderNumber: o.orderNumber,
          channel: o.channel,
          status: o.status,
          customerName: o.customerName,
          customerEmail: o.customerEmail,
          customerPhone: o.customerPhone,
          shippingZone: o.shippingZone,
          shippingAddress: o.shippingAddress,
          city: o.city,
          country: o.country,
          currency: o.currency,
          subtotalNgn: o.subtotalNgn,
          shippingFeeNgn: o.shippingFeeNgn,
          discountNgn: o.discountNgn,
          totalNgn: o.totalNgn,
          displayTotal: o.displayTotal,
          paystackReference: o.paystackReference,
          paystackChannel: o.paystackChannel,
          whatsappPayload: o.whatsappPayload,
          createdAt: o.createdAt,
          items: {
            create: o.items.map((it) => {
              const p = productBySlug[it.slug];
              return {
                productId: p.id,
                productName: p.name,
                size: it.size,
                quantity: it.quantity,
                unitPriceNgn: p.priceNgn,
                isBespoke: Boolean(it.isBespoke),
                bespokeMeasurements: it.bespokeMeasurements ?? undefined,
              };
            }),
          },
        },
      });
    }
  }

  // 6. Seed 9 Realistic Drop Waitlist Entries (if none exist)
  const existingWaitlistCount = await prisma.waitlistEntry.count();
  if (existingWaitlistCount === 0) {
    await prisma.waitlistEntry.createMany({
      data: [
        {
          productId: productBySlug["osupa"].id,
          name: "Temilade Alabi",
          email: "temilade.alabi@example.com",
          phone: "+234 809 110 8821",
          preferredSize: "M",
          notifySms: true,
        },
        {
          productId: productBySlug["osupa"].id,
          name: "Chioma Okafor",
          email: "chioma.okafor@example.co.uk",
          phone: "+44 7700 900319",
          preferredSize: "S",
          notifySms: true,
        },
        {
          productId: productBySlug["osupa"].id,
          name: "Aisha Mohammed",
          email: "aisha.m@example.com",
          phone: "+234 803 442 6610",
          preferredSize: "BESPOKE",
          notifySms: true,
        },
        {
          productId: productBySlug["osupa"].id,
          name: "Simone Adebayo",
          email: "simone.adebayo@example.com",
          phone: "+1 (646) 555-0133",
          preferredSize: "M",
          notifySms: true,
        },
        {
          productId: productBySlug["osupa"].id,
          name: "Ngozi Udeh",
          email: "ngozi.udeh@example.com",
          phone: "+234 812 778 9023",
          preferredSize: "L",
          notifySms: false,
        },
        {
          productId: productBySlug["ewa"].id,
          name: "Moyo Bakare",
          email: "moyo.bakare@example.com",
          phone: "+234 809 652 1034",
          preferredSize: "S",
          notifySms: true,
        },
        {
          productId: productBySlug["ewa"].id,
          name: "Ebele Anozie",
          email: "ebele.anozie@example.co.uk",
          phone: "+44 7700 900514",
          preferredSize: "BESPOKE",
          notifySms: true,
        },
        {
          productId: productBySlug["aso-ola"].id,
          name: "Funmilayo Cole",
          email: "funmi.cole@example.com",
          phone: "+1 (310) 555-0174",
          preferredSize: "M",
          notifySms: true,
        },
        {
          productId: productBySlug["iyalode"].id,
          name: "Hauwa Bello",
          email: "hauwa.bello@example.com",
          phone: "+234 805 339 7781",
          preferredSize: "L",
          notifySms: true,
        },
      ],
    });
  }

  console.log("Seed complete: 1 collection, 8 pieces, 2 lookbook spreads, 14 orders, 9 waitlist entries, 1 owner account.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
