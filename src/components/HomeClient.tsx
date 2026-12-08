"use client";

import React, { useState } from "react";
import { Navbar } from "./Navbar";
import { HeroAndHowItWorks } from "./HeroAndHowItWorks";
import { FessComposer } from "./FessComposer";
import { FessBoard } from "./FessBoard";
import { FaqAndFooter } from "./FaqAndFooter";
import { TermsModal } from "./TermsModal";

export function HomeClient() {
  const [termsOpen, setTermsOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroAndHowItWorks />
        <FessComposer onOpenTerms={() => setTermsOpen(true)} />
        <FessBoard />
        <FaqAndFooter onOpenTerms={() => setTermsOpen(true)} />
      </main>
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </div>
  );
}
