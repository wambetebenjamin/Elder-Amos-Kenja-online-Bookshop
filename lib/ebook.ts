import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

const TOKEN_TTL_MINUTES = 60;

function getSecret(): string {
  return (
    process.env.EBOOK_DOWNLOAD_SECRET ??
    process.env.NEXTAUTH_SECRET ??
    process.env.AUTH_SECRET ??
    ""
  );
}

function envKey(prefix: string, slug: string): string {
  return `${prefix}_${slug.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;
}

export type EbookSource =
  | { type: "url"; url: string }
  | { type: "file"; filePath: string };

export function getEbookSource(slug: string): EbookSource | null {
  const specificUrl = process.env[envKey("EBOOK_URL", slug)] ?? "";
  if (specificUrl.trim()) return { type: "url", url: specificUrl.trim() };

  const specificFile = process.env[envKey("EBOOK_FILE", slug)] ?? "";
  if (specificFile.trim()) return { type: "file", filePath: specificFile.trim() };

  if (slug === "hold-the-little-hands") {
    const fallbackUrl = process.env.EBOOK_URL ?? "";
    if (fallbackUrl.trim()) return { type: "url", url: fallbackUrl.trim() };
    const fallbackFile = process.env.EBOOK_FILE_PATH ?? "";
    if (fallbackFile.trim()) return { type: "file", filePath: fallbackFile.trim() };
  }
  return null;
}

export function createEbookToken(slug: string, reference: string): string | null {
  const secret = getSecret();
  if (!secret) return null;
  const expires = Date.now() + TOKEN_TTL_MINUTES * 60 * 1000;
  const nonce = randomBytes(6).toString("hex");
  const payload = `${slug}.${expires}.${nonce}.${reference}`;
  const signature = createHmac("sha256", secret).update(payload).digest("hex");
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return `${encoded}.${signature}`;
}

export function verifyEbookToken(token: string, slug: string): boolean {
  const secret = getSecret();
  if (!secret || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  let payload: string;
  try {
    payload = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return false;
  }
  const fields = payload.split(".");
  if (fields.length < 4) return false;
  const [tokenSlug, expiresRaw] = fields;
  if (tokenSlug !== slug) return false;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || Date.now() > expires) return false;

  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const given = Buffer.from(signature, "utf8");
  const wanted = Buffer.from(expected, "utf8");
  if (given.length !== wanted.length) return false;
  return timingSafeEqual(given, wanted);
}

export function ebookFilename(slug: string, source: EbookSource): string {
  let ext = "pdf";
  const candidate = source.type === "url" ? source.url : source.filePath;
  const match = candidate.match(/\.(pdf|epub|mobi|txt)(?:[?#]|$)/i);
  if (match) ext = match[1].toLowerCase();
  return `${slug}.${ext}`;
}

export function ebookContentType(filename: string): string {
  if (filename.endsWith(".epub")) return "application/epub+zip";
  if (filename.endsWith(".mobi")) return "application/x-mobipocket-ebook";
  if (filename.endsWith(".txt")) return "text/plain; charset=utf-8";
  return "application/pdf";
}

export async function readEbookFile(filePath: string): Promise<Buffer> {
  const resolved = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);
  return readFile(resolved);
}

export { TOKEN_TTL_MINUTES };
