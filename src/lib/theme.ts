import { prisma } from "./prisma";
import {
  HITAM_BG,
  HITAM_TEXT,
  PUTIH_BG,
  PUTIH_TEXT,
  resolveAutoTheme,
  type AutoTheme,
} from "./types";

/**
 * Menentukan tema otomatis bergantian:
 * Habis HITAM -> PUTIH, habis PUTIH -> HITAM, begitu seterusnya.
 */
export async function getNextAutoTheme(): Promise<AutoTheme> {
  const latestValidFess = await prisma.fess.findFirst({
    where: {
      status: {
        in: ["QUEUED", "PUBLISHING", "PUBLISHED"],
      },
    },
    orderBy: { createdAt: "desc" },
    select: { customBgColor: true },
  });

  if (!latestValidFess) {
    return "HITAM";
  }

  const lastTheme = resolveAutoTheme(latestValidFess.customBgColor);
  return lastTheme === "HITAM" ? "PUTIH" : "HITAM";
}

export function getAutoThemeColors(theme: AutoTheme): {
  bg: string;
  text: string;
} {
  return theme === "HITAM"
    ? { bg: HITAM_BG, text: HITAM_TEXT }
    : { bg: PUTIH_BG, text: PUTIH_TEXT };
}
