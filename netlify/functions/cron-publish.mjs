/**
 * Netlify Scheduled Function — memicu auto-publish Instagram setiap 5 menit.
 * Memanggil GET /api/cron/publish dengan header Authorization: Bearer CRON_SECRET.
 */
export default async () => {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.URL ||
    "https://uinpomenfess.netlify.app"
  ).replace(/\/+$/, "");

  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    console.error("[Netlify Cron] CRON_SECRET belum dikonfigurasi.");
    return new Response("Missing CRON_SECRET", { status: 500 });
  }

  try {
    const res = await fetch(`${baseUrl}/api/cron/publish`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${cronSecret}`,
      },
    });

    const text = await res.text();
    console.log(`[Netlify Cron] /api/cron/publish HTTP ${res.status}:`, text);
    return new Response(text, { status: res.status });
  } catch (err) {
    console.error("[Netlify Cron] Error calling /api/cron/publish:", err);
    return new Response("Cron call failed", { status: 500 });
  }
};

export const config = {
  schedule: "*/5 * * * *",
};
