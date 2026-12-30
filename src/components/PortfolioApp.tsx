"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  CASE_STUDIES,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  SKILL_GROUPS,
  type CaseStudy,
} from "@/data/portfolio";
import { DitherHeader } from "./DitherHeader";
import { CloudFooter } from "./CloudFooter";
import { CaseStudyDrawer } from "./CaseStudyDrawer";

function SectionHeading({
  index,
  title,
  meta,
}: {
  index: string;
  title: string;
  meta: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-t border-[var(--line-strong)] pt-4">
      <div className="flex items-baseline gap-3">
        <span className="font-mono-tabular text-[11px] tracking-[0.04em] text-[var(--accent)]">
          {index}
        </span>
        <h2 className="font-serif-display text-[30px] leading-none tracking-[-0.01em] text-[var(--ink)] sm:text-[34px]">
          {title}
        </h2>
      </div>
      <span className="hidden shrink-0 font-mono-tabular text-[11px] text-[var(--ink-muted)] sm:block">
        {meta}
      </span>
    </div>
  );
}

export function PortfolioApp() {
  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Main sheet with rounded bottom corners overlapping the cloudscape footer */}
      <div className="relative z-10 rounded-b-[24px] bg-[var(--bg)] blueprint-canvas shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        <DitherHeader onCopyEmail={handleCopyEmail} copied={copied} />

        <main className="relative z-20 mx-auto max-w-4xl px-5 pb-24 pt-10 sm:px-8 sm:pt-12">
          {/* Proof strip */}
          <motion.section
            aria-label="Selected outcomes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {PROFILE.metrics.map((m) => (
                <div key={m.label} className="flex flex-col-reverse">
                  <dt className="mt-1.5 text-[12px] text-[var(--ink-secondary)]">
                    {m.label}
                  </dt>
                  <dd className="font-mono-tabular text-[26px] font-medium leading-none tracking-tight text-[var(--ink)] sm:text-[30px]">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.section>

          {/* 01 — EXPERIENCE */}
          <section id="experience" className="scroll-mt-24 pt-20 sm:pt-24">
            <SectionHeading
              index="01"
              title="Experience"
              meta="Where I've shipped AI"
            />

            <div className="mt-9">
              {EXPERIENCE.map((exp, i) => (
                <article
                  key={exp.company}
                  className={`grid gap-x-8 gap-y-3 sm:grid-cols-[160px_1fr] ${
                    i > 0
                      ? "mt-9 border-t border-[var(--line)] pt-9"
                      : ""
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-medium leading-snug text-[var(--ink)]">
                      {exp.company}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                      {exp.period}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[var(--ink)]">
                      {exp.role}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {exp.summary}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {exp.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex gap-3 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[9px] h-[3px] w-[3px] shrink-0 rounded-full bg-[var(--accent)]"
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 02 — SELECTED PROJECTS */}
          <section id="projects" className="scroll-mt-24 pt-20 sm:pt-24">
            <SectionHeading
              index="02"
              title="Selected Projects"
              meta="Voice · RAG · MCP · Automation"
            />

            <div className="mt-4 divide-y divide-[var(--line)]">
              {CASE_STUDIES.map((study) => (
                <article
                  key={study.id}
                  onClick={() => setActiveStudy(study)}
                  className="group relative -mx-4 grid cursor-pointer grid-cols-1 gap-x-6 gap-y-3 rounded-xl px-4 py-6 transition-colors hover:bg-[var(--ink)]/[0.035] sm:grid-cols-[40px_1fr]"
                >
                  <span
                    aria-hidden="true"
                    className="hidden pt-1 font-mono-tabular text-[11px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent)] sm:block"
                  >
                    {study.fig}
                  </span>

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--ink)] sm:text-[19px]">
                          {study.title}
                        </h3>
                        <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                          {study.category} · {study.context}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                        {study.proof}
                      </span>
                    </div>

                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {study.summary}
                    </p>

                    {/* Compact architecture flow */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono-tabular text-[11px]">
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

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                      <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                        {study.stack.join(" · ")}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--ink)]">
                        Read case study
                        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`Read case study: ${study.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveStudy(study);
                    }}
                    className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  />
                </article>
              ))}
            </div>
          </section>

          {/* 03 — SKILLS */}
          <section id="skills" className="scroll-mt-24 pt-20 sm:pt-24">
            <SectionHeading
              index="03"
              title="Skills"
              meta="Tools I reach for"
            />

            <dl className="mt-8 border-t border-[var(--line)]">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.label}
                  className="grid gap-x-8 gap-y-1.5 border-b border-[var(--line)] py-4 sm:grid-cols-[180px_1fr]"
                >
                  <dt className="pt-0.5 font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                    {group.label}
                  </dt>
                  <dd className="text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {group.items.map((item, i) => (
                      <React.Fragment key={item}>
                        {i > 0 && (
                          <span aria-hidden="true" className="mx-1.5 text-[var(--ink-muted)]">
                            ·
                          </span>
                        )}
                        <span>{item}</span>
                      </React.Fragment>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* 04 — EDUCATION & CERTIFICATIONS */}
          <section id="education" className="scroll-mt-24 pt-20 sm:pt-24">
            <SectionHeading
              index="04"
              title="Education & Certifications"
              meta="Foundation & credentials"
            />

            <div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2">
              <div>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Education
                </h3>
                <p className="mt-3 text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  {EDUCATION.degree}
                </p>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  {EDUCATION.school}
                </p>
                <p className="mt-3 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                  {EDUCATION.period} · CGPA {EDUCATION.cgpa}
                </p>
                <p className="mt-5 border-l-2 border-[var(--accent-border)] pl-3 text-[13px] text-[var(--ink-secondary)]">
                  {EDUCATION.practice}
                </p>
              </div>

              <div>
                <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Certifications
                </h3>
                <ul className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                  {EDUCATION.certifications.map((c) => (
                    <li
                      key={c.name}
                      className="flex items-baseline justify-between gap-4 py-3.5"
                    >
                      <span className="text-[14px] text-[var(--ink)]">{c.name}</span>
                      {c.issuer && (
                        <span className="shrink-0 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                          {c.issuer}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>
      </div>

      <CloudFooter />

      <CaseStudyDrawer study={activeStudy} onClose={() => setActiveStudy(null)} />
    </div>
  );
}
