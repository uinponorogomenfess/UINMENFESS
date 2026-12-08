export interface ModerationResult {
  allowed: boolean;
  layer?: 1 | 2;
  category?: string;
  reason?: string;
  technicalError?: boolean;
}

// Pola nomor telepon Indonesia & internasional (termasuk spasi/tanda hubung/titik)
const PHONE_REGEX =
  /(?:(?:\+|00)?62[\s.\-()]?|0)8[1-9](?:[\s.\-()]?\d){6,11}\b/i;

// Pola URL, domain, shortlink, & link chat
const URL_REGEX =
  /(?:https?:\/\/|www\.|wa\.me\/|t\.me\/|bit\.ly\/|s\.id\/|linktr\.ee\/|tinyurl\.com\/|[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|id|co\.id|ac\.id|or\.id|my\.id|net|org|xyz|io|me|gg|ly|site|online|shop|store)\b)/i;

// Daftar kata vulgar, kasar berat, pornografi, dan spam judol/pinjol
const BLACKLIST_PATTERNS: RegExp[] = [
  // Kata vulgar & pornografi
  /\b(kontol|memek|jembut|ngentot|ngewe|entot|pepek|peler|coli|colmek|bokep|porno|open\s*bo|vcs|lonte|pelacur|perek|jablay|kimak|pantek|pukimak|bangsat|anjing|bajingan|keparat|brengsek|jancok|jancuk|asu|taik|tai\s*lu|fuck|motherfucker|bitch|slut|whore|porn|nudes?)\b/i,
  // Spam judi online / slot / pinjol
  /\b(slot\s*gacor|judol|judi\s*online|maxwin|zeus\s*slot|togel|sbobet|deposit\s*pulsa|pinjol\s*cair|joki\s*pinjol|klik\s*link\s*bio|open\s*joki\s*skripsi)\b/i,
];

function normalizeObfuscation(text: string): string {
  return text
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/[@]/g, "a")
    .replace(/[$]/g, "s")
    .replace(/([a-z])\1{2,}/g, "$1$1");
}

/**
 * Filter Lapis 1: Regex & Blacklist (instan, tanpa panggilan jaringan)
 */
