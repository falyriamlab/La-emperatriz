// Option keys of the /creamos-juntas form. The key is what gets submitted
// (stable, readable in the sheet); the visible label always comes from the
// dictionaries (creamosJuntas.options.*), in the same order as these lists.

export const COUNTRIES = [
  "argentina", "bolivia", "brasil", "chile", "colombia", "costa_rica", "cuba", "ecuador",
  "el_salvador", "espana", "guatemala", "honduras", "mexico", "nicaragua", "panama",
  "paraguay", "peru", "portugal", "puerto_rico", "republica_dominicana", "uruguay",
  "venezuela", "otro",
] as const;

export const SECTORS = [
  "escenicas", "musica", "visuales", "literatura", "audiovisual", "diseno",
  "artesania", "patrimonio", "gestion", "otro",
] as const;

export const SPACES = [
  "talleres", "masterclass", "mentorias", "cursos", "asesorias", "circulos",
  "laboratorios", "clinicas", "networking", "residencias", "otro",
] as const;

export const TOPICS = [
  "financiacion", "sostenibilidad", "diseno_proyectos", "patrocinios", "circulacion",
  "puesta_en_marcha", "otro",
] as const;

export const MODALITIES = ["presencial", "virtual", "mixta", "indiferente"] as const;

export const SENSITIVE_TOOLS = [
  "meditaciones", "escucha", "manifestacion", "escritura", "respiracion",
  "palabra", "paisajes", "otro",
] as const;

export type CountryKey = (typeof COUNTRIES)[number];
export type SectorKey = (typeof SECTORS)[number];
export type SpaceKey = (typeof SPACES)[number];
export type TopicKey = (typeof TOPICS)[number];
export type ModalityKey = (typeof MODALITIES)[number];
export type SensitiveToolKey = (typeof SENSITIVE_TOOLS)[number];

/** Placeholders until the final assets exist. An empty video URL shows a notice instead of an iframe. */
export const CREAMOS_JUNTAS_VIDEO_URL = "";
// Same community as /masterclass (confirmed).
export const WHATSAPP_COMMUNITY_LINK =
  "https://chat.whatsapp.com/IeIknGwPnWvIMaRxUNDhLz?s=cl&p=a&iam=2";
