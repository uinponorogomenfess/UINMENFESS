export interface TurnstileVerificationResult {
  success: boolean;
  errorMessage?: string;
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  if (!secretKey) {
    if (process.env.NODE_ENV !== "production") {
      return { success: true };
    }
    return {
      success: false,
      errorMessage: "Konfigurasi CAPTCHA server belum lengkap.",
    };
  }

  if (!token || token.trim().length === 0) {
    return {
      success: false,
      errorMessage: "Mohon selesaikan verifikasi keamanan (CAPTCHA) terlebih dahulu.",
    };
  }

  try {
    const body = new URLSearchParams();
    body.append("secret", secretKey);
    body.append("response", token);
    if (remoteIp && remoteIp !== "unknown") {
      body.append("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      }
    );

    if (!res.ok) {
      return {
        success: false,
        errorMessage: "Gagal menghubungi layanan verifikasi CAPTCHA.",
      };
    }

    const data = (await res.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      return {
        success: false,
        errorMessage:
          "Verifikasi keamanan (CAPTCHA) gagal atau kedaluwarsa. Silakan muat ulang dan coba lagi.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("[Turnstile] Verification error:", error);
    return {
      success: false,
      errorMessage: "Terjadi kendala saat memverifikasi CAPTCHA.",
    };
  }
}
