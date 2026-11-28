import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shubham Kushwaha — AI Automation Engineer",
  description:
    "Shubham Kushwaha builds LLM-integrated applications, multimodal RAG systems, voice agents, and production AI automation workflows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
