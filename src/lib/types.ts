export type AutoTheme = "HITAM" | "PUTIH";

export type FessStatusType =
  | "QUEUED"
  | "PUBLISHING"
  | "PUBLISHED"
  | "REJECTED"
  | "FAILED";

export const MAX_SLIDES = 5;
export const MAX_CHARS_PER_SLIDE = 400;
export const MAX_FROM_TO_CHARS = 45;
export const MAX_CUSTOM_CATEGORY_CHARS = 24;
export const MAX_CAPTION_CHARS = 2200;
export const MAX_CAPTION_HASHTAGS = 5;
export const MAX_CAPTION_TAGS = 5;

export function extractHashtags(text: string): string[] {
  return text.match(/(?:^|[\s(])#([a-zA-Z0-9_]+)/g)?.map((m) => m.trim()) ?? [];
}

export function extractMentions(text: string): string[] {
  return (
    text.match(/(?:^|[\s(])@([a-zA-Z0-9._]+)/g)?.map((m) => m.trim()) ?? []
  );
}

export const HITAM_BG = "#0B0D12";
export const HITAM_TEXT = "#FFFFFF";
export const PUTIH_BG = "#FFFFFF";
export const PUTIH_TEXT = "#0B1220";

export function resolveAutoTheme(customBgColor?: string | null): AutoTheme {
  if (!customBgColor) return "PUTIH";
  const normalized = customBgColor.trim().toUpperCase();
  return normalized === HITAM_BG ? "HITAM" : "PUTIH";
}

export const FESS_CATEGORIES = [
  "Umum",
  "Curhat",
  "Kampus",
  "Cari Info",
  "Salam",
  "Tanya",
] as const;

export type FessCategory = (typeof FESS_CATEGORIES)[number];

export interface PublicFessItem {
  id: string;
  category: string;
  slides: string[];
  fromText: string | null;
  toText: string | null;
  theme: AutoTheme;
  imageUrls: string[];
  status: FessStatusType;
  igPermalink: string | null;
  publishedAt: string | null;
  createdAt: string;
}

export function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export const FAQ_ITEMS = [
  {
    question: "Beneran anonim?",
    answer:
      "Iya, 100% anonim! Kamu tidak perlu login, tidak perlu bikin akun, dan kami tidak menyimpan nama, email, maupun alamat IP asli kamu. Sistem hanya menggunakan hash satu arah sementara untuk mencegah spam, jadi identitasmu benar-benar tidak terlacak.",
  },
  {
    question: "Khusus mahasiswa UIN Ponorogo?",
    answer:
      "Fokus utama platform ini memang untuk mahasiswa, alumni, calon mahasiswa baru, dan seluruh civitas akademika UIN Kiai Ageng Muhammad Besari Ponorogo. Namun siapa pun tetap boleh mengirim pesan selama relevan, sopan, dan mematuhi Syarat & Ketentuan.",
  },
  {
    question: "Bagaimana fess ini bekerja?",
    answer:
      "Setelah kamu menekan kirim, pesanmu akan melewati verifikasi anti-bot (Turnstile) dan filter otomatis. Jika lolos, sistem langsung menentukan tema Hitam atau Putih secara bergantian otomatis, merender setiap slide jadi gambar 4:5 (1080×1350px), lalu mempublikasikannya ke Instagram @uinpomenfess.",
  },
  {
    question: "Bagaimana cara takedown fess?",
    answer:
      "Jika ada fess yang melanggar privasi, mengandung informasi keliru, atau membuatmu tidak nyaman, kamu bisa mengajukan permintaan takedown melalui DM Instagram @uinpomenfess atau kirim email ke admin@uinpomenfess.my.id dengan menyertakan link atau tangkapan layar postingan terkait.",
  },
  {
    question: "Berapa lama fess dipublish?",
    answer:
      "Rata-rata sekitar ±5–15 menit setelah masuk antrean, tergantung kepadatan antrean saat itu dan batas rate-limit dari Instagram. Postingan yang sudah terbit juga akan langsung tampil di Papan Pengumuman Kita.",
  },
];
