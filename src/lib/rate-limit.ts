import crypto from "crypto";
import { NextRequest } from "next/server";
import { prisma } from "./prisma";

function getMaxFessPerHour(): number {
  const parsed = Number.parseInt(
    process.env.RATE_LIMIT_MAX_PER_HOUR || "3",
    10
  );
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3;
}

const WINDOW_MS = 60 * 60 * 1000; // 1 jam

export function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "unknown";
}

function hashIp(ip: string): string {
  const salt =
    process.env.RATE_LIMIT_SALT || "uinpomenfess-default-dev-salt-change-me";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMinutes: number;
}

export async function checkAndConsumeRateLimit(
  ip: string
): Promise<RateLimitResult> {
  const maxFessPerHour = getMaxFessPerHour();
  const ipHash = hashIp(ip);
  const windowStart = new Date(Date.now() - WINDOW_MS);

  // Hitung pengiriman dalam 1 jam terakhir
  const recentLogs = await prisma.rateLimitLog.findMany({
    where: {
      ipHash,
      createdAt: { gte: windowStart },
    },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });

  if (recentLogs.length >= maxFessPerHour) {
    const oldest = recentLogs[0]?.createdAt ?? new Date();
    const resetMs = Math.max(0, oldest.getTime() + WINDOW_MS - Date.now());
    const resetMinutes = Math.max(1, Math.ceil(resetMs / 60000));
    return {
      allowed: false,
      remaining: 0,
      resetMinutes,
    };
  }

  // Catat penggunaan rate limit & bersihkan log lama milik hash ini secara ringan
  await prisma.rateLimitLog.create({
    data: { ipHash },
  });

  // Pembersihan oportunistik untuk entri > 24 jam agar tabel tetap ramping
  const cleanupCutoff = new Date(Date.now() - 24 * WINDOW_MS);
  prisma.rateLimitLog
    .deleteMany({
      where: { createdAt: { lt: cleanupCutoff } },
    })
    .catch(() => {
      // Abaikan error pembersihan background
    });

  return {
    allowed: true,
    remaining: Math.max(0, maxFessPerHour - (recentLogs.length + 1)),
    resetMinutes: 60,
  };
}
