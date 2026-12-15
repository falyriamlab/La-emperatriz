import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { CreamosJuntasForm } from "@/components/creamos-juntas/CreamosJuntasForm";
import es from "@/lib/i18n/es.json";

// Not linked from anywhere and not listed in the sitemap, and search engines
// are asked not to index it yet. To open it to search later: remove `robots`
// here, add it to app/sitemap.ts and link it from the site.
export const metadata: Metadata = {
  title: es.meta.creamosJuntas.title,
  description: es.meta.creamosJuntas.description,
  robots: { index: false, follow: false },
};

// No header on purpose (the language switch is inside the form card).
export default function CreamosJuntasPage() {
  return (
    <>
      <main id="contenido" className="focus:outline-none">
        <CreamosJuntasForm />
      </main>
      <Footer />
    </>
  );
}
