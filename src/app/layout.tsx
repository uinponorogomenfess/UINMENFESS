import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "uinpomenfess — Menfess Anonim Mahasiswa UIN Ponorogo",
  description:
    "Sampaikan apapun, di sini. Platform menfess anonim otomatis ke Instagram @uinpomenfess untuk mahasiswa UIN Ponorogo. Tanpa nama, tanpa login, tanpa jejak.",
  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
  keywords: [
    "uinpomenfess",
    "menfess uin ponorogo",
    "uin ponorogo",
    "menfess instagram",
    "fess anonim",
  ],
  openGraph: {
    title: "uinpomenfess — Menfess Anonim Mahasiswa UIN Ponorogo",
    description:
      "Tulis pesan anonim, pilih kategori & template, lihat preview, langsung masuk antrean publish di Instagram @uinpomenfess.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F7F5F0] text-[#111318] selection:bg-sky-200 selection:text-slate-950 antialiased">
        {children}
      </body>
    </html>
  );
}
