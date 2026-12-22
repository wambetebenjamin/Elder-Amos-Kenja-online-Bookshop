import { NextResponse } from "next/server";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { isValidMpesaCode } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ManualBody {
  code?: string;
  quantity?: number;
  delivery?: string;
  recaptchaToken?: string;
  recaptchaV2Token?: string;
}

const DELIVERY_OPTIONS = new Set(["nairobi", "upcountry", "pickup"]);

export async function POST(request: Request) {
  let body: ManualBody;
  try {
    body = (await request.json()) as ManualBody;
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

  const code = (body.code ?? "").trim().toUpperCase();
  const quantity = Number(body.quantity ?? 1);
  if (!isValidMpesaCode(code)) {
    return NextResponse.json(
      { ok: false, code: "INVALID_CODE" },
      { status: 400 },
    );
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return NextResponse.json(
      { ok: false, code: "INVALID_QUANTITY" },
      { status: 400 },
    );
  }
  const delivery = DELIVERY_OPTIONS.has(body.delivery ?? "")
    ? (body.delivery as string)
    : "pickup";

  // TODO: persist the manual confirmation (code, quantity, delivery)
  // in your database or order inbox before launch.
  const reference = `HLH-${code}`;
  return NextResponse.json({ ok: true, reference, delivery });
}
