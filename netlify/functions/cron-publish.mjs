/**
 * Netlify Scheduled Function: cron-publish
 * Berjalan otomatis setiap 5 menit (schedule: "star/5 * * * *")
 * Memanggil endpoint internal GET /api/cron/publish untuk mempublikasikan fess QUEUED ke Instagram
 */
export default async () => {
  const baseUrl =
    process.env.URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://uinpomenfess.netlify.app";
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.warn(
      "[cron-publish] CRON_SECRET belum disetel di environment variables. Menunda eksekusi otomatis."
    );
    return;
  }

  const targetUrl = `${baseUrl.replace(/\/+$/, "")}/api/cron/publish`;
  console.log(`[cron-publish] Memanggil auto-publish worker di: ${targetUrl}`);

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${cronSecret}`,
      },
    });

    const text = await res.text();
    console.log(`[cron-publish] Status response: ${res.status}`, text);
  } catch (error) {
    console.error("[cron-publish] Gagal memanggil endpoint cron/publish:", error);
  }
};

export const config = {
  schedule: "*/5 * * * *",
};
