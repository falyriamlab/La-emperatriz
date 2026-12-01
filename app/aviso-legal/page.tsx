import type { Metadata } from "next";
import es from "@/lib/i18n/es.json";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: es.meta.avisoLegal.title,
  description: es.meta.avisoLegal.description,
};

export default function AvisoLegalPage() {
  return <LegalPage doc="aviso-legal" />;
}
