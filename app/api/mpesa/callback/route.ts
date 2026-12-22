import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Daraja callback endpoint. Safaricom posts the payment result here.
 * Persist the confirmation in your database of choice before launch,
 * then match CheckoutRequestID against pending orders.
 */
export async function POST(request: Request) {
  try {
    const payload = await request.json().catch(() => ({}));
    // Intentionally minimal in this build: acknowledge receipt.
    void payload;
  } catch {
    // Always acknowledge so Safaricom does not retry aggressively.
  }
  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
