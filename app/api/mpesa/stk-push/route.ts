import { NextResponse } from "next/server";
import { BOOK_PRICE_KES } from "@/lib/site";
import { getMpesaConfig, stkPush } from "@/lib/mpesa";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { normalizeKePhone } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface StkPushBody {
  phone?: string;
  quantity?: number;
  delivery?: string;
  recaptchaToken?: string;
  recaptchaV2Token?: string;
}

export async function POST(request: Request) {
  let body: StkPushBody;
  try {
    body = (await request.json()) as StkPushBody;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const verdict = await verifyRecaptcha({
    v3Token: body.recaptchaToken,
    v2Token: body.recaptchaV2Token,
  });
  if (verdict.status === "needs_v2") {
    return NextResponse.json(
      { ok: false, code: "RECAPTCHA_V2_REQUIRED", needsV2: true },
      { status: 422 },
    );
  }
  if (verdict.status === "fail") {
    return NextResponse.json(
      { ok: false, code: "RECAPTCHA_FAILED" },
      { status: 403 },
    );
  }

  const phone = body.phone ? normalizeKePhone(body.phone) : null;
  const quantity = Number(body.quantity ?? 1);
  if (!phone) {
    return NextResponse.json(
      { ok: false, code: "INVALID_PHONE" },
      { status: 400 },
    );
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return NextResponse.json(
      { ok: false, code: "INVALID_QUANTITY" },
      { status: 400 },
    );
  }

  if (BOOK_PRICE_KES === null) {
    return NextResponse.json(
      { ok: false, code: "PRICE_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  if (!getMpesaConfig()) {
    return NextResponse.json(
      { ok: false, code: "MPESA_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  try {
    const result = await stkPush({
      phone,
      amount: BOOK_PRICE_KES * quantity,
      accountReference: "HLH-BOOK",
      description: "Hold the Little Hands book",
    });
    return NextResponse.json({
      ok: true,
      checkoutRequestId: result.checkoutRequestId,
    });
  } catch {
    return NextResponse.json(
      { ok: false, code: "STK_PUSH_FAILED" },
      { status: 502 },
    );
  }
}
