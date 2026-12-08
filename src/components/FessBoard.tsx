"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Hand,
  Instagram,
  Layers,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { FESS_CATEGORIES, type PublicFessItem } from "@/lib/types";
import { FessSlideCard } from "./FessSlideCard";

const PAGE_LIMIT = 9;

function formatRelativeTime(isoDate: string | null): string {
  if (!isoDate) return "";
  try {
    const diffMs = Date.now() - new Date(isoDate).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Baru saja";
    if (diffMin < 60) return `${diffMin} mnt lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 7) return `${diffDay} hari lalu`;
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
}

export function FessBoard() {
  const [items, setItems] = useState<PublicFessItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Lightbox / Zoom Modal state
  const [zoomedItem, setZoomedItem] = useState<PublicFessItem | null>(null);
  const [zoomSlideIndex, setZoomSlideIndex] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  const fetchBoard = useCallback(async (targetPage: number, append: boolean) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoadingInitial(true);
    }
    setFetchError(null);

    try {
      const res = await fetch(
        `/api/fess?page=${targetPage}&limit=${PAGE_LIMIT}`
      );
      const data = (await res.json()) as {
        items?: PublicFessItem[];
        hasMore?: boolean;
        total?: number;
        error?: string;
      };

      if (!res.ok) {
        setFetchError(data.error || "Gagal memuat papan menfess.");
        return;
      }

      const incoming = data.items || [];
      setItems((prev) => (append ? [...prev, ...incoming] : incoming));
      setHasMore(Boolean(data.hasMore));
      setTotal(data.total ?? incoming.length);
      setPage(targetPage);
    } catch {
      setFetchError("Tidak dapat terhubung ke server untuk memuat papan.");
    } finally {
      setLoadingInitial(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchBoard(1, false);
  }, [fetchBoard]);

  const availableCategories = useMemo(() => {
    const presetSet = new Set<string>(FESS_CATEGORIES);
    const customCats = Array.from(
      new Set(
        items
          .map((i) => i.category)
          .filter((cat) => Boolean(cat) && !presetSet.has(cat))
      )
    );
    return ["Semua", ...FESS_CATEGORIES, ...customCats];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "Semua") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  // Close zoom modal on Escape & arrow keys
  useEffect(() => {
    if (!zoomedItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setZoomedItem(null);
      } else if (e.key === "ArrowRight") {
        setZoomSlideIndex((i) =>
          Math.min(zoomedItem.slides.length - 1, i + 1)
        );
      } else if (e.key === "ArrowLeft") {
        setZoomSlideIndex((i) => Math.max(0, i - 1));
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [zoomedItem]);

  const openZoom = (item: PublicFessItem) => {
    setZoomedItem(item);
    setZoomSlideIndex(0);
  };

  const handlePointerDown = (item: PublicFessItem) => {
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      openZoom(item);
      holdTimerRef.current = null;
    }, 280);
  };

  const cancelHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  return (
    <section id="papan" className="scroll-mt-24 py-16 sm:py-24 bg-soft-dots">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#08275E]/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#08275E] mb-3">
              Papan Menfess
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318]">
              Papan Pengumuman{" "}
              <span className="font-editorial italic font-normal text-[#08275E]">
                Kita
              </span>
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] text-stone-600">
              Arsip fess mahasiswa UIN Ponorogo yang sudah resmi tayang di
              Instagram @uinpomenfess.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-700 shadow-2xs">
            <Hand className="h-3.5 w-3.5 text-[#08275E]" />
            <span>Tahan kartu untuk melihat lebih dekat</span>
          </div>
        </div>

        {/* Category Filter Bar */}
        {items.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#08275E] text-white shadow-xs"
                      : "bg-white text-stone-600 border border-stone-200 hover:border-stone-300 hover:text-[#08275E]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Loading Skeleton */}
        {loadingInitial && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/5] rounded-[28px] bg-stone-200/60 animate-pulse border border-stone-200/80"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loadingInitial && fetchError && (
          <div className="rounded-[28px] border border-stone-200 bg-white p-10 text-center space-y-3 shadow-xs">
            <p className="text-sm font-semibold text-stone-700">{fetchError}</p>
            <button
              type="button"
              onClick={() => fetchBoard(1, false)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#08275E] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#111318] transition-colors cursor-pointer"
            >
              Coba Muat Ulang
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loadingInitial && !fetchError && items.length === 0 && (
          <div className="rounded-[32px] border border-dashed border-stone-300 bg-white/90 p-12 text-center shadow-2xs">
            <div className="mx-auto mb-3.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-[#08275E]/8 text-[#08275E]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#111318]">
              Belum ada fess yang tayang di papan
            </h3>
            <p className="mt-1.5 text-sm text-stone-600 max-w-md mx-auto">
              Jadilah mahasiswa UIN Ponorogo pertama yang mengirim fess anonim
              hari ini!
            </p>
            <a
              href="#buat-fess"
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#08275E] px-6 py-3 text-xs font-extrabold text-white hover:bg-[#111318] transition-colors"
            >
              Tulis Fess Pertama ↑
            </a>
          </div>
        )}

        {/* Filtered empty notice */}
        {!loadingInitial &&
          items.length > 0 &&
          filteredItems.length === 0 && (
            <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-stone-600">
                Belum ada fess tayang untuk kategori{" "}
                <strong>{selectedCategory}</strong> di halaman ini.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory("Semua")}
                className="mt-3 rounded-xl bg-stone-100 px-4 py-2 text-xs font-bold text-stone-800 hover:bg-stone-200 cursor-pointer"
              >
                Tampilkan Semua Kategori
              </button>
            </div>
          )}

        {/* Published Fess Grid */}
        {!loadingInitial && filteredItems.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => {
                const isCarousel = item.slides.length > 1;
                return (
                  <article
                    key={item.id}
                    onPointerDown={() => handlePointerDown(item)}
                    onPointerUp={cancelHoldTimer}
                    onPointerLeave={cancelHoldTimer}
                    onPointerCancel={cancelHoldTimer}
                    onClick={() => openZoom(item)}
                    className="group relative flex flex-col overflow-hidden rounded-[28px] border border-stone-200/90 bg-white shadow-[0_6px_24px_rgba(17,19,24,0.05)] hover:shadow-[0_20px_48px_rgba(17,19,24,0.12)] hover:-translate-y-1.5 active:scale-[0.985] transition-all duration-300 cursor-zoom-in select-none"
                  >
                    <div className="relative overflow-hidden">
                      <FessSlideCard
                        text={item.slides[0] || ""}
                        slideIndex={0}
                        totalSlides={item.slides.length}
                        category={item.category}
                        fromText={item.fromText}
                        toText={item.toText}
                        theme={item.theme}
                      />

                      {isCarousel && (
                        <div className="absolute top-3 right-3 z-20 rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs inline-flex items-center gap-1">
                          <Layers className="h-3 w-3" />
                          {item.slides.length} Slide
                        </div>
                      )}

                      {/* Hover overlay hint */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center">
                        <span className="rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-extrabold text-[#111318] shadow-md">
                          Tahan / klik untuk perbesar
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 px-4 py-3.5 bg-white border-t border-stone-100">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-[#08275E]">
                          {item.category}
                        </span>
                        <span className="text-stone-300">•</span>
                        <span className="text-xs font-medium text-stone-500 truncate">
                          {formatRelativeTime(
                            item.publishedAt || item.createdAt
                          )}
                        </span>
                      </div>
                      {item.igPermalink && (
                        <a
                          href={item.igPermalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-xl bg-pink-50 px-2.5 py-1 text-[11px] font-bold text-pink-600 hover:bg-pink-100 transition-colors"
                          aria-label="Lihat postingan di Instagram"
                        >
                          <Instagram className="h-3.5 w-3.5" />
                          IG
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="mt-12 flex flex-col items-center gap-3">
              {hasMore ? (
                <button
                  type="button"
                  onClick={() => fetchBoard(page + 1, true)}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-8 py-3.5 text-sm font-extrabold text-[#111318] shadow-sm hover:bg-[#08275E] hover:text-white hover:border-[#08275E] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memuat fess...
                    </>
                  ) : (
                    <span>Muat Fess Lainnya ↓</span>
                  )}
                </button>
              ) : (
                <p className="text-xs font-bold text-stone-400">
                  Menampilkan semua {total} fess yang sudah tayang
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Zoom Lightbox Modal */}
      {zoomedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          onClick={() => setZoomedItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Detail fess"
        >
          <div
            className="relative w-full max-w-md rounded-[30px] bg-white overflow-hidden shadow-2xl border border-white/20 animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#08275E]/10 px-3 py-0.5 text-xs font-extrabold text-[#08275E]">
                  {zoomedItem.category}
                </span>
                <span className="text-xs font-semibold text-stone-400">
                  •{" "}
                  {formatRelativeTime(
                    zoomedItem.publishedAt || zoomedItem.createdAt
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setZoomedItem(null)}
                className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-[#111318] cursor-pointer"
                aria-label="Tutup tampilan perbesar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Slide Display */}
            <div className="relative">
              <FessSlideCard
                text={zoomedItem.slides[zoomSlideIndex] || ""}
                slideIndex={zoomSlideIndex}
                totalSlides={zoomedItem.slides.length}
                category={zoomedItem.category}
                fromText={zoomedItem.fromText}
                toText={zoomedItem.toText}
                theme={zoomedItem.theme}
              />

              {zoomedItem.slides.length > 1 && (
                <>
                  {zoomSlideIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => setZoomSlideIndex((i) => i - 1)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/65 text-white hover:bg-slate-950/85 cursor-pointer"
                      aria-label="Slide sebelumnya"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  )}
                  {zoomSlideIndex < zoomedItem.slides.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setZoomSlideIndex((i) => i + 1)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/65 text-white hover:bg-slate-950/85 cursor-pointer"
                      aria-label="Slide berikutnya"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-4 py-3.5 bg-[#F7F5F0] border-t border-stone-200/70">
              {zoomedItem.slides.length > 1 ? (
                <div className="flex items-center gap-1.5">
                  {zoomedItem.slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setZoomSlideIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === zoomSlideIndex
                          ? "w-5 bg-[#08275E]"
                          : "w-2 bg-stone-300"
                      }`}
                      aria-label={`Pilih slide ${idx + 1}`}
                    />
                  ))}
                </div>
              ) : (
                <span className="text-xs font-semibold text-stone-500">
                  Tema {zoomedItem.theme === "HITAM" ? "Hitam" : "Putih"}
                </span>
              )}

              {zoomedItem.igPermalink && (
                <a
                  href={zoomedItem.igPermalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#08275E] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#111318] transition-colors"
                >
                  Lihat di Instagram
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
