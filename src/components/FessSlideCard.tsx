"use client";

import React from "react";
import type { AutoTheme } from "@/lib/types";
import { UinpoLogoMark } from "./UinpoLogoMark";

interface FessSlideCardProps {
  text: string;
  slideIndex: number;
  totalSlides: number;
  category: string;
  fromText?: string | null;
  toText?: string | null;
  theme: AutoTheme;
  compact?: boolean;
}

function getPreviewFontSizeClass(text: string, compact?: boolean): string {
  const len = text.trim().length;
  if (compact) {
    if (len <= 70) return "text-sm leading-snug";
    if (len <= 160) return "text-xs leading-relaxed";
    return "text-[11px] leading-relaxed";
  }
  if (len <= 65)
    return "text-[22px] sm:text-2xl leading-[1.34] tracking-[-0.015em]";
  if (len <= 145)
    return "text-lg sm:text-[20px] leading-[1.42] tracking-[-0.01em]";
  if (len <= 255) return "text-[15px] sm:text-base leading-[1.5]";
  return "text-[13.5px] sm:text-sm leading-[1.52]";
}

export function FessSlideCard({
  text,
  slideIndex,
  totalSlides,
  category,
  fromText,
  toText,
  theme,
  compact = false,
}: FessSlideCardProps) {
  const isDark = theme === "HITAM";
  const hasFromTo = Boolean(fromText?.trim() || toText?.trim());
  const displayText =
    text.trim().length > 0
      ? text
      : "Tulis curhatan, salam, atau info kampusmu di sini... Tema otomatis bergantian Hitam dan Putih!";
  const isPlaceholder = text.trim().length === 0;

  return (
    <div
      style={{
        backgroundColor: isDark ? "#0B0D12" : "#F3F5F9",
      }}
      className={`relative aspect-[4/5] w-full overflow-hidden flex flex-col justify-between select-none transition-colors duration-300 ${
        compact ? "p-3.5" : "p-5 sm:p-6"
      }`}
    >
      {/* Subtle brand accent glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full blur-3xl ${
          isDark ? "bg-[#FFC20E]/12" : "bg-[#08275E]/8"
        }`}
      />

      {/* Top Bar: Official Logo + Handle + Slide Counter (NO TICKET) */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex shrink-0 items-center justify-center rounded-xl border ${
              compact ? "h-8 w-8 p-1" : "h-10 w-10 p-1.5"
            } ${
              isDark
                ? "bg-white/6 border-white/15"
                : "bg-white border-slate-200 shadow-2xs"
            }`}
          >
            <UinpoLogoMark
              size={compact ? 22 : 28}
              variant={isDark ? "dark" : "light"}
            />
          </div>
          <div className="min-w-0 leading-tight">
            <p
              className={`font-extrabold tracking-tight truncate ${
                compact ? "text-[11px]" : "text-xs sm:text-sm"
              } ${isDark ? "text-white" : "text-[#08275E]"}`}
            >
              @uinpomenfess
            </p>
            <p
              className={`font-semibold truncate ${
                compact ? "text-[9px]" : "text-[10px]"
              } ${isDark ? "text-slate-400" : "text-slate-500"}`}
            >
              UIN Ponorogo • Anonim
            </p>
          </div>
        </div>

        {totalSlides > 1 && (
          <span
            className={`shrink-0 rounded-full font-bold ${
              compact ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-1 text-[11px]"
            } ${
              isDark
                ? "bg-[#FFC20E] text-[#0B0D12]"
                : "bg-[#08275E] text-white"
            }`}
          >
            {slideIndex + 1}/{totalSlides}
          </span>
        )}
      </div>

      {/* Main Message Card */}
      <div
        className={`relative z-10 flex-1 flex flex-col justify-between border transition-colors duration-300 ${
          compact ? "my-2.5 p-3 rounded-2xl" : "my-4 p-4 sm:p-5 rounded-[24px]"
        } ${
          isDark
            ? "bg-[#141821] border-white/12 text-white shadow-2xl shadow-black/40"
            : "bg-white border-slate-200/90 text-[#0B1220] shadow-xl shadow-slate-900/5"
        }`}
      >
        {/* Header: Category + From/To */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full font-bold ${
                compact ? "px-2 py-0.5 text-[9px]" : "px-3 py-1 text-[11px]"
              } ${
                isDark
                  ? "bg-[#FFC20E]/15 text-[#FFC20E]"
                  : "bg-[#08275E]/8 text-[#08275E]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isDark ? "bg-[#FFC20E]" : "bg-[#FFC20E]"
                }`}
              />
              {category}
            </span>
            <span
              className={`font-extrabold uppercase tracking-[0.14em] ${
                compact ? "text-[8px]" : "text-[9.5px]"
              } ${isDark ? "text-slate-500" : "text-slate-400"}`}
            >
              UINPO MENFESS
            </span>
          </div>

          {hasFromTo && (
            <div
              className={`rounded-xl space-y-0.5 border ${
                compact ? "px-2 py-1.5 text-[10px]" : "px-3 py-2 text-xs"
              } ${
                isDark
                  ? "bg-white/5 border-white/10 text-slate-100"
                  : "bg-slate-50 border-slate-200/70 text-slate-800"
              }`}
            >
              {toText?.trim() && (
                <p className="truncate">
                  <span
                    className={`font-extrabold ${
                      isDark ? "text-[#FFC20E]" : "text-[#08275E]"
                    }`}
                  >
                    To:{" "}
                  </span>
                  <span className="font-semibold">{toText.trim()}</span>
                </p>
              )}
              {fromText?.trim() && (
                <p className="truncate">
                  <span
                    className={`font-extrabold ${
                      isDark ? "text-[#FFC20E]" : "text-[#08275E]"
                    }`}
                  >
                    From:{" "}
                  </span>
                  <span className="font-semibold">{fromText.trim()}</span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Body Text */}
        <div className="flex-1 flex items-center py-3 overflow-hidden">
          <p
            className={`w-full whitespace-pre-wrap break-words font-semibold ${getPreviewFontSizeClass(
              displayText,
              compact
            )} ${isPlaceholder ? "opacity-45 italic" : ""}`}
          >
            {displayText}
          </p>
        </div>

        {/* Inner Footer */}
        <div
          className={`flex items-center justify-between pt-2.5 border-t ${
            isDark ? "border-white/10" : "border-slate-100"
          }`}
        >
          <span
            className={`font-semibold truncate ${
              compact ? "text-[9px]" : "text-[10px] sm:text-[11px]"
            } ${isDark ? "text-slate-400" : "text-slate-500"}`}
          >
            Menfess Anonim
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-extrabold shrink-0 ${
              compact ? "text-[9px]" : "text-[10px] sm:text-[11px]"
            } ${isDark ? "text-[#FFC20E]" : "text-[#08275E]"}`}
          >
            {totalSlides > 1 && slideIndex < totalSlides - 1 ? (
              "Geser >>"
            ) : (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFC20E]" />
                UIN Ponorogo
              </>
            )}
          </span>
        </div>
      </div>

      {/* Bottom Watermark */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`font-semibold ${
            compact ? "text-[9px]" : "text-[11px]"
          } ${isDark ? "text-slate-400" : "text-slate-500"}`}
        >
          #menfess #uinpomenfess
        </span>
        <span
          className={`font-bold ${compact ? "text-[9px]" : "text-[11px]"} ${
            isDark ? "text-white" : "text-[#08275E]"
          }`}
        >
          Tanpa nama • Tanpa jejak
        </span>
      </div>
    </div>
  );
}
