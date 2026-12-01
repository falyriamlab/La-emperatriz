import type { Metadata } from "next";
import es from "@/lib/i18n/es.json";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: es.meta.privacidad.title,
  description: es.meta.privacidad.description,
};

export default function PrivacidadPage() {
  return <LegalPage doc="privacidad" />;
}
