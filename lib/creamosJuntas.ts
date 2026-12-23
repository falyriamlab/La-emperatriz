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

export const AGES = ["25_35", "36_45", "46_55", "otro"] as const;

export const GENDERS = ["femenino", "masculino", "no_binario", "prefiero_no_decirlo"] as const;

export const BUDGETS = ["menos_50", "50_100", "100_200", "mas_200"] as const;

export const MODALITIES = ["presencial", "virtual", "mixta", "indiferente"] as const;

export const SENSITIVE_TOOLS = [
  "meditaciones", "escucha", "manifestacion", "escritura", "respiracion",
  "palabra", "paisajes", "otro",
] as const;

export type CountryKey = (typeof COUNTRIES)[number];
export type SectorKey = (typeof SECTORS)[number];
export type SpaceKey = (typeof SPACES)[number];
export type TopicKey = (typeof TOPICS)[number];
export type AgeKey = (typeof AGES)[number];
export type GenderKey = (typeof GENDERS)[number];
export type BudgetKey = (typeof BUDGETS)[number];
export type ModalityKey = (typeof MODALITIES)[number];
export type SensitiveToolKey = (typeof SENSITIVE_TOOLS)[number];

/**
 * Welcome video, served from public/video (no third party). Spanish audio, no
 * captions yet. An empty path shows a notice instead of the player.
 */
export const CREAMOS_JUNTAS_VIDEO_URL = "/video/puente-feliz-2027.mp4";
// Community of /creamos-juntas (its own, different from /masterclass).
export const WHATSAPP_COMMUNITY_LINK = "https://chat.whatsapp.com/H4bXofG02KwFhyqw6oxql2";
