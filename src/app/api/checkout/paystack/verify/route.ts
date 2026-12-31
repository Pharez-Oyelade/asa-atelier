import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { finalizePaystackOrder } from "@/server/services/order.service";

const verifySchema = z.object({
  reference: z.string().min(3),
  simulatorToken: z.string().optional(),
  simulatorChannel: z.enum(["card", "bank_transfer", "ussd", "simulated_test"]).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = verifySchema.parse(body);
    const result = await finalizePaystackOrder(parsed);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to verify payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const reference = request.nextUrl.searchParams.get("reference");
    if (!reference) {
      return NextResponse.json({ error: "Missing transaction reference." }, { status: 400 });
    }
    const result = await finalizePaystackOrder({ reference });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to verify payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
