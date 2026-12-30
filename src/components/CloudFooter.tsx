"use client";

import React from "react";
import {
  ArrowUpRight,
  Briefcase,
  FileText,
  Github,
  Linkedin,
  Mail,
  Phone,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { GardenBed } from "./GardenBed";
import { InteractiveCloudCanvas } from "./InteractiveCloudCanvas";

interface FooterLink {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  external?: boolean;
}

const FOOTER_LINKS: FooterLink[] = [
  { label: "Email", href: `mailto:${PROFILE.email}`, icon: Mail },
  { label: "LinkedIn", href: PROFILE.linkedin, icon: Linkedin, external: true },
  { label: "GitHub", href: PROFILE.github, icon: Github, external: true },
  { label: "Projects", href: "#projects", icon: FileText },
  { label: "Experience", href: "#experience", icon: Briefcase },
  { label: "Phone", href: `tel:${PROFILE.phone.replace(/\s+/g, "")}`, icon: Phone },
];

/**
 * Geometric rounded-square monogram mark ("SK") styled to match
 * the 64×64px open-corner monomark aesthetic.
 */
function MonogramMark() {
  return (
    <svg
      viewBox="0 0 188 188"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      aria-label="SK monogram"
    >
      {/* Open-corner rounded frame */}
      <path
        d="M150 22H52C35.4315 22 22 35.4315 22 52V136C22 152.569 35.4315 166 52 166H136C152.569 166 166 152.569 166 136V90"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Stylized "S" + "K" geometric strokes */}
      <path
        d="M90 66C78 58 60 60 58 73C56 86 76 89 82 100C88 112 75 126 57 120"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M108 62V124M135 66L108 93L136 124"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloudFooter() {
  return (
    <div className="relative -mt-6 w-full overflow-hidden bg-[#08090b] pb-32 pt-24">
      {/* Real-time interactive WebGL moving clouds with pointer reflection */}
      <InteractiveCloudCanvas />

      {/* Exact multi-stop dark scrim gradient matching nathancheng.work */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, #00000080 0%, #0000007e 8.5%, #0000007b 17%, #00000075 25.5%, #0000006b 34%, #00000058 42.5%, #00000046 51%, #0000003b 59.5%, #00000036 68%, #00000034 76.5%, #00000033 85%)",
        }}
      />

      {/* Grass, clover and wildflowers growing along the very bottom of the page */}
      <GardenBed />

      <footer className="relative mx-auto flex min-h-[60svh] w-full max-w-5xl flex-col px-4 md:px-8">
        {/* Top 4-column grid matching exact layout proportions */}
        <div className="flex flex-wrap items-center justify-between gap-8 sm:grid sm:grid-cols-4 sm:items-start sm:gap-12">
          {/* Left column (spans 2 tracks) */}
          <div aria-label="Contact information" className="grow space-y-2 sm:col-span-2">
            <h2 className="text-2xl font-bold leading-8 tracking-normal text-[#fffbf5cc]">
              {PROFILE.name}
            </h2>
            <p className="text-[15px] leading-relaxed text-[#fffbf5ad]">
              Reach out at{" "}
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-block w-fit border-b border-[#fffbf526] leading-[1.3] text-[#fffbf5cc] transition-[color,border-bottom-color] duration-250 ease-in-out hover:border-emerald-400 hover:text-emerald-400"
              >
                {PROFILE.email}
              </a>
            </p>
          </div>

          {/* Right column monogram (ordered last into col 4) */}
          <span className="block w-16 shrink-0 justify-self-end text-[#cfccc6] sm:order-last">
            <MonogramMark />
          </span>

          {/* Middle column vertical link stack (col 3) */}
          <div aria-label="Footer external links" className="contents">
            <div className="flex w-full flex-col gap-3 text-lg leading-7 font-normal tabular-nums sm:w-auto">
              {FOOTER_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <div key={link.label}>
                    <span className="inline-flex items-center gap-1">
                      <Icon
                        className="mr-0.5 h-[14px] w-[14px] shrink-0 text-[#cfccc6]"
                        strokeWidth={2}
                      />
                      <a
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noreferrer" : undefined}
                        className="text-[#fffbf5cc] underline decoration-[#fffbf51a] underline-offset-4 transition-colors duration-200 hover:text-[#fffbf5a3] hover:decoration-[#fffbf5cc]"
                      >
                        {link.label}
                      </a>
                      <ArrowUpRight
                        className="h-3 w-3 shrink-0 text-[#cfccc6]"
                        strokeWidth={2}
                      />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom copyright block */}
        <div
          aria-label="Copyright information"
          className="mt-auto pt-16 text-[14.4px] leading-relaxed text-[#fffbf599]"
        >
          <p>All content © 2026 {PROFILE.name} unless noted otherwise.</p>
          <p>Built with Next.js · Designed for production deployment on Vercel.</p>
        </div>
      </footer>
    </div>
  );
}
