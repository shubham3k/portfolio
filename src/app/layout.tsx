import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shubham Kushwaha — AI Engineer · Agentic Systems & Voice AI",
  description:
    "AI engineer building production voice agents, agentic RAG pipelines, MCP integrations, and GenAI automation.",
  openGraph: {
    title: "Shubham Kushwaha — AI Engineer",
    description:
      "Production LLM systems, agentic workflows, MCP toolchains, and real-time bilingual voice agents.",
    type: "website",
  },
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('sk-theme');
      if (saved === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {
      document.documentElement.classList.add('dark');
    }
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased blueprint-canvas">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
