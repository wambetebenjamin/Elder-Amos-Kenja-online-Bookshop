const DARAJA_BASE =
  process.env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

export interface MpesaConfig {
  consumerKey: string;
  consumerSecret: string;
  passkey: string;
  shortcode: string;
  callbackUrl: string;
}

export function getMpesaConfig(): MpesaConfig | null {
  const consumerKey = process.env.MPESA_CONSUMER_KEY ?? "";
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET ?? "";
  const passkey = process.env.MPESA_PASSKEY ?? "";
  const shortcode = process.env.MPESA_SHORTCODE ?? "";
  const callbackUrl = process.env.MPESA_CALLBACK_URL ?? "";

  if (!consumerKey || !consumerSecret || !passkey || !shortcode || !callbackUrl) {
    return null;
  }
  return { consumerKey, consumerSecret, passkey, shortcode, callbackUrl };
}

function eatTimestamp(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}${get("month")}${get("day")}${get("hour")}${get("minute")}${get("second")}`;
}

async function getAccessToken(config: MpesaConfig): Promise<string> {
  const basic = Buffer.from(
    `${config.consumerKey}:${config.consumerSecret}`,
  ).toString("base64");
  const res = await fetch(
    `${DARAJA_BASE}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: { Authorization: `Basic ${basic}` },
      cache: "no-store",
    },
  );
  if (!res.ok) {
    throw new Error("Daraja token request failed");
  }
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("Daraja token missing");
  }
  return data.access_token;
}

export interface StkPushInput {
  phone: string;
  amount: number;
  accountReference: string;
  description: string;
}

export async function stkPush(input: StkPushInput): Promise<{
  checkoutRequestId: string;
  merchantRequestId: string;
}> {
  const config = getMpesaConfig();
  if (!config) {
    throw new Error("MPESA_NOT_CONFIGURED");
  }
  const token = await getAccessToken(config);
  const timestamp = eatTimestamp(new Date());
  const password = Buffer.from(
    `${config.shortcode}${config.passkey}${timestamp}`,
  ).toString("base64");

  const res = await fetch(
    `${DARAJA_BASE}/mpesa/stkpush/v1/processrequest`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: config.shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(input.amount),
        PartyA: input.phone,
        PartyB: config.shortcode,
        PhoneNumber: input.phone,
        CallBackURL: config.callbackUrl,
        AccountReference: input.accountReference.slice(0, 12),
        TransactionDesc: input.description.slice(0, 13),
      }),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error("Daraja STK Push request failed");
  }
  const data = (await res.json()) as {
    CheckoutRequestID?: string;
    MerchantRequestID?: string;
    ResponseCode?: string;
  };
  if (data.ResponseCode !== "0" || !data.CheckoutRequestID) {
    throw new Error("Daraja STK Push rejected");
  }
  return {
    checkoutRequestId: data.CheckoutRequestID,
    merchantRequestId: data.MerchantRequestID ?? "",
  };
}

export interface StkQueryResult {
  resultCode: string;
  resultDesc: string;
}

export async function stkPushQuery(
  checkoutRequestId: string,
): Promise<StkQueryResult> {
  const config = getMpesaConfig();
  if (!config) {
    throw new Error("MPESA_NOT_CONFIGURED");
  }
  const token = await getAccessToken(config);
  const timestamp = eatTimestamp(new Date());
  const password = Buffer.from(
    `${config.shortcode}${config.passkey}${timestamp}`,
  ).toString("base64");

  const res = await fetch(
    `${DARAJA_BASE}/mpesa/stkpushquery/v1/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: config.shortcode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      }),
      cache: "no-store",
    },
  );
  if (!res.ok) {
    throw new Error("Daraja query failed");
  }
  const data = (await res.json()) as {
    ResultCode?: string;
    ResponseCode?: string;
    ResultDesc?: string;
    ResponseDescription?: string;
  };
  return {
    resultCode: data.ResultCode ?? data.ResponseCode ?? "",
    resultDesc: data.ResultDesc ?? data.ResponseDescription ?? "",
  };
}
