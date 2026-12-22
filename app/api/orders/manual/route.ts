import { NextResponse } from "next/server";
import { getBook } from "@/lib/books";
import { EBOOK_PRICE_KES } from "@/lib/site";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { logOrderToSheet } from "@/lib/sheetOrders";
import { isValidMpesaCode } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ManualBody {
  slug?: string;
  format?: string;
  code?: string;
  quantity?: number;
  delivery?: string;
  recaptchaToken?: string;
  recaptchaV2Token?: string;
}

const DELIVERY_OPTIONS = new Set(["nairobi", "upcountry", "pickup"]);
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export async function POST(request: Request) {
  let body: ManualBody;
  try {
    body = (await request.json()) as ManualBody;
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_JSON" }, { status: 400 });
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
    return NextResponse.json({ ok: false, code: "RECAPTCHA_FAILED" }, { status: 403 });
  }

  const code = (body.code ?? "").trim().toUpperCase();
  const quantity = Number(body.quantity ?? 1);
  if (!isValidMpesaCode(code)) {
    return NextResponse.json({ ok: false, code: "INVALID_CODE" }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return NextResponse.json({ ok: false, code: "INVALID_QUANTITY" }, { status: 400 });
  }

  const slugRaw = (body.slug ?? "hold-the-little-hands").trim().toLowerCase();
  const slug = SLUG_PATTERN.test(slugRaw) ? slugRaw : "hold-the-little-hands";
  const book = await getBook(slug);
  if (!book) {
    return NextResponse.json({ ok: false, code: "BOOK_NOT_FOUND" }, { status: 404 });
  }

  const format = body.format === "ebook" ? "ebook" : "paperback";
  const delivery = DELIVERY_OPTIONS.has(body.delivery ?? "")
    ? (body.delivery as string)
    : "pickup";
  const reference = `HLH-${code}`;
  const unitPrice = format === "ebook" ? EBOOK_PRICE_KES : book.priceKes;

  void logOrderToSheet({
    type: "manual-code",
    slug,
    title: book.title,
    quantity,
    delivery: format === "ebook" ? "ebook" : delivery,
    format,
    code,
    amount: unitPrice === null ? null : unitPrice * quantity,
    status: "received",
  });

  return NextResponse.json({
    ok: true,
    reference,
    slug,
    format,
    delivery: format === "ebook" ? "ebook" : delivery,
    ebookPendingConfirmation: format === "ebook",
  });
}
