import type { Metadata } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import { RailEntranceOnce } from "@/components/shell/rail-entrance-once";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["latin", "arabic"],
  weight: ["300", "400", "500", "600"],
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600"],
  // Match the design: glyphs Plex lacks (e.g. ↗) fall back to system-ui, not an Arial metric clone.
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Bunyan",
  description: "Plan and control your villa build.",
};

const themeScript = `try{if(localStorage.getItem("bunyan-theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

// The side rail's entrance plays once per tab. Once it has played (see RailEntranceOnce),
// mark the page before first paint so reloads and later pages don't replay it.
const railScript = `try{if(sessionStorage.getItem("bunyan-rail-seen"))document.documentElement.dataset.rail="seen"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${alexandria.variable} ${plexArabic.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved theme before first paint so dark screens don't flash light. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: railScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <RailEntranceOnce />
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
