import { parseCsvRows } from "./csv";

export interface OrderLogEntry {
  type: string;
  slug?: string;
  title?: string;
  quantity?: number;
  delivery?: string;
  format?: string;
  phone?: string;
  code?: string;
  checkoutRequestId?: string;
  receipt?: string;
  amount?: number | null;
  status: string;
}

export async function logOrderToSheet(entry: OrderLogEntry): Promise<boolean> {
  const url = process.env.SHEET_ORDERS_WEBHOOK_URL ?? "";
  const secret = process.env.SHEET_ORDERS_SECRET ?? "";
  if (!url.trim() || !secret.trim()) return false;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        ...entry,
        createdAt: new Date().toISOString(),
      }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

function isConfirmedStatus(value: string): boolean {
  const v = value.trim().toLowerCase();
  return (
    v.includes("confirm") ||
    v.includes("paid") ||
    v.includes("complete") ||
    v === "yes" ||
    v === "true"
  );
}

function rowsFromValues(values: string[][]): Record<string, string>[] {
  if (values.length === 0) return [];
  const headers = values[0].map((h) =>
    h.trim().toLowerCase().replace(/[^a-z0-9]/g, ""),
  );
  return values.slice(1).map((row) => {
    const out: Record<string, string> = {};
    headers.forEach((header, index) => {
      if (header) out[header] = (row[index] ?? "").trim();
    });
    return out;
  });
}

async function fetchOrderRows(): Promise<Record<string, string>[]> {
  const apiKey = process.env.GOOGLE_SHEETS_API_KEY ?? "";
  const spreadsheetId = process.env.ORDERS_SPREADSHEET_ID ?? "";
  if (apiKey.trim() && spreadsheetId.trim()) {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId.trim(),
    )}/values/Orders!A1:Z2000?key=${encodeURIComponent(apiKey.trim())}`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = (await res.json()) as { values?: string[][] };
    return rowsFromValues(data.values ?? []);
  }

  const sheetUrl = process.env.ORDERS_SHEET_CSV_URL ?? "";
  if (!sheetUrl.trim()) return [];
  const res = await fetch(sheetUrl, {
    headers: { Accept: "text/csv, text/plain" },
    next: { revalidate: 60 },
  });
  if (!res.ok) return [];
  return parseCsvRows(await res.text());
}

export async function findConfirmedOrder(
  code: string,
  slug: string,
): Promise<boolean> {
  try {
    const rows = await fetchOrderRows();
    const wanted = code.trim().toUpperCase();
    return rows.some((row) => {
      const rowCode = (row.code ?? row.confirmationcode ?? "").trim().toUpperCase();
      if (rowCode !== wanted) return false;
      const rowSlug = (row.slug ?? "").trim().toLowerCase();
      if (rowSlug && slug && rowSlug !== slug) return false;
      const status = row.status ?? row.confirmed ?? "";
      return isConfirmedStatus(status);
    });
  } catch {
    return false;
  }
}
