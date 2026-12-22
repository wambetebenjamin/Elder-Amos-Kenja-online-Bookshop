import { NextResponse } from "next/server";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { sanitizeText } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface InquiryBody {
  name?: string;
  phone?: string;
  type?: string;
  message?: string;
  recaptchaToken?: string;
  recaptchaV2Token?: string;
}

const INQUIRY_TYPES = new Set(["single", "bulk", "speaking", "general"]);

export async function POST(request: Request) {
  let body: InquiryBody;
  try {
    body = (await request.json()) as InquiryBody;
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

  const name = sanitizeText(body.name ?? "", 120);
  const phone = sanitizeText(body.phone ?? "", 40);
  const message = sanitizeText(body.message ?? "", 4000);
  const type = INQUIRY_TYPES.has(body.type ?? "")
    ? (body.type as string)
    : "general";

  if (!name || !phone || !message) {
    return NextResponse.json(
      { ok: false, code: "MISSING_FIELDS" },
      { status: 400 },
    );
  }

  // TODO: deliver the inquiry to your inbox, email or CRM before launch.
  const reference = `INQ-${Date.now().toString(36).toUpperCase()}`;
  return NextResponse.json({ ok: true, reference, type });
}
