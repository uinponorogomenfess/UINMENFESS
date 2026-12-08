import React from "react";
import {
  ArrowDown,
  Contrast,
  Instagram,
  Layers,
  Lock,
  PenLine,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { UinpoLogoMark } from "./UinpoLogoMark";

const STEPS = [
  {
    number: "01",
    tag: "Anonim 100%",
    title: "Tulis Pesanmu",
    description:
      "Tanpa nama, tanpa login, tanpa jejak. Tulis curhatan, salam, atau info kampus hingga 5 slide dan pilih kategori pesanmu.",
    icon: PenLine,
    iconBg: "from-[#08275E] to-blue-700",
  },
  {
    number: "02",
    tag: "Filter Otomatis",
    title: "Lolos Filter",
    description:
      "Filter otomatis mengecek pesanmu sekejap dari spam, link, nomor HP, konten vulgar, dan doxing — lalu langsung masuk antrean.",
    icon: ShieldCheck,
    iconBg: "from-emerald-600 to-teal-700",
  },
  {
    number: "03",
    tag: "Hitam ↔ Putih Auto",
    title: "Tayang di Instagram",
    description:
      "Dirender otomatis bergantian tema Hitam & Putih (rasio 4:5) agar feed Instagram @uinpomenfess selalu rapi dan estetik.",
    icon: Send,
    iconBg: "from-[#111318] to-slate-800",
  },
];

export function HeroAndHowItWorks() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-campus-grid pt-14 pb-20 sm:pt-20 sm:pb-28">
        {/* Soft brand aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[44rem] rounded-full bg-gradient-to-tr from-[#08275E]/12 via-sky-200/35 to-[#FFC20E]/20 blur-3xl"
        />

        {/* Floating Decorative Mini Fess Cards (Hitam & Putih Alternating Preview) */}
        <div
          aria-hidden="true"
          className="hidden xl:block pointer-events-none absolute left-8 top-28 w-52 animate-float-left"
        >
          <div className="rounded-3xl bg-[#0B0D12] p-3 shadow-2xl shadow-black/25 border border-white/15">
            <div className="rounded-2xl bg-[#141821] border border-white/10 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#FFC20E]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFC20E]">
                  Salam
                </span>
                <UinpoLogoMark size={20} variant="dark" />
              </div>
              <p className="text-[11px] font-semibold text-white leading-relaxed">
                &ldquo;Buat mas-mas kemeja biru di perpus lantai 2 tadi,
                semangat skripsinya yaa!&rdquo;
              </p>
              <p className="text-[9px] font-bold text-[#FFC20E]">
                @uinpomenfess
              </p>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden xl:block pointer-events-none absolute right-8 top-32 w-52 animate-float-right"
        >
          <div className="rounded-3xl bg-[#F3F5F9] p-3 shadow-2xl shadow-slate-900/12 border border-slate-200">
            <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#08275E]/8 px-2 py-0.5 text-[10px] font-bold text-[#08275E]">
                  Curhat
                </span>
                <UinpoLogoMark size={20} variant="light" />
              </div>
              <p className="text-[11px] font-semibold text-[#0B1220] leading-relaxed">
                &ldquo;Info tempat nugas yang adem deket kampus 2 dong rek,
                butuh colokan &amp; wifi kenceng!&rdquo;
              </p>
              <p className="text-[9px] font-bold text-[#08275E]">
                #uinpomenfess
              </p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 text-center">
          {/* Official Logo Center Emblem */}
          <div className="mx-auto mb-5 flex justify-center">
            <img
              src="/logo.svg"
              alt="UINPO MENFESS"
              className="h-24 w-24 sm:h-28 sm:w-28 object-contain drop-shadow-sm"
            />
          </div>

          {/* Live Status Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white/95 px-4 py-1.5 text-xs font-bold text-stone-700 shadow-xs mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Auto-Publish IG</span>
            <span className="text-stone-300">•</span>
            <a
              href="https://instagram.com/uinpomenfess"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#08275E] hover:underline"
            >
              <Instagram className="h-3.5 w-3.5" />
              @uinpomenfess
            </a>
          </div>

          {/* Editorial Headline */}
          <h1 className="text-[2.6rem] sm:text-6xl md:text-[4.25rem] font-extrabold tracking-[-0.03em] text-[#111318] leading-[1.05]">
            Sampaikan apapun,{" "}
            <span className="relative inline-block font-editorial italic font-normal text-[#08275E] pr-1">
              di sini.
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 right-0 h-3 -z-10 rounded-full bg-[#FFC20E]/55"
              />
            </span>
          </h1>

          {/* Subtext */}
          <p className="mx-auto mt-6 max-w-2xl text-[15px] sm:text-lg text-stone-600 leading-relaxed">
            <span className="font-bold text-[#111318]">
              *jangan lupa follow yaa
            </span>{" "}
            — Menfess anonim buat mahasiswa UIN Ponorogo. Tulis pesan, pilih
            kategori, lihat preview tema otomatis Hitam &amp; Putih, langsung
            masuk antrean publish di Instagram{" "}
            <a
              href="https://instagram.com/uinpomenfess"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#08275E] underline decoration-[#FFC20E] decoration-2 underline-offset-4 hover:text-[#111318] transition-colors"
            >
              @uinpomenfess
            </a>
            . Buat siapa aja!
          </p>

          {/* CTA Buttons */}
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a
              href="#buat-fess"
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-[#08275E] px-9 py-4 text-base font-extrabold text-white shadow-xl shadow-[#08275E]/20 hover:bg-[#111318] hover:-translate-y-0.5 transition-all"
            >
              <span>Fess! ↓</span>
            </a>
            <a
              href="#papan"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white/95 px-6 py-4 text-sm font-bold text-stone-800 shadow-xs hover:border-stone-300 hover:bg-white transition-all"
            >
              <Sparkles className="h-4 w-4 text-[#FFC20E]" />
              Jelajahi Papan Menfess
            </a>
          </div>

          {/* Feature Highlights Strip */}
          <div className="mt-11 inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-stone-600">
              <Lock className="h-3.5 w-3.5 text-[#08275E]" />
              100% Anonim &amp; Tanpa Login
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-stone-600">
              <Contrast className="h-3.5 w-3.5 text-[#111318]" />
              Tema Auto Hitam ↔ Putih
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-stone-600">
              <Layers className="h-3.5 w-3.5 text-[#FFC20E]" />
              Hingga 5 Slide Carousel
            </span>
          </div>
        </div>
      </section>

      {/* Section Cara Kerja */}
      <section id="cara-kerja" className="scroll-mt-24 py-16 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="inline-flex items-center rounded-full bg-[#08275E]/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#08275E] mb-3">
                Cara Kerja
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318]">
                Perjalanannya{" "}
                <span className="font-editorial italic font-normal text-[#08275E]">
                  Sederhana
                </span>
              </h2>
            </div>
            <p className="max-w-md text-sm sm:text-[15px] text-stone-600 leading-relaxed">
              Dari isi pikiranmu sampai tayang rapi bergantian Hitam &amp; Putih
              di feed Instagram @uinpomenfess cuma butuh tiga langkah otomatis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="group relative overflow-hidden rounded-[28px] border border-stone-200/90 bg-white p-6 sm:p-7 shadow-[0_2px_12px_rgba(17,19,24,0.03)] hover:shadow-xl hover:shadow-stone-900/5 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${step.iconBg} text-white shadow-md`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-right">
                      <span className="font-ticket block text-2xl font-extrabold tracking-tight text-stone-200 group-hover:text-[#FFC20E]/60 transition-colors">
                        {step.number}
                      </span>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                        {step.tag}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#111318] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-9 flex justify-center">
            <a
              href="#buat-fess"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-600 hover:border-stone-300 hover:text-[#08275E] transition-colors"
            >
              Langsung coba tulis pesanmu
              <ArrowDown className="h-3.5 w-3.5 text-[#08275E]" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
