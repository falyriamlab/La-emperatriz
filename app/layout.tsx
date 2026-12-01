import type { Metadata } from "next";
import localFont from "next/font/local";
import { Newsreader } from "next/font/google";
import es from "@/lib/i18n/es.json";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import "./globals.css";

const aileron = localFont({
  src: [
    { path: "./fonts/aileron/Aileron-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/aileron/Aileron-Italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/aileron/Aileron-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/aileron/Aileron-SemiBoldItalic.woff2", weight: "600", style: "italic" },
    { path: "./fonts/aileron/Aileron-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/aileron/Aileron-BoldItalic.woff2", weight: "700", style: "italic" },
    { path: "./fonts/aileron/Aileron-ExtraBold.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-aileron",
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["600"],
  style: ["italic"],
});

// Search-result texts live in the dictionaries (meta.*). The site has one URL
// per page for both languages and the first render is Spanish, so the static
// metadata is Spanish; meta.* in pt.json keeps the Portuguese copy ready.
export const metadata: Metadata = {
  title: es.meta.home.title,
  description: es.meta.home.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the inline script below adds the "js" class
    // to <html> before React hydrates, so its className legitimately differs
    // from the server HTML (this only silences <html>'s own attributes).
    <html
      lang="es"
      className={`${aileron.variable} ${newsreader.variable} motion-safe:scroll-smooth antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before first paint. Entrance animations, collapsed FAQ
            answers and clamped testimonials are only hidden under ".js" (the
            js: variant in globals.css), so with JavaScript off all content
            stays visible. Safety net: if React hasn't hydrated within 4 s
            (bundle blocked or very slow), "no-hydrate" turns those hidden
            states off for the rest of the visit. LanguageProvider sets
            data-hydrated once React is running. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(d.dataset.hydrated!=='true')d.classList.add('no-hydrate')},4000)})()",
          }}
        />
      </head>
      <body className="min-h-screen bg-crema text-negro font-sans">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
