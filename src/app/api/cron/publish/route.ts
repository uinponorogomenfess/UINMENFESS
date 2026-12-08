import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildInstagramCaption,
  publishFessToInstagram,
} from "@/lib/instagram";
import { parseStringArray } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_PUBLISH_RETRIES = 3;

function isAuthorizedCronRequest(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return false;
  }

  const authHeader = req.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;

  const authBuf = Buffer.from(authHeader, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");

  if (authBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(authBuf, expectedBuf);
}

/**
 * GET /api/cron/publish
 * Worker cron job untuk mempublikasikan 1 fess terlama berstatus QUEUED ke Instagram @uinpomenfess.
 * Dilindungi header `Authorization: Bearer CRON_SECRET`.
 */
export async function GET(req: NextRequest) {
  if (!isAuthorizedCronRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // 1. Ambil 1 fess terlama dengan status QUEUED
    const oldestQueued = await prisma.fess.findFirst({
      where: { status: "QUEUED" },
      orderBy: { createdAt: "asc" },
    });

    if (!oldestQueued) {
      return NextResponse.json({
        ok: true,
        processed: false,
        message: "Tidak ada fess dalam antrean saat ini.",
      });
    }

    // 2. Kunci status secara atomik (QUEUED -> PUBLISHING) agar tidak double-post jika cron tumpang tindih
    const lockResult = await prisma.fess.updateMany({
      where: {
        id: oldestQueued.id,
        status: "QUEUED",
      },
      data: {
        status: "PUBLISHING",
      },
    });

    if (lockResult.count === 0) {
      return NextResponse.json({
        ok: true,
        processed: false,
        message: "Fess sedang diproses oleh worker lain.",
      });
    }

    try {
      // 3. Susun caption otomatis & publikasikan ke Instagram Graph API (Single atau Carousel)
      const slides = parseStringArray(oldestQueued.slides);
      const imageUrls = parseStringArray(oldestQueued.imageUrls);

      const caption = buildInstagramCaption({
        slides,
        caption: oldestQueued.caption,
        fromText: oldestQueued.fromText,
        toText: oldestQueued.toText,
        category: oldestQueued.category,
      });

      const published = await publishFessToInstagram({
        imageUrls,
        caption,
      });

      // 4. Update status di database menjadi PUBLISHED beserta permalink Instagram-nya
      const updated = await prisma.fess.update({
        where: { id: oldestQueued.id },
        data: {
          status: "PUBLISHED",
          igMediaId: published.mediaId,
          igPermalink: published.permalink,
          publishedAt: new Date(),
          errorMessage: null,
        },
        select: {
          id: true,
          igMediaId: true,
          igPermalink: true,
          publishedAt: true,
        },
      });

      return NextResponse.json({
        ok: true,
        processed: true,
        fess: updated,
      });
    } catch (publishError) {
      const errorMsg =
        publishError instanceof Error
          ? publishError.message
          : "Gagal mempublikasikan ke Instagram Graph API";
      const nextRetryCount = oldestQueued.retryCount + 1;
      const nextStatus =
        nextRetryCount >= MAX_PUBLISH_RETRIES ? "FAILED" : "QUEUED";

      await prisma.fess.update({
        where: { id: oldestQueued.id },
        data: {
          status: nextStatus,
          retryCount: nextRetryCount,
          errorMessage: errorMsg,
        },
      });

      console.error(
        `[GET /api/cron/publish] Gagal publish ${oldestQueued.ticketCode} (percobaan ${nextRetryCount}/${MAX_PUBLISH_RETRIES}):`,
        publishError
      );

      return NextResponse.json(
        {
          ok: false,
          processed: false,
          ticketCode: oldestQueued.ticketCode,
          status: nextStatus,
          retryCount: nextRetryCount,
          error: errorMsg,
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("[GET /api/cron/publish] Fatal error:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Cron worker gagal berjalan.",
      },
      { status: 500 }
    );
  }
}
