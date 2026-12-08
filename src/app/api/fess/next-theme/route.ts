import { NextResponse } from "next/server";
import { getNextAutoTheme } from "@/lib/theme";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/fess/next-theme
 * Mengembalikan giliran tema otomatis berikutnya (HITAM atau PUTIH) agar Live Preview sinkron.
 */
export async function GET() {
  try {
    const nextTheme = await getNextAutoTheme();
    return NextResponse.json({ nextTheme });
  } catch (error) {
    console.error("[GET /api/fess/next-theme] Error:", error);
    return NextResponse.json({ nextTheme: "HITAM" });
  }
}
