import { NextResponse } from "next/server";
import { BOOK_PRICE_KES, EBOOK_PRICE_KES } from "@/lib/site";
import { getBook } from "@/lib/books";
import { getMpesaConfig, stkPush } from "@/lib/mpesa";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { logOrderToSheet } from "@/lib/sheetOrders";
import { normalizeKePhone } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface StkPushBody {
  slug?: string;
  format?: string;
  phone?: string;
  quantity?: number;
  delivery?: string;
  recaptchaToken?: string;
  recaptchaV2Token?: string;
}

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export async function POST(request: Request) {
  let body: StkPushBody;
  try {
    body = (await request.json()) as StkPushBody;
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

  const phone = body.phone ? normalizeKePhone(body.phone) : null;
  const quantity = Number(body.quantity ?? 1);
  if (!phone) {
    return NextResponse.json({ ok: false, code: "INVALID_PHONE" }, { status: 400 });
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
  if (book.status === "coming-soon") {
    return NextResponse.json({ ok: false, code: "BOOK_NOT_AVAILABLE" }, { status: 422 });
  }

  const format = body.format === "ebook" ? "ebook" : "paperback";
  if (format === "ebook" && !book.ebookAvailable) {
    return NextResponse.json({ ok: false, code: "FORMAT_NOT_AVAILABLE" }, { status: 422 });
  }

  const price =
    format === "ebook" ? EBOOK_PRICE_KES : (book.priceKes ?? BOOK_PRICE_KES);
  if (price === null) {
    return NextResponse.json({ ok: false, code: "PRICE_NOT_CONFIGURED" }, { status: 503 });
  }

  if (!getMpesaConfig()) {
    return NextResponse.json({ ok: false, code: "MPESA_NOT_CONFIGURED" }, { status: 503 });
  }

  try {
    const result = await stkPush({
      phone,
      amount: price * quantity,
      accountReference: slug.slice(0, 12),
      description: `${book.title} ${format}`.slice(0, 13),
    });
    void logOrderToSheet({
      type: "stk-initiated",
      slug,
      title: book.title,
      quantity,
      delivery: format === "ebook" ? "ebook" : body.delivery ?? "pickup",
      format,
      phone,
      checkoutRequestId: result.checkoutRequestId,
      amount: price * quantity,
      status: "initiated",
    });
    return NextResponse.json({
      ok: true,
      checkoutRequestId: result.checkoutRequestId,
      slug,
      format,
    });
  } catch {
    return NextResponse.json({ ok: false, code: "STK_PUSH_FAILED" }, { status: 502 });
  }
}
