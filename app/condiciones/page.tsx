import type { Metadata } from "next";
import es from "@/lib/i18n/es.json";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: es.meta.condiciones.title,
  description: es.meta.condiciones.description,
};

export default function CondicionesPage() {
  return <LegalPage doc="condiciones" />;
}
