import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { checkAndConsumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { moderateFessContent } from "@/lib/moderation";
import { generateUniqueTicketCode } from "@/lib/ticket";
import { getAutoThemeColors, getNextAutoTheme } from "@/lib/theme";
import { renderFessSlideToPng } from "@/lib/render-fess-image";
import { uploadRenderedFessImage } from "@/lib/storage";
import {
  MAX_CAPTION_CHARS,
  MAX_CAPTION_HASHTAGS,
  MAX_CAPTION_TAGS,
  MAX_CHARS_PER_SLIDE,
  MAX_CUSTOM_CATEGORY_CHARS,
  MAX_FROM_TO_CHARS,
  MAX_SLIDES,
  extractHashtags,
  extractMentions,
  parseStringArray,
  resolveAutoTheme,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const createFessSchema = z.object({
  slides: z
    .array(
      z
        .string()
        .transform((s) => s.trim())
        .refine((s) => s.length > 0, "Isi slide tidak boleh kosong.")
        .refine(
          (s) => s.length <= MAX_CHARS_PER_SLIDE,
          `Setiap slide maksimal ${MAX_CHARS_PER_SLIDE} karakter.`
        )
    )
    .min(1, "Minimal harus ada 1 slide pesan.")
    .max(MAX_SLIDES, `Maksimal ${MAX_SLIDES} slide per fess.`),
  category: z
    .string()
    .transform((s) => s.trim())
    .refine((s) => s.length > 0, "Kategori pesan tidak boleh kosong.")
    .refine(
      (s) => s.length <= MAX_CUSTOM_CATEGORY_CHARS,
      `Kategori maksimal ${MAX_CUSTOM_CATEGORY_CHARS} karakter.`
    )
    .default("Umum"),
  caption: z
    .string()
    .transform((s) => s.trim())
    .refine(
      (s) => s.length <= MAX_CAPTION_CHARS,
      `Deskripsi maksimal ${MAX_CAPTION_CHARS} karakter.`
    )
    .refine(
      (s) => extractHashtags(s).length <= MAX_CAPTION_HASHTAGS,
      `Maksimal ${MAX_CAPTION_HASHTAGS} hashtag (#) pada deskripsi.`
    )
    .refine(
      (s) => extractMentions(s).length <= MAX_CAPTION_TAGS,
      `Maksimal ${MAX_CAPTION_TAGS} tag (@) pada deskripsi.`
    )
    .optional()
    .nullable(),
  fromText: z
    .string()
    .trim()
    .max(MAX_FROM_TO_CHARS, `Kolom From maksimal ${MAX_FROM_TO_CHARS} karakter.`)
    .optional()
    .nullable(),
  toText: z
    .string()
    .trim()
    .max(MAX_FROM_TO_CHARS, `Kolom To maksimal ${MAX_FROM_TO_CHARS} karakter.`)
    .optional()
    .nullable(),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({
      message: "Kamu wajib menyetujui Syarat dan Ketentuan sebelum mengirim fess.",
    }),
  }),
  turnstileToken: z.string().default(""),
});

