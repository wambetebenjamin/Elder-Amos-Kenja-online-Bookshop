import { NextResponse } from "next/server";
import { logOrderToSheet } from "@/lib/sheetOrders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface DarajaCallback {
  Body?: {
    stkCallback?: {
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
      CallbackMetadata?: {
        Item?: { Name?: string; Value?: string | number }[];
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json().catch(() => ({}))) as DarajaCallback;
    const callback = payload.Body?.stkCallback;
    if (callback) {
      const items = callback.CallbackMetadata?.Item ?? [];
      const findItem = (name: string) =>
        items.find((item) => item.Name === name)?.Value;
      const receipt = findItem("MpesaReceiptNumber");
      const amountRaw = findItem("Amount");
      const phoneRaw = findItem("PhoneNumber");
      const paid = callback.ResultCode === 0;
      void logOrderToSheet({
        type: "stk-callback",
        checkoutRequestId: callback.CheckoutRequestID,
        receipt: receipt ? String(receipt) : undefined,
        phone: phoneRaw ? String(phoneRaw) : undefined,
        amount: amountRaw ? Number(amountRaw) : null,
        status: paid ? "paid" : "failed",
      });
    }
  } catch {
    // Always acknowledge so Safaricom does not retry aggressively.
  }
  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
