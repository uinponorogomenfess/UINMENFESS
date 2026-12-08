"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Instagram,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { FAQ_ITEMS } from "@/lib/types";
import { UinpoLogoMark } from "./UinpoLogoMark";

interface FaqAndFooterProps {
  onOpenTerms: () => void;
}

export function FaqAndFooter({ onOpenTerms }: FaqAndFooterProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      {/* FAQ Section */}
      <section id="faq" className="scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center mb-11">
            <span className="inline-flex items-center rounded-full bg-[#08275E]/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#08275E] mb-3">
              FAQ
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111318]">
              Sering{" "}
              <span className="font-editorial italic font-normal text-[#08275E]">
                Ditanyakan
              </span>
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15px] text-stone-600">
              Semua yang perlu kamu tahu soal privasi, proses publish otomatis,
              dan permintaan takedown.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border bg-white overflow-hidden transition-all ${
                    isOpen
                      ? "border-[#08275E]/30 shadow-md shadow-[#08275E]/5"
                      : "border-stone-200/90 shadow-2xs hover:border-stone-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`font-ticket text-xs font-bold ${
                          isOpen ? "text-[#08275E]" : "text-stone-400"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="text-sm sm:text-[15px] font-extrabold text-[#111318]">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#08275E]" : "text-stone-400"
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 pl-12 text-sm text-stone-600 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark Editorial Footer with Official Logo */}
      <footer className="mt-4 bg-[#0B0D12] text-stone-300 rounded-t-[2.25rem] sm:rounded-t-[3rem]">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-14">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-sm">
              <div className="inline-flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/8 border border-white/15 p-1.5">
                  <UinpoLogoMark size={30} variant="dark" />
                </div>
                <div>
                  <span className="block text-base font-extrabold tracking-tight text-white">
                    uinpomenfess
                  </span>
                  <span className="block text-[11px] font-semibold text-[#FFC20E]">
                    UIN Ponorogo
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
                Ruang bercerita anonim otomatis ke Instagram{" "}
                <strong className="text-white">@uinpomenfess</strong>. Tanpa
                nama, tanpa login, tanpa jejak.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <button
                type="button"
                onClick={onOpenTerms}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-stone-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#FFC20E]" />
                Syarat &amp; Ketentuan
              </button>
              <a
                href="https://instagram.com/uinpomenfess"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-stone-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                <Instagram className="h-3.5 w-3.5 text-pink-400" />
                @uinpomenfess
                <ArrowUpRight className="h-3 w-3 text-stone-500" />
              </a>
              <a
                href="mailto:admin@uinpomenfess.my.id"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-stone-200 hover:bg-white/10 hover:text-white transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[#FFC20E]" />
                admin@uinpomenfess.my.id
              </a>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-400">
            <p className="font-bold text-stone-200">
              © 2026 uinpomenfess ✦ UIN Ponorogo
            </p>
            <p>
              Permintaan takedown:{" "}
              <a
                href="mailto:admin@uinpomenfess.my.id"
                className="text-[#FFC20E] hover:underline"
              >
                admin@uinpomenfess.my.id
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
