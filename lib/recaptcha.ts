interface RecaptchaResponse {
  success: boolean;
  score?: number;
  action?: string;
}

async function verifyToken(
  token: string,
  secret: string,
): Promise<RecaptchaResponse> {
  const body = new URLSearchParams({ secret, response: token });
  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!res.ok) {
    return { success: false };
  }
  return (await res.json()) as RecaptchaResponse;
}

export type RecaptchaVerdict =
  | { status: "pass" }
  | { status: "needs_v2" }
  | { status: "fail" };

export async function verifyRecaptcha(input: {
  v3Token?: string;
  v2Token?: string;
}): Promise<RecaptchaVerdict> {
  const v3Secret = process.env.RECAPTCHA_SECRET_KEY ?? "";
  const v2Secret = process.env.RECAPTCHA_V2_SECRET_KEY ?? "";

  if (!v3Secret && !v2Secret) {
    return { status: "pass" };
  }

  if (input.v2Token && v2Secret) {
    const result = await verifyToken(input.v2Token, v2Secret);
    return result.success ? { status: "pass" } : { status: "fail" };
  }

  if (input.v3Token && v3Secret) {
    const result = await verifyToken(input.v3Token, v3Secret);
    if (!result.success) return { status: "fail" };
    if (typeof result.score === "number" && result.score < 0.5) {
      return { status: "needs_v2" };
    }
    return { status: "pass" };
  }

  if (v2Secret) return { status: "needs_v2" };
  if (v3Secret) return { status: "needs_v2" };
  return { status: "pass" };
}
