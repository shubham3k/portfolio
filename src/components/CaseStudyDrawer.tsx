"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import type { CaseStudy } from "@/data/portfolio";

interface CaseStudyDrawerProps {
  study: CaseStudy | null;
  onClose: () => void;
}

export function CaseStudyDrawer({ study, onClose }: CaseStudyDrawerProps) {
  useEffect(() => {
    if (!study) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [study, onClose]);

  return (
    <AnimatePresence>
      {study && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-xl flex-col border-l border-[var(--line)] bg-[var(--bg)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-6 py-5 sm:px-8">
              <div>
                <div className="flex items-center gap-2 font-mono-tabular text-[11px] tracking-[0.04em] text-[var(--ink-muted)]">
                  <span className="text-[var(--accent)]">CASE {study.fig}</span>
                  <span aria-hidden="true">·</span>
                  <span>{study.category}</span>
                </div>
                <h2
                  id="case-study-title"
                  className="font-serif-display mt-2 text-[28px] leading-none tracking-[-0.01em] text-[var(--ink)] sm:text-[32px]"
                >
                  {study.title}
                </h2>
                <p className="mt-2 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                  {study.context} · {study.period}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="drawer-scroll flex-1 space-y-7 overflow-y-auto px-6 py-7 sm:px-8">
              <p className="text-[15px] leading-relaxed text-[var(--ink)]">
                {study.summary}
              </p>

              {/* Outcomes */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--line)] py-5 sm:grid-cols-4">
                {study.outcomes.map((o) => (
                  <div key={o.label} className="flex flex-col-reverse">
                    <span className="mt-1.5 text-[11px] leading-snug text-[var(--ink-muted)]">
                      {o.label}
                    </span>
                    <span className="font-mono-tabular text-[17px] font-medium leading-none tracking-tight text-[var(--ink)]">
                      {o.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Pipeline */}
              <section>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Pipeline
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1.5 font-mono-tabular text-[11px]">
                  {study.pipeline.map((step, idx) => (
                    <React.Fragment key={step}>
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-[var(--accent)]">
                          →
                        </span>
                      )}
                      <span className="text-[var(--ink-secondary)]">{step}</span>
                    </React.Fragment>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Problem
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {study.problem}
                </p>
              </section>

              <section>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Approach
                </h3>
                <ol className="mt-3 space-y-3">
                  {study.approach.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[var(--ink-secondary)]"
                    >
                      <span className="mt-0.5 font-mono-tabular text-[11px] text-[var(--accent)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {study.caveat && (
                <p className="border-l-2 border-[var(--accent-border)] pl-3.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  <span className="font-mono-tabular mr-1.5 text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
                    Note
                  </span>
                  {study.caveat}
                </p>
              )}

              <section>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Stack
                </h3>
                <p className="mt-2.5 font-mono-tabular text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                  {study.stack.join(" · ")}
                </p>
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
