import { parseCsvRows } from "./csv";
import { AUTHOR_NAME, BOOK_ISBN, BOOK_PRICE_KES } from "./site";

export interface Book {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  priceKes: number | null;
  isbn: string;
  coverUrl: string | null;
  status: "available" | "coming-soon";
  featured: boolean;
  ebookAvailable: boolean;
  formats: string;
  authorName: string;
}

export const FEATURED_BOOK_SLUG = "hold-the-little-hands";

export const SEED_BOOKS: Book[] = [
  {
    slug: FEATURED_BOOK_SLUG,
    title: "Hold the Little Hands",
    subtitle: "Raising children through the wilderness, one hand in God's.",
    description:
      "Hold the Little Hands walks with Hagar and Ishmael through the wilderness and draws out timeless lessons on desperation, faith and divine intervention. It speaks honestly to parents who feel stretched thin and unsure of the next step. This is not a book of perfect formulas. It is an invitation to seek the Giver first, to rest in God's hand, and then to lead our children with calm, steady love.",
    priceKes: BOOK_PRICE_KES,
    isbn: BOOK_ISBN,
    coverUrl: null,
    status: "available",
    featured: true,
    ebookAvailable: true,
    formats: "Paperback and ebook",
    authorName: AUTHOR_NAME,
  },
];

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function parsePrice(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number.parseInt(value.replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseBool(value: string | undefined): boolean {
  if (!value) return false;
  const v = value.trim().toLowerCase();
  return v === "yes" || v === "true" || v === "1" || v === "available";
}

function normalizeCoverUrl(value: string | undefined): string | null {
  if (!value || !value.trim()) return null;
  const url = value.trim();
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  }
  const driveIdMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
  if (driveIdMatch) {
    return `https://drive.google.com/thumbnail?id=${driveIdMatch[1]}&sz=w1000`;
  }
  return url;
}

export function parseBooksCsv(text: string): Book[] {
  const rows = parseCsvRows(text);
  const books: Book[] = [];

  for (const row of rows) {
    const slug = (row.slug ?? "").trim().toLowerCase();
    const title = (row.title ?? "").trim();
    if (!SLUG_PATTERN.test(slug) || !title) continue;

    const statusRaw = (row.status ?? "").trim().toLowerCase();
    if (statusRaw === "hidden" || statusRaw === "draft") continue;

    books.push({
      slug,
      title,
      subtitle: (row.subtitle ?? "").trim(),
      description: (row.description ?? "").trim(),
      priceKes: parsePrice(row.price ?? row.pricekes),
      isbn: (row.isbn ?? "").trim() || "pending",
      coverUrl: normalizeCoverUrl(row.cover ?? row.coverurl),
      status: statusRaw.includes("coming") ? "coming-soon" : "available",
      featured: parseBool(row.featured),
      ebookAvailable: parseBool(row.ebook ?? row.ebookavailable),
      formats: (row.formats ?? "").trim(),
      authorName: (row.author ?? "").trim() || AUTHOR_NAME,
    });
  }

  return books.sort((a, b) => Number(b.featured) - Number(a.featured));
}

export async function getBooks(): Promise<Book[]> {
  const sheetUrl = process.env.BOOKS_SHEET_CSV_URL ?? "";
  if (sheetUrl.trim()) {
    try {
      const res = await fetch(sheetUrl, {
        headers: { Accept: "text/csv, text/plain" },
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const text = await res.text();
        const books = parseBooksCsv(text);
        if (books.length > 0) return books;
      }
    } catch {
      // Fall through to the built in seed book below.
    }
  }
  return SEED_BOOKS;
}

export async function getBook(slug: string): Promise<Book | null> {
  const books = await getBooks();
  return books.find((book) => book.slug === slug) ?? null;
}

export async function getFeaturedBook(): Promise<Book> {
  const books = await getBooks();
  return (
    books.find((book) => book.featured) ??
    books.find((book) => book.slug === FEATURED_BOOK_SLUG) ??
    books[0] ??
    SEED_BOOKS[0]
  );
}