/**
 * GET /api/fess?page=1&limit=9
 * Mengambil daftar fess yang sudah PUBLISHED untuk ditampilkan di Papan Pengumuman Kita.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = Number.parseInt(searchParams.get("limit") || "9", 10);

    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 24) : 9;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.fess.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
        select: {
          id: true,
          category: true,
          slides: true,
          fromText: true,
          toText: true,
          customBgColor: true,
          imageUrls: true,
          status: true,
          igPermalink: true,
          publishedAt: true,
          createdAt: true,
        },
      }),
      prisma.fess.count({
        where: { status: "PUBLISHED" },
      }),
    ]);

    const formattedItems = items.map((item) => ({
      id: item.id,
      category: item.category,
      slides: parseStringArray(item.slides),
      fromText: item.fromText,
      toText: item.toText,
      theme: resolveAutoTheme(item.customBgColor),
      imageUrls: parseStringArray(item.imageUrls),
      status: item.status,
      igPermalink: item.igPermalink,
      publishedAt: item.publishedAt,
      createdAt: item.createdAt,
    }));

    return NextResponse.json({
      items: formattedItems,
      total,
      page,
      limit,
      hasMore: skip + items.length < total,
    });
  } catch (error) {
    console.error("[GET /api/fess] Error:", error);
    return NextResponse.json(
      {
        error: "Gagal memuat papan menfess. Pastikan database sudah terhubung.",
        items: [],
        total: 0,
        page: 1,
        limit: 9,
        hasMore: false,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/fess
 * Alur: Validasi -> Turnstile CAPTCHA -> Rate Limit -> Filter Otomatis
 *       -> Tentukan Tema Auto Selang-Seling (HITAM <-> PUTIH)
 *       -> Render Satori/@vercel/og 1080x1350 -> Upload Storage -> Simpan QUEUED
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody: unknown = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        { ok: false, error: "Format permintaan tidak valid." },
        { status: 400 }
      );
    }

    const parsed = createFessSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstError =
        parsed.error.errors[0]?.message || "Data fess tidak valid.";
      return NextResponse.json(
        { ok: false, error: firstError },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const clientIp = getClientIp(req);

    // 1. Validasi Cloudflare Turnstile CAPTCHA
    const captchaCheck = await verifyTurnstileToken(
      input.turnstileToken,
      clientIp
    );
    if (!captchaCheck.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            captchaCheck.errorMessage ||
            "Verifikasi keamanan CAPTCHA gagal. Silakan coba lagi.",
        },
        { status: 400 }
      );
    }

    // 2. Rate Limiting (maksimal per jam per hash IP anonim)
    const rateLimit = await checkAndConsumeRateLimit(clientIp);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Batas pengiriman tercapai. Kamu bisa mengirim lagi dalam ±${rateLimit.resetMinutes} menit.`,
        },
        { status: 429 }
      );
    }

    const fromText = input.fromText?.trim() || null;
    const toText = input.toText?.trim() || null;
    const finalCaption =
      input.caption && input.caption.trim().length > 0
        ? input.caption.trim()
        : input.slides.join("\n\n");

    // 3. Filter Otomatis (Lapis 1 Regex/Blacklist + Lapis 2 AI jika aktif)
    const moderation = await moderateFessContent({
      slides: input.slides,
      category: input.category,
      caption: finalCaption,
      fromText,
      toText,
    });

    if (!moderation.allowed) {
      const rejectionReason =
        moderation.reason ||
        "Pesanmu belum dapat tayang karena melanggar aturan komunitas uinpomenfess.";

      if (moderation.technicalError) {
        return NextResponse.json(
          { ok: false, error: rejectionReason },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          ok: false,
          status: "REJECTED",
          layer: moderation.layer,
          error: rejectionReason,
        },
        { status: 422 }
      );
    }

    // 4. Tentukan tema otomatis selang-seling (HITAM -> PUTIH -> HITAM -> ...)
    const assignedTheme = await getNextAutoTheme();
    const themeColors = getAutoThemeColors(assignedTheme);
    const nextTheme = assignedTheme === "HITAM" ? "PUTIH" : "HITAM";

    // ID internal unik untuk nama file & kolom DB (tidak pernah ditampilkan ke user/IG)
    const internalRef = await generateUniqueTicketCode();

    // 5. Render setiap slide ke PNG 1080x1350px (4:5) via Satori/@vercel/og lalu unggah ke Storage
    const imageUrls: string[] = [];
    for (let i = 0; i < input.slides.length; i++) {
      const pngBuffer = await renderFessSlideToPng({
        text: input.slides[i],
        slideIndex: i,
        totalSlides: input.slides.length,
        category: input.category,
        fromText,
        toText,
        theme: assignedTheme,
      });

      const uploaded = await uploadRenderedFessImage({
        buffer: pngBuffer,
        ticketCode: internalRef,
        slideIndex: i,
      });
      imageUrls.push(uploaded.url);
    }

    // 6. Simpan ke database dengan status QUEUED
    const createdFess = await prisma.fess.create({
      data: {
        ticketCode: internalRef,
        category: input.category,
        slides: input.slides,
        caption: finalCaption,
        fromText,
        toText,
        template: "CUSTOM",
        customBgColor: themeColors.bg,
        customTextColor: themeColors.text,
        imageUrls,
        status: "QUEUED",
      },
      select: {
        id: true,
        status: true,
        imageUrls: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        status: createdFess.status,
        theme: assignedTheme,
        nextTheme,
        imageUrls: parseStringArray(createdFess.imageUrls),
        createdAt: createdFess.createdAt,
        remainingQuota: rateLimit.remaining,
        message: `Fess berhasil lolos filter dengan tema ${
          assignedTheme === "HITAM" ? "Hitam" : "Putih"
        } dan langsung masuk antrean publish Instagram @uinpomenfess!`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/fess] Unexpected error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan internal saat memproses fess.";
    return NextResponse.json(
      {
        ok: false,
        error: `Maaf, gagal memproses fess: ${message}`,
      },
      { status: 500 }
    );
  }
}
