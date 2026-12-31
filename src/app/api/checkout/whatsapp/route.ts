import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { createWhatsAppConciergeOrder } from "@/server/services/order.service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await createWhatsAppConciergeOrder(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Please check your delivery details.", details: error.flatten() },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : "Unable to log WhatsApp concierge order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
