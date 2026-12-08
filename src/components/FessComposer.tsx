"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  AtSign,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Contrast,
  Hash,
  Heart,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  FESS_CATEGORIES,
  MAX_CAPTION_CHARS,
  MAX_CAPTION_HASHTAGS,
  MAX_CAPTION_TAGS,
  MAX_CHARS_PER_SLIDE,
  MAX_CUSTOM_CATEGORY_CHARS,
  MAX_FROM_TO_CHARS,
  MAX_SLIDES,
  extractHashtags,
  extractMentions,
  type AutoTheme,
} from "@/lib/types";
import { FessSlideCard } from "./FessSlideCard";
import { TurnstileWidget } from "./TurnstileWidget";

interface FessComposerProps {
  onOpenTerms: () => void;
}

interface SubmitSuccessState {
  theme: AutoTheme;
  message: string;
}

interface SubmitErrorState {
  message: string;
  isRejected?: boolean;
}

function renderFormattedCaption(text: string) {
  const parts = text.split(/(#[a-zA-Z0-9_]+|@[a-zA-Z0-9._]+)/g);
  return parts.map((part, idx) => {
    if (/^(#[a-zA-Z0-9_]+|@[a-zA-Z0-9._]+)$/.test(part)) {
      return (
        <span key={idx} className="text-[#08275E] font-semibold">
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function FessComposer({ onOpenTerms }: FessComposerProps) {
  const [slides, setSlides] = useState<string[]>([""]);
  const [activeSlide, setActiveSlide] = useState(0);

  // Kategori preset atau "Lainnya" (input manual)
  const [categoryChoice, setCategoryChoice] = useState<string>("Umum");
  const [customCategory, setCustomCategory] = useState<string>("");

  // Deskripsi / Caption Instagram (auto sinkron dengan isi desain, tetap bisa diedit)
  const [captionText, setCaptionText] = useState<string>("");
  const [isCaptionEdited, setIsCaptionEdited] = useState<boolean>(false);

  const [showFromTo, setShowFromTo] = useState(false);
  const [fromText, setFromText] = useState("");
  const [toText, setToText] = useState("");

  // Giliran tema otomatis dari server (HITAM <-> PUTIH)
  const [autoTheme, setAutoTheme] = useState<AutoTheme>("HITAM");
  const [previewOverride, setPreviewOverride] = useState<AutoTheme | null>(
    null
  );

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetCounter, setTurnstileResetCounter] = useState(0);

  // Interaksi kecil di live preview
  const [previewLiked, setPreviewLiked] = useState(true);
  const [previewSaved, setPreviewSaved] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<SubmitSuccessState | null>(
    null
  );
  const [submitError, setSubmitError] = useState<SubmitErrorState | null>(null);

  // Ambil giliran tema otomatis berikutnya dari database saat halaman dibuka
  useEffect(() => {
    let active = true;
    fetch("/api/fess/next-theme", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { nextTheme?: AutoTheme }) => {
        if (
          active &&
          (data.nextTheme === "HITAM" || data.nextTheme === "PUTIH")
        ) {
          setAutoTheme(data.nextTheme);
        }
      })
      .catch(() => {
        // default tetap HITAM
      });
    return () => {
      active = false;
    };
  }, []);

  const syncedSlidesText = useMemo(
    () =>
      slides
        .map((s) => s.trim())
        .filter(Boolean)
        .join("\n\n"),
    [slides]
  );

  // Selama user belum mengedit deskripsi secara manual, deskripsi otomatis sama dengan isi desain
  const effectiveCaption = isCaptionEdited ? captionText : syncedSlidesText;

  const hashtagCount = useMemo(
    () => extractHashtags(effectiveCaption).length,
    [effectiveCaption]
  );
  const tagCount = useMemo(
    () => extractMentions(effectiveCaption).length,
    [effectiveCaption]
  );

  const overHashtagLimit = hashtagCount > MAX_CAPTION_HASHTAGS;
  const overTagLimit = tagCount > MAX_CAPTION_TAGS;

  const effectiveCategory =
    categoryChoice === "Lainnya"
      ? customCategory.trim() || "Lainnya"
      : categoryChoice;

  const displayedTheme: AutoTheme = previewOverride ?? autoTheme;
  const currentText = slides[activeSlide] ?? "";
  const charCount = currentText.length;
  const charPercent = Math.min(100, (charCount / MAX_CHARS_PER_SLIDE) * 100);

  const handleSlideTextChange = (value: string) => {
    const clipped = value.slice(0, MAX_CHARS_PER_SLIDE);
    setSlides((prev) =>
      prev.map((item, index) => (index === activeSlide ? clipped : item))
    );
    if (submitError) setSubmitError(null);
  };

  const handleCaptionChange = (value: string) => {
    setIsCaptionEdited(true);
    setCaptionText(value.slice(0, MAX_CAPTION_CHARS));
    if (submitError) setSubmitError(null);
  };

  const handleResetCaptionSync = () => {
    setIsCaptionEdited(false);
    setCaptionText("");
  };

  const handleAddSlide = () => {
    if (slides.length >= MAX_SLIDES) return;
    setSlides((prev) => [...prev, ""]);
    setActiveSlide(slides.length);
  };

  const handleRemoveCurrentSlide = () => {
    if (slides.length <= 1) return;
    setSlides((prev) => prev.filter((_, idx) => idx !== activeSlide));
    setActiveSlide((prev) => Math.max(0, prev - 1));
  };

  const handleResetForm = () => {
    setSlides([""]);
    setActiveSlide(0);
    setCategoryChoice("Umum");
    setCustomCategory("");
    setCaptionText("");
    setIsCaptionEdited(false);
    setShowFromTo(false);
    setFromText("");
    setToText("");
    setPreviewOverride(null);
    setAgreedToTerms(false);
    setTurnstileToken("");
    setTurnstileResetCounter((c) => c + 1);
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (categoryChoice === "Lainnya" && customCategory.trim().length === 0) {
      setSubmitError({
        message:
          "Kamu memilih kategori Lainnya. Silakan tulis nama kategori yang kamu inginkan.",
      });
      return;
    }

    const trimmedSlides = slides.map((s) => s.trim());
    const emptySlideIndex = trimmedSlides.findIndex((s) => s.length === 0);
    if (emptySlideIndex !== -1) {
      setActiveSlide(emptySlideIndex);
      setSubmitError({
        message: `Slide ${emptySlideIndex + 1} masih kosong. Isi pesanmu atau hapus slide yang tidak dipakai.`,
      });
      return;
    }

    if (overHashtagLimit) {
      setSubmitError({
        message: `Jumlah hashtag (#) pada deskripsi melebihi batas maksimal ${MAX_CAPTION_HASHTAGS} hashtag.`,
      });
      return;
    }

    if (overTagLimit) {
      setSubmitError({
        message: `Jumlah tag (@) pada deskripsi melebihi batas maksimal ${MAX_CAPTION_TAGS} tag.`,
      });
      return;
    }

    if (!agreedToTerms) {
      setSubmitError({
        message:
          "Centang persetujuan Syarat dan Ketentuan terlebih dahulu sebelum mengirim.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/fess", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slides: trimmedSlides,
          category:
            categoryChoice === "Lainnya"
              ? customCategory.trim()
              : categoryChoice,
          caption: effectiveCaption.trim(),
          fromText: showFromTo ? fromText.trim() || null : null,
          toText: showFromTo ? toText.trim() || null : null,
          agreedToTerms,
          turnstileToken,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        status?: string;
        theme?: AutoTheme;
        nextTheme?: AutoTheme;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setSubmitError({
          message:
            data.error ||
            "Gagal mengirim fess. Silakan periksa kembali pesanmu.",
          isRejected: data.status === "REJECTED",
        });
        setTurnstileToken("");
        setTurnstileResetCounter((c) => c + 1);
        return;
      }

      const assignedTheme: AutoTheme = data.theme ?? autoTheme;
      const upcomingTheme: AutoTheme =
        data.nextTheme ?? (assignedTheme === "HITAM" ? "PUTIH" : "HITAM");

      setSubmitSuccess({
        theme: assignedTheme,
        message:
          data.message ||
          "Fess berhasil lolos filter dan langsung masuk antrean publish Instagram @uinpomenfess!",
      });

      setAutoTheme(upcomingTheme);
      setPreviewOverride(null);

      setSlides([""]);
      setActiveSlide(0);
      setCaptionText("");
      setIsCaptionEdited(false);
      setFromText("");
      setToText("");
      setAgreedToTerms(false);
      setTurnstileToken("");
      setTurnstileResetCounter((c) => c + 1);
    } catch {
      setSubmitError({
        message:
          "Koneksi terputus saat mengirim fess. Periksa jaringan internetmu lalu coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="buat-fess"
      className="scroll-mt-24 py-16 sm:py-24 bg-white border-y border-stone-200/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#08275E]/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#08275E] mb-3">
              <Sparkles className="h-3 w-3 text-[#FFC20E]" />
              Ruang Tulis
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318]">
              Buat Fess{" "}
              <span className="font-editorial italic font-normal text-[#08275E]">
                Anonim mu
              </span>
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] text-stone-600">
              Tulis di sebelah kiri, lihat simulasi postingan IG @uinpomenfess
              secara langsung di sebelah kanan.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-stone-200 bg-[#F7F5F0] px-4 py-2 text-xs font-bold text-stone-700">
            <span>Maks. {MAX_SLIDES} slide Carousel</span>
            <span className="text-stone-300">•</span>
            <span>{MAX_CHARS_PER_SLIDE} karakter/slide</span>
          </div>
        </div>

        {/* Success Feedback Banner */}
        {submitSuccess && (
          <div className="mb-8 rounded-[28px] border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-white p-5 sm:p-6 shadow-sm animate-fade-in-up">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-emerald-950">
                    Yeay! Fess Masuk Antrean Publish
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      submitSuccess.theme === "HITAM"
                        ? "bg-[#0B0D12] text-[#FFC20E]"
                        : "bg-white border border-stone-300 text-[#08275E]"
                    }`}
                  >
                    Tema {submitSuccess.theme === "HITAM" ? "Hitam" : "Putih"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-emerald-900/85 leading-relaxed">
                  {submitSuccess.message} Pantau postinganmu di Instagram{" "}
                  <a
                    href="https://instagram.com/uinpomenfess"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-extrabold underline"
                  >
                    @uinpomenfess
                  </a>{" "}
                  atau di Papan Pengumuman Kita dalam ±5–15 menit.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 2-Column Layout: Form Editor + Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT COLUMN: FORM EDITOR */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 space-y-6 rounded-[32px] border border-stone-200/90 bg-[#F7F5F0]/80 p-5 sm:p-7 shadow-[0_4px_24px_rgba(17,19,24,0.03)]"
          >
            {/* Category Selector + Opsi "Lainnya" */}
            <div className="space-y-3">
              <label className="block text-[11px] font-extrabold uppercase tracking-widest text-stone-500">
                Kategori Pesan
              </label>
              <div className="flex flex-wrap gap-2">
                {[...FESS_CATEGORIES, "Lainnya"].map((cat) => {
                  const selected = categoryChoice === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategoryChoice(cat);
                        if (submitError) setSubmitError(null);
                      }}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        selected
                          ? "bg-[#08275E] text-white shadow-sm"
                          : "bg-white text-stone-600 border border-stone-200 hover:border-stone-300 hover:text-[#08275E]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Input Kategori Custom jika pilih Lainnya */}
              {categoryChoice === "Lainnya" && (
                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 animate-fade-in-up">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-stone-600">
                      Tulis Kategori Sendiri
                    </label>
                    <span className="font-ticket text-[11px] font-bold text-stone-400">
                      {customCategory.length}/{MAX_CUSTOM_CATEGORY_CHARS}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => {
                      setCustomCategory(
                        e.target.value.slice(0, MAX_CUSTOM_CATEGORY_CHARS)
                      );
                      if (submitError) setSubmitError(null);
                    }}
                    placeholder="Misal: KKN, Skripsi, Kost, Event, UKM..."
                    className="w-full rounded-xl border border-stone-200 bg-[#F7F5F0]/60 px-3.5 py-2.5 text-sm font-semibold text-[#111318] placeholder:font-normal placeholder:text-stone-400 focus:border-[#08275E] focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Slide Controls & Textarea (Isi Desain) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-ticket inline-flex items-center rounded-xl bg-white border border-stone-200 px-3 py-1.5 text-xs font-bold text-[#111318]">
                    Slide {activeSlide + 1}/{slides.length}
                  </span>

                  {slides.length > 1 && (
                    <div className="inline-flex items-center rounded-xl border border-stone-200 bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlide((prev) => Math.max(0, prev - 1))
                        }
                        disabled={activeSlide === 0}
                        className="p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Slide sebelumnya"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlide((prev) =>
                            Math.min(slides.length - 1, prev + 1)
                          )
                        }
                        disabled={activeSlide === slides.length - 1}
                        className="p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Slide berikutnya"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {slides.length > 1 && (
                    <button
                      type="button"
                      onClick={handleRemoveCurrentSlide}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus Slide
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAddSlide}
                  disabled={slides.length >= MAX_SLIDES}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#08275E] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#111318] disabled:bg-stone-300 disabled:text-stone-500 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="h-3.5 w-3.5" />
                  + Slide {slides.length >= MAX_SLIDES ? "(Maks)" : ""}
                </button>
              </div>

              {/* Multi-slide segmented pills */}
              {slides.length > 1 && (
                <div className="flex items-center gap-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`h-2 flex-1 rounded-full transition-all cursor-pointer ${
                        idx === activeSlide
                          ? "bg-[#08275E]"
                          : s.trim().length > 0
                          ? "bg-stone-400"
                          : "bg-stone-200"
                      }`}
                      aria-label={`Pilih Slide ${idx + 1}`}
                    />
                  ))}
                </div>
              )}

              <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden focus-within:border-[#08275E] focus-within:ring-4 focus-within:ring-[#08275E]/10 transition-all shadow-2xs">
                <textarea
                  value={currentText}
                  onChange={(e) => handleSlideTextChange(e.target.value)}
                  rows={5}
                  maxLength={MAX_CHARS_PER_SLIDE}
                  placeholder={
                    activeSlide === 0
                      ? "Tulis pesan anonim kamu di sini... (otomatis tampil di gambar & disalin ke deskripsi IG)"
                      : `Lanjutan pesan untuk Slide ${activeSlide + 1}...`
                  }
                  className="w-full resize-none bg-transparent px-4 pt-4 pb-2 text-sm sm:text-[15px] text-[#111318] placeholder:text-stone-400 focus:outline-none leading-relaxed"
                />
                <div className="px-4 pb-3 pt-1 space-y-2">
                  <div className="h-1 w-full rounded-full bg-stone-100 overflow-hidden">
                    <div
                      style={{ width: `${charPercent}%` }}
                      className={`h-full rounded-full transition-all duration-150 ${
                        charCount >= MAX_CHARS_PER_SLIDE
                          ? "bg-rose-500"
                          : charCount >= 340
                          ? "bg-amber-500"
                          : "bg-[#08275E]"
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-stone-500">
                      Pakai <strong className="text-stone-700">+ Slide</strong>{" "}
                      jika pesanmu panjang (IG Carousel).
                    </span>
                    <span
                      className={`font-ticket font-bold tabular-nums ${
                        charCount >= MAX_CHARS_PER_SLIDE
                          ? "text-rose-600"
                          : charCount >= 340
                          ? "text-amber-600"
                          : "text-stone-500"
                      }`}
                    >
                      {charCount}/{MAX_CHARS_PER_SLIDE}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Editable Deskripsi / Caption Instagram (Auto-sync dengan isi desain, maks 5 hashtag & 5 tag) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-extrabold uppercase tracking-widest text-stone-500">
                  Deskripsi / Caption Instagram
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      overHashtagLimit
                        ? "bg-rose-100 text-rose-700"
                        : "bg-white border border-stone-200 text-stone-600"
                    }`}
                  >
                    <Hash className="h-3 w-3" />
                    {hashtagCount}/{MAX_CAPTION_HASHTAGS}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      overTagLimit
                        ? "bg-rose-100 text-rose-700"
                        : "bg-white border border-stone-200 text-stone-600"
                    }`}
                  >
                    <AtSign className="h-3 w-3" />
                    {tagCount}/{MAX_CAPTION_TAGS}
                  </span>
                  {isCaptionEdited && (
                    <button
                      type="button"
                      onClick={handleResetCaptionSync}
                      className="inline-flex items-center gap-1 rounded-full bg-stone-200/80 px-2.5 py-0.5 text-[11px] font-bold text-stone-700 hover:bg-stone-300/80 transition-colors cursor-pointer"
                      title="Samakan kembali dengan teks pada desain"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Samakan
                    </button>
                  )}
                </div>
              </div>

              <div
                className={`rounded-2xl border bg-white overflow-hidden transition-all shadow-2xs ${
                  overHashtagLimit || overTagLimit
                    ? "border-rose-400 ring-4 ring-rose-500/10"
                    : "border-stone-200 focus-within:border-[#08275E] focus-within:ring-4 focus-within:ring-[#08275E]/10"
                }`}
              >
                <textarea
                  value={effectiveCaption}
                  onChange={(e) => handleCaptionChange(e.target.value)}
                  rows={3}
                  maxLength={MAX_CAPTION_CHARS}
                  placeholder="Otomatis mengikuti teks di desain. Kamu tetap bisa mengedit, menambahkan hingga 5 #hashtag dan 5 @tag..."
                  className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm text-[#111318] placeholder:text-stone-400 focus:outline-none leading-relaxed"
                />
                <div className="px-4 pb-2.5 pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 border-t border-stone-100">
                  <span>
                    {isCaptionEdited
                      ? "Deskripsi diedit manual • Maks. 5 #hashtag & 5 @tag."
                      : "Otomatis sama dengan isi desain • Bisa kamu edit + tambah maks. 5 #hashtag & 5 @tag."}
                  </span>
                  <span className="font-ticket font-bold tabular-nums text-stone-400">
                    {effectiveCaption.length}/{MAX_CAPTION_CHARS}
                  </span>
                </div>
              </div>
            </div>

            {/* Optional From / To Toggle */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setShowFromTo((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                  showFromTo
                    ? "border-[#08275E]/25 bg-[#08275E]/8 text-[#08275E]"
                    : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                {showFromTo
                  ? "− Sembunyikan from / to"
                  : "+ Tambahkan from / to"}
              </button>

              {showFromTo && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-stone-200 bg-white p-4 animate-fade-in-up">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-500 mb-1">
                      From (Opsional)
                    </label>
                    <input
                      type="text"
                      value={fromText}
                      onChange={(e) =>
                        setFromText(e.target.value.slice(0, MAX_FROM_TO_CHARS))
                      }
                      placeholder="Pengagum rahasia"
                      className="w-full rounded-xl border border-stone-200 bg-[#F7F5F0]/60 px-3 py-2 text-sm text-[#111318] placeholder:text-stone-400 focus:border-[#08275E] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-500 mb-1">
                      To (Opsional)
                    </label>
                    <input
                      type="text"
                      value={toText}
                      onChange={(e) =>
                        setToText(e.target.value.slice(0, MAX_FROM_TO_CHARS))
                      }
                      placeholder="Anak FTIK semester 6"
                      className="w-full rounded-xl border border-stone-200 bg-[#F7F5F0]/60 px-3 py-2 text-sm text-[#111318] placeholder:text-stone-400 focus:border-[#08275E] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Auto Alternating Black <-> White Theme Info Box */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#08275E]/8 text-[#08275E]">
                  <Contrast className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-extrabold text-[#111318]">
                      Tema Otomatis Feed IG (Hitam ↔ Putih)
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                        autoTheme === "HITAM"
                          ? "bg-[#0B0D12] text-[#FFC20E]"
                          : "bg-stone-100 border border-stone-300 text-[#08275E]"
                      }`}
                    >
                      Giliran: {autoTheme === "HITAM" ? "Hitam" : "Putih"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-stone-500 leading-relaxed">
                    Sistem otomatis bergantian antara tema Hitam dan Putih pada
                    setiap fess agar feed Instagram selalu rapi selang-seling.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setPreviewOverride((prev) =>
                    (prev ?? autoTheme) === "HITAM" ? "PUTIH" : "HITAM"
                  )
                }
                className="shrink-0 self-start sm:self-center rounded-xl border border-stone-200 bg-[#F7F5F0] px-3 py-1.5 text-[11px] font-bold text-stone-700 hover:bg-stone-200/70 transition-colors cursor-pointer"
              >
                Intip {displayedTheme === "HITAM" ? "Putih" : "Hitam"}
              </button>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/60 bg-amber-50/80 p-3.5 text-xs text-amber-950 leading-relaxed">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <p>
                Tanpa nama, tanpa login, tanpa jejak. Dilarang melakukan Doxing
                dan menyebar konten SARA, vulgar, spam, link, dan nomor HP
                langsung diblokir filter otomatis.
              </p>
            </div>

            {/* Mandatory Terms Checkbox */}
            <label className="flex items-start gap-3 cursor-pointer select-none rounded-2xl border border-stone-200/80 bg-white px-4 py-3">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#08275E] focus:ring-[#08275E] cursor-pointer"
              />
              <span className="text-xs sm:text-[13px] text-stone-700 leading-relaxed">
                Saya menyatakan bahwa saya telah membaca, memahami, dan
                menyetujui{" "}
                <button
                  type="button"
                  onClick={onOpenTerms}
                  className="font-extrabold text-[#08275E] underline decoration-[#FFC20E] decoration-2 underline-offset-2 hover:text-[#111318] cursor-pointer"
                >
                  Syarat dan Ketentuan
                </button>{" "}
                yang berlaku.
              </span>
            </label>

            {/* Cloudflare Turnstile CAPTCHA */}
            <div>
              <TurnstileWidget
                onVerify={(token) => setTurnstileToken(token)}
                resetTrigger={turnstileResetCounter}
              />
            </div>

            {/* Error Alert */}
            {submitError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 animate-fade-in-up">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <p className="font-extrabold">
                      {submitError.isRejected
                        ? "Pesan Ditolak Filter Otomatis"
                        : "Belum Bisa Dikirim"}
                    </p>
                    <p className="text-xs sm:text-sm text-rose-700 mt-0.5">
                      {submitError.message}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit & Reset Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  !agreedToTerms ||
                  overHashtagLimit ||
                  overTagLimit
                }
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#08275E] px-6 py-4 text-sm sm:text-[15px] font-extrabold text-white shadow-lg shadow-[#08275E]/20 hover:bg-[#111318] disabled:bg-stone-300 disabled:text-stone-500 disabled:shadow-none transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memfilter &amp; Merender...
                  </>
                ) : (
                  <span>Kirim ke Instagram ✈</span>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetForm}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-stone-200 bg-white px-5 py-4 text-sm font-bold text-stone-600 hover:bg-stone-100 hover:text-[#111318] transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </button>
            </div>
          </form>

          {/* RIGHT COLUMN: LIVE INSTAGRAM PREVIEW CARD */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="mx-auto max-w-[420px]">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-stone-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Simulasi Feed Instagram
                </span>
                <span className="text-[11px] font-bold text-stone-500">
                  Tema {displayedTheme === "HITAM" ? "Hitam" : "Putih"}
                  {previewOverride && previewOverride !== autoTheme
                    ? " (Pratinjau)"
                    : " (Otomatis)"}
                </span>
              </div>

              <div className="rounded-[30px] border border-stone-200/90 bg-white shadow-[0_24px_60px_rgba(17,19,24,0.09)] overflow-hidden">
                {/* IG Post Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-[#FFC20E] via-[#08275E] to-sky-500 p-[2px]">
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-white p-1">
                        <img
                          src="/logo.svg"
                          alt="uinpomenfess"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    </div>
                    <div className="leading-tight">
                      <p className="text-xs font-extrabold text-[#111318]">
                        uinpomenfess
                      </p>
                      <p className="text-[10px] font-semibold text-stone-500">
                        UIN Ponorogo • Live Preview
                      </p>
                    </div>
                  </div>
                  <MoreHorizontal className="h-5 w-5 text-stone-400" />
                </div>

                {/* 4:5 Live Canvas */}
                <div className="relative">
                  <FessSlideCard
                    text={currentText}
                    slideIndex={activeSlide}
                    totalSlides={slides.length}
                    category={effectiveCategory}
                    fromText={showFromTo ? fromText : null}
                    toText={showFromTo ? toText : null}
                    theme={displayedTheme}
                  />

                  {/* Preview Carousel Arrows */}
                  {slides.length > 1 && (
                    <>
                      {activeSlide > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveSlide((p) => p - 1)}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/60 text-white backdrop-blur-xs hover:bg-slate-950/80 transition-colors cursor-pointer"
                          aria-label="Preview slide sebelumnya"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                      )}
                      {activeSlide < slides.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setActiveSlide((p) => p + 1)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/60 text-white backdrop-blur-xs hover:bg-slate-950/80 transition-colors cursor-pointer"
                          aria-label="Preview slide berikutnya"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* IG Action Bar */}
                <div className="px-4 pt-3 pb-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3.5 text-stone-800">
                      <button
                        type="button"
                        onClick={() => setPreviewLiked((v) => !v)}
                        className="hover:scale-110 transition-transform cursor-pointer"
                        aria-label="Suka preview"
                      >
                        <Heart
                          className={`h-5 w-5 ${
                            previewLiked
                              ? "fill-rose-500 text-rose-500"
                              : "text-stone-800"
                          }`}
                        />
                      </button>
                      <MessageCircle className="h-5 w-5" />
                      <Send className="h-5 w-5" />
                    </div>

                    {slides.length > 1 && (
                      <div className="flex items-center gap-1">
                        {slides.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveSlide(idx)}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === activeSlide
                                ? "w-3.5 bg-[#08275E]"
                                : "w-1.5 bg-stone-300"
                            }`}
                            aria-label={`Slide ${idx + 1}`}
                          />
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setPreviewSaved((v) => !v)}
                      className="hover:scale-110 transition-transform cursor-pointer"
                      aria-label="Simpan preview"
                    >
                      <Bookmark
                        className={`h-5 w-5 ${
                          previewSaved
                            ? "fill-[#111318] text-[#111318]"
                            : "text-stone-800"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Live Caption Preview (sama persis dengan Deskripsi yang akan tayang) */}
                  <div className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap break-words">
                    <span className="font-extrabold text-[#111318] mr-1.5">
                      uinpomenfess
                    </span>
                    {effectiveCaption.trim().length > 0 ? (
                      renderFormattedCaption(effectiveCaption)
                    ) : (
                      <span className="text-stone-400 italic">
                        Deskripsi Instagram otomatis mengikuti isi pesanmu dan
                        bisa kamu edit (maks. 5 #hashtag &amp; 5 @tag)...
                      </span>
                    )}
                  </div>

                  <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    BARU SAJA • AUTO HITAM ↔ PUTIH
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
