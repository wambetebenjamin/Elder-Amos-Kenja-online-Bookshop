import { NextResponse } from "next/server";
import { getBook } from "@/lib/books";
import { createEbookToken, TOKEN_TTL_MINUTES } from "@/lib/ebook";
import { getMpesaConfig, stkPushQuery } from "@/lib/mpesa";
import { findConfirmedOrder } from "@/lib/sheetOrders";
import { isValidMpesaCode } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface TokenBody {
  checkoutRequestId?: string;
  confirmationCode?: string;
}

function pending(code: string, status = 202) {
  return NextResponse.json(
    { ok: false, pending: true, code, message: "Payment confirmation pending" },
    { status },
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book || !book.ebookAvailable || book.status === "coming-soon") {
    return NextResponse.json({ ok: false, code: "BOOK_NOT_FOUND" }, { status: 404 });
  }

  let body: TokenBody;
  try {
    body = (await request.json()) as TokenBody;
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_JSON" }, { status: 400 });
  }

  const checkoutRequestId = (body.checkoutRequestId ?? "").trim();
  const confirmationCode = (body.confirmationCode ?? "").trim().toUpperCase();

  let reference: string | null = null;

  if (checkoutRequestId) {
    if (!getMpesaConfig()) {
      return pending("MPESA_NOT_CONFIGURED");
    }
    try {
      const result = await stkPushQuery(checkoutRequestId);
      if (result.resultCode === "0") {
        reference = checkoutRequestId;
      } else if (
        result.resultCode === "1032" ||
        result.resultCode === "1001" ||
        result.resultCode === ""
      ) {
        return pending("PAYMENT_PROCESSING");
      } else {
        return NextResponse.json(
          { ok: false, code: "PAYMENT_NOT_CONFIRMED" },
          { status: 422 },
        );
      }
    } catch {
      return pending("PAYMENT_CHECK_FAILED");
    }
  } else if (confirmationCode) {
    if (!isValidMpesaCode(confirmationCode)) {
      return NextResponse.json({ ok: false, code: "INVALID_CODE" }, { status: 400 });
    }
    const confirmed = await findConfirmedOrder(confirmationCode, slug);
    if (!confirmed) {
      return pending("PAYMENT_CONFIRMATION_PENDING");
    }
    reference = confirmationCode;
  } else {
    return NextResponse.json(
      { ok: false, code: "PAYMENT_REFERENCE_REQUIRED" },
      { status: 400 },
    );
  }

  const token = createEbookToken(slug, reference);
  if (!token) {
    return NextResponse.json(
      { ok: false, code: "DOWNLOAD_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  return NextResponse.json({
    ok: true,
    downloadUrl: `/api/books/${slug}/ebook-file?token=${encodeURIComponent(token)}`,
    expiresInMinutes: TOKEN_TTL_MINUTES,
  });
}