export function runLayer1Moderation(fullText: string): ModerationResult {
  if (PHONE_REGEX.test(fullText)) {
    return {
      allowed: false,
      layer: 1,
      category: "PHONE_NUMBER",
      reason:
        "Pesan terdeteksi mengandung nomor HP/WhatsApp. Demi keamanan dan privasi, pencantuman nomor telepon tidak diperbolehkan.",
    };
  }

  // Abaikan mention Instagram (@username) saat mengecek domain agar @nama.user tidak salah dianggap link
  const textWithoutMentions = fullText.replace(
    /(?:^|[\s(])@[a-zA-Z0-9._]+/g,
    " "
  );

  if (URL_REGEX.test(textWithoutMentions)) {
    return {
      allowed: false,
      layer: 1,
      category: "URL_LINK",
      reason:
        "Pesan terdeteksi mengandung tautan (URL/link/domain). Tautan eksternal diblokir otomatis untuk mencegah spam dan phishing.",
    };
  }

  const normalized = normalizeObfuscation(fullText);
  for (const pattern of BLACKLIST_PATTERNS) {
    if (pattern.test(fullText) || pattern.test(normalized)) {
      return {
        allowed: false,
        layer: 1,
        category: "VULGAR_OR_SPAM",
        reason:
          "Pesan mengandung kata kasar, konten vulgar, atau indikasi spam yang melanggar aturan komunitas uinpomenfess.",
      };
    }
  }

  return { allowed: true };
}

interface GeminiModerationPayload {
  allowed: boolean;
  category: string;
  reason: string;
}

/**
 * Filter Lapis 2: AI Moderation menggunakan Gemini API
 * Mendeteksi SARA, ujaran kebencian berat, ancaman, dan doxing spesifik.
 */
export async function runLayer2GeminiModeration(
  fullText: string
): Promise<ModerationResult> {
  if (process.env.SKIP_AI_MODERATION === "true") {
    return { allowed: true };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey || apiKey.includes("ganti-dengan-")) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[Moderation Lapis 2] GEMINI_API_KEY belum disetel; melewati AI moderation pada mode development."
      );
      return { allowed: true };
    }
    return {
      allowed: false,
      layer: 2,
      category: "CONFIG_ERROR",
      technicalError: true,
      reason:
        "Layanan moderasi AI sedang dalam pemeliharaan. Silakan coba beberapa saat lagi.",
    };
  }

  const systemPrompt = `Kamu adalah moderator konten AI untuk platform menfess anonim mahasiswa UIN Ponorogo bernama "uinpomenfess".
Tugasmu mengevaluasi pesan menfess dan memutuskan apakah pesan BOLEH tayang atau harus DITOLAK.

TOLAK pesan (allowed: false) HANYA jika mengandung salah satu pelanggaran berikut:
1. SARA: Penghinaan, kebencian, atau provokasi terhadap Suku, Agama, Ras, atau Antargolongan.
2. UJARAN_KEBENCIAN: Hate speech berat, penghinaan fisik/personal yang kejam, fitnah pencemaran nama baik yang parah, atau perundungan (bullying) ekstrem.
3. ANCAMAN: Ancaman kekerasan fisik, intimidasi, ajakan melukai diri sendiri (self-harm/bunuh diri), atau tindak kriminal.
4. DOXING: Menyebutkan informasi pribadi sensitif yang mengidentifikasi individu secara spesifik, misalnya gabungan nama lengkap + alamat rumah/kos spesifik, NIM lengkap, NIK, plat nomor kendaraan pribadi, atau akun pribadi yang disertai niat mempermalukan/menyerang.
5. VULGAR_BERAT: Konten seksual eksplisit atau pelecehan seksual.

IZINKAN pesan (allowed: true) untuk hal wajar mahasiswa seperti:
- Curhat kuliah, dosen/tugas secara umum tanpa doxing atau hinaan kejam, skripsi, organisasi, UKM, kantin, parkir kampus.
- Salam/kagum (crush) yang sopan menggunakan inisial atau sapaan umum (misal "buat mas baju biru di perpus tadi").
- Tanya info kampus, jadwal, kos, barang hilang, cari teman diskusi/panitia (tanpa link & tanpa nomor HP).
- Humor ringan, keluh kesah sehari-hari, atau kritik konstruktif kampus yang sopan.

Balas HANYA dalam format JSON valid:
{
  "allowed": boolean,
  "category": "SAFE" | "SARA" | "UJARAN_KEBENCIAN" | "ANCAMAN" | "DOXING" | "VULGAR_BERAT",
  "reason": "Jika allowed=false, tulis alasan penolakan yang sopan, singkat, jelas dalam Bahasa Indonesia (maksimal 2 kalimat). Jika allowed=true, tulis string kosong."
}`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `${systemPrompt}\n\n---\nPESAN MENFESS UNTUK DIEVALUASI:\n"""\n${fullText}\n"""`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error(
        `[Moderation Lapis 2] Gemini API HTTP ${response.status}:`,
        errorText
      );
      const isAuthOrBilling =
        response.status === 401 || response.status === 403;
      return {
        allowed: false,
        layer: 2,
        category: isAuthOrBilling ? "GEMINI_AUTH_ERROR" : "MODERATION_UNAVAILABLE",
        technicalError: true,
        reason: isAuthOrBilling
          ? "Konfigurasi GEMINI_API_KEY ditolak oleh Google (HTTP 403/401). Pastikan memakai API Key Google AI Studio yang aktif."
          : "Sistem moderasi AI sedang sibuk. Mohon tunggu sebentar lalu kirim ulang pesanmu.",
      };
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
      promptFeedback?: {
        blockReason?: string;
      };
    };

    // Jika Gemini sendiri memblokir prompt karena safety block
    if (data.promptFeedback?.blockReason) {
      return {
        allowed: false,
        layer: 2,
        category: "SAFETY_BLOCK",
        reason:
          "Pesanmu tidak dapat diproses karena terdeteksi mengandung konten sensitif atau melanggar pedoman keamanan komunitas.",
      };
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return {
        allowed: false,
        layer: 2,
        category: "EMPTY_RESPONSE",
        reason:
          "Pesan gagal diverifikasi oleh sistem moderasi otomatis. Silakan periksa kembali bahasamu dan coba lagi.",
      };
    }

    const parsed = JSON.parse(rawText) as Partial<GeminiModerationPayload>;
    if (parsed.allowed === true) {
      return { allowed: true };
    }

    return {
      allowed: false,
      layer: 2,
      category: parsed.category || "POLICY_VIOLATION",
      reason:
        parsed.reason && parsed.reason.trim().length > 0
          ? parsed.reason.trim()
          : "Maaf, pesanmu belum dapat tayang karena terindikasi melanggar pedoman komunitas (SARA, ujaran kebencian, ancaman, atau doxing).",
    };
  } catch (error) {
    console.error("[Moderation Lapis 2] Error:", error);
    return {
      allowed: false,
      layer: 2,
      category: "MODERATION_ERROR",
      technicalError: true,
      reason:
        "Terjadi kendala saat mengecek pesan dengan filter AI. Silakan coba beberapa saat lagi.",
    };
  }
}

export async function moderateFessContent(params: {
  slides: string[];
  category?: string | null;
  caption?: string | null;
  fromText?: string | null;
  toText?: string | null;
}): Promise<ModerationResult> {
  const combinedParts = [
    params.category ? `Kategori: ${params.category}` : "",
    params.fromText ? `From: ${params.fromText}` : "",
    params.toText ? `To: ${params.toText}` : "",
    ...params.slides.map((s, idx) => `Slide ${idx + 1}: ${s}`),
    params.caption ? `Caption: ${params.caption}` : "",
  ].filter(Boolean);

  const fullText = combinedParts.join("\n");

  const layer1 = runLayer1Moderation(fullText);
  if (!layer1.allowed) {
    return layer1;
  }

  const layer2 = await runLayer2GeminiModeration(fullText);
  return layer2;
}
