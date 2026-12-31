import { NextRequest, NextResponse } from "next/server";
import { verifyPaystackWebhookSignature } from "@/server/services/paystack.service";
import { finalizePaystackOrder } from "@/server/services/order.service";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    if (!verifyPaystackWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid Paystack signature." }, { status: 401 });
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: { reference?: string };
    };

    if (event.event === "charge.success" && event.data?.reference) {
      await finalizePaystackOrder({ reference: event.data.reference });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("POST /api/webhooks/paystack error:", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
