"use client";

import React, { useEffect } from "react";
import { ShieldCheck, X } from "lucide-react";

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
}

export function TermsModal({ open, onClose }: TermsModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200 flex flex-col animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="terms-modal-title"
                className="text-lg font-extrabold text-slate-900"
              >
                Syarat &amp; Ketentuan uinpomenfess
              </h3>
              <p className="text-xs text-slate-500">
                Terakhir diperbarui: 2026 • Platform Menfess UIN Ponorogo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label="Tutup modal Syarat dan Ketentuan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5 text-sm text-slate-600 leading-relaxed">
          <p>
            Dengan mengirimkan pesan melalui <strong>uinpomenfess</strong>, kamu
            menyatakan telah membaca, memahami, dan menyetujui seluruh aturan
            berikut demi menjaga ruang bercerita mahasiswa UIN Ponorogo tetap
            aman, sehat, dan nyaman untuk semua.
          </p>

          <section className="space-y-2">
            <h4 className="font-bold text-slate-900">
              1. Anonimitas &amp; Privasi Pengirim
            </h4>
            <p>
              uinpomenfess tidak memerlukan akun, login, nama, atau email. Kami
              tidak menyimpan alamat IP asli kamu di database. Sistem hanya
              menyimpan nilai hash sementara (satu arah) selama 1 jam untuk
              keperluan pembatasan spam (maksimal 3 fess per jam).
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-bold text-slate-900">
              2. Konten yang Dilarang Keras
            </h4>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Doxing &amp; Pelanggaran Privasi:</strong> Menyebutkan
                nama lengkap disertai alamat rumah/kos spesifik, NIM, NIK, nomor
                HP/WhatsApp, plat nomor, atau informasi pribadi sensitif milik
                orang lain tanpa izin.
              </li>
              <li>
                <strong>SARA &amp; Ujaran Kebencian:</strong> Menghina,
                memprovokasi, atau mendiskriminasi suku, agama, ras, golongan,
                maupun kelompok tertentu.
              </li>
              <li>
                <strong>Ancaman &amp; Perundungan Berat:</strong> Intimidasi,
                fitnah keji, ancaman kekerasan, atau konten yang mendorong
                tindakan melukai diri sendiri.
              </li>
              <li>
                <strong>Konten Vulgar &amp; Pornografi:</strong> Kata-kata
                kasar/kotor berat, pelecehan seksual, maupun promosi konten
                dewasa.
              </li>
              <li>
                <strong>Spam, Link &amp; Promosi Ilegal:</strong> Tautan
                eksternal (URL, domain, shortlink, wa.me), nomor telepon, judi
                online, pinjol ilegal, atau spam berulang.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="font-bold text-slate-900">
              3. Sistem Filter Otomatis
            </h4>
            <p>
              Setiap fess diperiksa secara otomatis oleh filter sistem dari
              spam, tautan, nomor HP, konten vulgar, dan pelanggaran aturan
              komunitas sebelum masuk antrean publish Instagram.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-bold text-slate-900">
              4. Prosedur Takedown / Penghapusan Postingan
            </h4>
            <p>
              Apabila terdapat postingan di Instagram{" "}
              <strong>@uinpomenfess</strong> atau di Papan Pengumuman yang
              merugikan, melanggar privasi, atau keliru lolos filter, silakan
              ajukan permohonan penghapusan (takedown) melalui DM Instagram{" "}
              <a
                href="https://instagram.com/uinpomenfess"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-600 underline"
              >
                @uinpomenfess
              </a>{" "}
              atau email ke{" "}
              <a
                href="mailto:admin@uinpomenfess.my.id"
                className="font-semibold text-sky-600 underline"
              >
                admin@uinpomenfess.my.id
              </a>{" "}
              dengan menyertakan tangkapan layar atau tautan postingan terkait.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-bold text-slate-900">
              5. Tanggung Jawab Pengguna
            </h4>
            <p>
              Seluruh isi pesan sepenuhnya menjadi tanggung jawab pengirim.
              Pengelola uinpomenfess adalah penyedia platform otomatis
              independen mahasiswa dan bukan merupakan kanal resmi lembaga
              rektorat UIN Ponorogo.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Saya Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
