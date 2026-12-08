import crypto from "crypto";
import { prisma } from "./prisma";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomSegment(length: number): string {
  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return result;
}

export function generateTicketCodeCandidate(): string {
  return `#${randomSegment(4)}-${randomSegment(4)}`;
}

export async function generateUniqueTicketCode(maxAttempts = 10): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = generateTicketCodeCandidate();
    const existing = await prisma.fess.findUnique({
      where: { ticketCode: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
  }
  throw new Error("Gagal menghasilkan kode tiket unik. Silakan coba lagi.");
}

export function normalizeTicketCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (!cleaned) return "";
  const withoutHash = cleaned.startsWith("#") ? cleaned.slice(1) : cleaned;
  // Jika user mengetik 8 karakter tanpa tanda hubung, format menjadi #XXXX-XXXX
  if (/^[A-Z0-9]{8}$/.test(withoutHash)) {
    return `#${withoutHash.slice(0, 4)}-${withoutHash.slice(4)}`;
  }
  return `#${withoutHash}`;
}
