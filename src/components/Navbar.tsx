"use client";

import React, { useState } from "react";
import { ArrowUpRight, Instagram, Menu, Sparkles, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#buat-fess", label: "Buat Fess" },
  { href: "#papan", label: "Papan" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40 px-3 pt-3 sm:px-6 pointer-events-none">
      <header className="pointer-events-auto mx-auto max-w-6xl rounded-2xl border border-stone-200/85 bg-white/90 backdrop-blur-xl shadow-[0_8px_30px_rgb(17,19,24,0.06)]">
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-5">
          {/* Brand with Official Logo */}
          <a
            href="#"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <img
              src="/logo.svg"
              alt="Logo UINPO MENFESS"
              className="h-11 w-11 object-contain group-hover:scale-105 transition-transform"
            />
            <div className="leading-tight">
              <span className="block text-[15px] font-extrabold tracking-tight text-[#08275E]">
                uinpomenfess
              </span>
              <span className="block text-[10.5px] font-semibold text-stone-500">
                UIN Ponorogo
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav
            className="hidden md:flex items-center gap-0.5 rounded-xl bg-stone-100/80 p-1"
            aria-label="Navigasi utama"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3.5 py-1.5 text-[13px] font-bold text-stone-600 hover:bg-white hover:text-[#08275E] hover:shadow-2xs transition-all"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-2">
            <a
              href="https://instagram.com/uinpomenfess"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:border-stone-300 hover:bg-stone-50 transition-colors"
            >
              <Instagram className="h-3.5 w-3.5 text-pink-600" />
              <span>@uinpomenfess</span>
              <ArrowUpRight className="h-3 w-3 text-stone-400" />
            </a>
            <a
              href="#buat-fess"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#08275E] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0B0D12] transition-colors shadow-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FFC20E]" />
              Kirim Fess
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-xl p-2 text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-stone-200/80 px-4 pb-4 pt-2.5 animate-fade-in-up">
            <nav className="flex flex-col gap-1" aria-label="Navigasi mobile">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-100 hover:text-[#08275E] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 pt-3 border-t border-stone-100 flex items-center gap-2">
              <a
                href="https://instagram.com/uinpomenfess"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-xs font-bold text-stone-700"
              >
                <Instagram className="h-3.5 w-3.5 text-pink-600" />
                @uinpomenfess
              </a>
              <a
                href="#buat-fess"
                onClick={() => setMobileOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#08275E] px-3 py-2.5 text-xs font-extrabold text-white"
              >
                Fess! ↓
              </a>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
