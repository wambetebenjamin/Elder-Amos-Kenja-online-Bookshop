import { NextResponse } from "next/server";
import {
  ebookContentType,
  ebookFilename,
  getEbookSource,
  readEbookFile,
  verifyEbookToken,
} from "@/lib/ebook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!verifyEbookToken(token, slug)) {
    return NextResponse.json(
      { ok: false, code: "INVALID_OR_EXPIRED_TOKEN" },
      { status: 401 },
    );
  }

  const source = getEbookSource(slug);
  if (!source) {
    return NextResponse.json(
      { ok: false, code: "FILE_NOT_CONFIGURED" },
      { status: 404 },
    );
  }

  const filename = ebookFilename(slug, source);
  const headers = {
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Cache-Control": "private, no-store",
  };

  try {
    if (source.type === "url") {
      const upstream = await fetch(source.url, { cache: "no-store" });
      if (!upstream.ok || !upstream.body) {
        return NextResponse.json(
          { ok: false, code: "FILE_UNAVAILABLE" },
          { status: 502 },
        );
      }
      return new Response(upstream.body, {
        status: 200,
        headers: {
          ...headers,
          "Content-Type":
            upstream.headers.get("content-type") ?? ebookContentType(filename),
        },
      });
    }

    const buffer = await readEbookFile(source.filePath);
    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: { ...headers, "Content-Type": ebookContentType(filename) },
    });
  } catch {
    return NextResponse.json(
      { ok: false, code: "FILE_UNAVAILABLE" },
      { status: 502 },
    );
  }
}
