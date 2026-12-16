// /creamos-juntas branch of Code.gs ("form": "creamos-juntas" → sheet "Creamos juntas").
import { test } from "node:test";
import assert from "node:assert/strict";
import { CODE_GS, load, read } from "./harness.mjs";

const CJ = "Creamos juntas";
const MC = "Masterclass";
const LEADS = "Leads";
const base = {
  form: "creamos-juntas",
  name: "Ana Pérez",
  email: "ana@example.com",
  phone: "+34 600 000 000",
  country: "espana",
  age: "36_45",
  gender: "femenino",
  sector: "musica",
  sectorOther: "",
  spaces: ["talleres", "mentorias"],
  spacesOther: "",
  topics: ["financiacion", "circulacion"],
  topicsOther: "",
  modality: "mixta",
  budget: "50_100",
  wantsSensitiveTools: true,
  sensitiveTools: ["meditaciones", "escritura"],
  sensitiveToolsOther: "",
  language: "es",
  consent: true,
  consentAt: "2026-12-15T10:00:00Z",
  pageUrl: "https://laemperatriz-somospuentecultural.com/creamos-juntas",
  submittedAt: "2026-12-15T10:00:05Z",
};
const withChanges = (changes) => ({ ...base, ...changes });
const evalConst = (name) => Function(`return ${CODE_GS.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\n\\}|\\[[\\s\\S]*?\\]);`))[1]}`)();
const columns = [...evalConst("CREAMOS_JUNTAS_COLUMNS")];

function accepted(body, { notifyEmail = "" } = {}) {
  const s = load({ notifyEmail });
  const r = s.post(body);
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(s.rowsOf(CJ).length, 1, "one row in Creamos juntas");
  assert.equal(s.rowsOf(LEADS).length, 0, "nothing in Leads");
  assert.equal(s.rowsOf(MC).length, 0, "nothing in Masterclass");
  return s;
}
function rejected(body, error) {
  const s = load();
  assert.deepEqual(s.post(body), { ok: false, error });
  assert.equal(s.rowsOf(CJ).length, 0, "no row written");
}

// ── Hoja y etiquetas ───────────────────────────────────────────────────────
test("válido → hoja Creamos juntas con sus columnas y en ese orden; las otras hojas intactas", () => {
  const s = accepted(base);
  assert.deepEqual([...s.headerOf(CJ)], columns);
  assert.equal(s.cell(CJ, "name"), "Ana Pérez");
  assert.equal(s.cell(CJ, "consent"), true);
  assert.ok(s.cell(CJ, "receivedAt"), "receivedAt lo pone el servidor");
});
test("las claves se guardan como etiquetas en español", () => {
  const s = accepted(base);
  assert.equal(s.cell(CJ, "country"), "España");
  assert.equal(s.cell(CJ, "sector"), "Música");
  assert.equal(s.cell(CJ, "modality"), "Mixta");
  assert.equal(s.cell(CJ, "spaces"), "Talleres, Mentorías");
  assert.equal(s.cell(CJ, "wantsSensitiveTools"), "Sí");
  assert.equal(s.cell(CJ, "sensitiveTools"), "Meditaciones guiadas, Escritura y diario creativo");
});
test("la etiqueta no depende del idioma de la interfaz (PT guarda lo mismo)", () => {
  const s = accepted(withChanges({ language: "pt" }));
  assert.equal(s.cell(CJ, "country"), "España");
  assert.equal(s.cell(CJ, "language"), "pt");
});
test("duplicados en las listas se quitan", () => {
  const s = accepted(withChanges({ spaces: ["cursos", "cursos", "talleres"] }));
  assert.equal(s.cell(CJ, "spaces"), "Cursos, Talleres");
});

// ── Campos "Otro" ──────────────────────────────────────────────────────────
test("sector Otro con texto → se guarda", () => {
  const s = accepted(withChanges({ sector: "otro", sectorOther: "  Danza butoh " }));
  assert.equal(s.cell(CJ, "sector"), "Otro");
  assert.equal(s.cell(CJ, "sectorOther"), "Danza butoh");
});
test("sector Otro sin texto → invalid_sector_other", () => rejected(withChanges({ sector: "otro", sectorOther: " " }), "invalid_sector_other"));
test("texto de sector sin elegir Otro → se ignora (celda vacía)", () => {
  const s = accepted(withChanges({ sectorOther: "ruido" }));
  assert.equal(s.cell(CJ, "sectorOther"), "");
});
test("espacio Otro con texto → se guarda; sin texto → invalid_spaces_other", () => {
  const s = accepted(withChanges({ spaces: ["talleres", "otro"], spacesOther: "Cine comunitario" }));
  assert.equal(s.cell(CJ, "spacesOther"), "Cine comunitario");
  rejected(withChanges({ spaces: ["otro"], spacesOther: "" }), "invalid_spaces_other");
});
test("herramienta Otro con texto → se guarda; sin texto → invalid_sensitive_tools_other", () => {
  const s = accepted(withChanges({ sensitiveTools: ["otro"], sensitiveToolsOther: "Danza sonora" }));
  assert.equal(s.cell(CJ, "sensitiveToolsOther"), "Danza sonora");
  rejected(withChanges({ sensitiveTools: ["otro"], sensitiveToolsOther: "" }), "invalid_sensitive_tools_other");
});
test("sin herramientas sensibles (No) → celdas vacías aunque llegue algo", () => {
  const s = accepted(withChanges({ wantsSensitiveTools: false, sensitiveTools: ["meditaciones"], sensitiveToolsOther: "x" }));
  assert.equal(s.cell(CJ, "wantsSensitiveTools"), "No");
  assert.equal(s.cell(CJ, "sensitiveTools"), "");
  assert.equal(s.cell(CJ, "sensitiveToolsOther"), "");
});
test("Sí sin elegir ninguna herramienta → válido (como el formulario)", () => {
  const s = accepted(withChanges({ sensitiveTools: [] }));
  assert.equal(s.cell(CJ, "sensitiveTools"), "");
});

// ── Un caso inválido por campo ─────────────────────────────────────────────
test("sin consentimiento → no_consent", () => rejected(withChanges({ consent: false }), "no_consent"));
test("nombre vacío o no texto → invalid_name", () => {
  rejected(withChanges({ name: "  " }), "invalid_name");
  rejected(withChanges({ name: 5 }), "invalid_name");
});
test("país: clave desconocida, vacía, no texto, constructor → invalid_country", () => {
  for (const country of ["narnia", "", 5, "constructor", "__proto__", "España"]) rejected(withChanges({ country }), "invalid_country");
});
test("sector desconocido → invalid_sector", () => rejected(withChanges({ sector: "magia" }), "invalid_sector"));
test("modalidad desconocida → invalid_modality", () => rejected(withChanges({ modality: "holograma" }), "invalid_modality"));
test("espacios: vacío, no lista o clave desconocida → invalid_spaces", () => {
  for (const spaces of [[], "talleres", ["talleres", "yoga"], [5], undefined]) rejected(withChanges({ spaces }), "invalid_spaces");
});
test("wantsSensitiveTools que no es booleano → invalid_sensitive", () => {
  for (const v of ["si", 1, undefined, null]) rejected(withChanges({ wantsSensitiveTools: v }), "invalid_sensitive");
});
test("herramientas: no lista o clave desconocida → invalid_sensitive_tools", () => {
  rejected(withChanges({ sensitiveTools: "meditaciones" }), "invalid_sensitive_tools");
  rejected(withChanges({ sensitiveTools: ["tarot"] }), "invalid_sensitive_tools");
});
test("textos que no son texto → invalid_*_other", () => {
  rejected(withChanges({ sectorOther: 5 }), "invalid_sector_other");
  rejected(withChanges({ spacesOther: {} }), "invalid_spaces_other");
});
// ── Temáticas (opcionales) ─────────────────────────────────────────────────
test("temáticas válidas → se guardan con etiquetas en español", () => {
  const s = accepted(withChanges({ topics: ["patrocinios", "puesta_en_marcha", "patrocinios"] }));
  assert.equal(s.cell(CJ, "topics"), "Búsqueda de patrocinios, Puesta en marcha");
});
test("temáticas vacías o ausentes (formulario anterior) → válido y vacío", () => {
  for (const topics of [[], undefined]) {
    const s = accepted(withChanges({ topics }));
    assert.equal(s.cell(CJ, "topics"), "");
  }
});
test("temática Otra con texto → se guarda; sin texto → invalid_topics_other", () => {
  const s = accepted(withChanges({ topics: ["otro"], topicsOther: "Derechos de autor" }));
  assert.equal(s.cell(CJ, "topics"), "Otra");
  assert.equal(s.cell(CJ, "topicsOther"), "Derechos de autor");
  rejected(withChanges({ topics: ["otro"], topicsOther: "" }), "invalid_topics_other");
});
test("texto de temática sin elegir Otra → se descarta", () => {
  const s = accepted(withChanges({ topics: ["financiacion"], topicsOther: "ignorado" }));
  assert.equal(s.cell(CJ, "topicsOther"), "");
});
test("temáticas: no lista o clave desconocida → invalid_topics", () => {
  for (const topics of ["financiacion", ["yoga"], [5], null]) rejected(withChanges({ topics }), "invalid_topics");
  rejected(withChanges({ topicsOther: {} }), "invalid_topics_other");
});
test("idioma desconocido → invalid_language", () => rejected(withChanges({ language: "fr" }), "invalid_language"));
test("metadatos que no son texto → invalid_metadata", () => rejected(withChanges({ pageUrl: { a: 1 } }), "invalid_metadata"));

// ── Correo y teléfono obligatorios ─────────────────────────────────────────
test("correo y teléfono válidos → se guardan (teléfono con apóstrofo anti-fórmula)", () => {
  const s = accepted(withChanges({ email: " ana@example.com ", phone: " +34 600 000 000 " }));
  assert.equal(s.cell(CJ, "email"), "ana@example.com");
  assert.equal(s.cell(CJ, "phone"), "'+34 600 000 000");
});
test("correo vacío, ausente o inválido → invalid_email", () => {
  for (const email of ["", "   ", undefined, null, "hola", "a@b", 5]) rejected(withChanges({ email }), "invalid_email");
});
test("teléfono vacío, ausente o inválido → invalid_phone", () => {
  for (const phone of ["", "   ", undefined, null, "abc", "12345", "1234567890123456", 5]) rejected(withChanges({ phone }), "invalid_phone");
});

// ── Edad, género e inversión mensual ───────────────────────────────────────
test("edad y género se guardan como etiquetas en español", () => {
  const s = accepted(withChanges({ age: "25_35", gender: "prefiero_no_decirlo" }));
  assert.equal(s.cell(CJ, "age"), "25 - 35");
  assert.equal(s.cell(CJ, "gender"), "Prefiero no decirlo");
});
test("edad o género vacíos o desconocidos → invalid_age / invalid_gender", () => {
  for (const age of ["", undefined, "18_24", 5]) rejected(withChanges({ age }), "invalid_age");
  for (const gender of ["", undefined, "otro", 5]) rejected(withChanges({ gender }), "invalid_gender");
});
test("inversión mensual: etiqueta en español; vacía o ausente → válido; desconocida → invalid_budget", () => {
  assert.equal(accepted(withChanges({ budget: "mas_200" })).cell(CJ, "budget"), "Más de 200 €");
  for (const budget of ["", undefined]) assert.equal(accepted(withChanges({ budget })).cell(CJ, "budget"), "");
  for (const budget of ["gratis", 5, null]) rejected(withChanges({ budget }), "invalid_budget");
});
test("modalidad \"indiferente\" se guarda como Cualquiera", () => {
  assert.equal(accepted(withChanges({ modality: "indiferente" })).cell(CJ, "modality"), "Cualquiera");
});

// ── Seguridad y límites ────────────────────────────────────────────────────
test("apóstrofo anti-fórmula en textos libres", () => {
  const s = accepted(withChanges({ sector: "otro", sectorOther: "=HYPERLINK(\"x\")" }));
  assert.equal(s.cell(CJ, "sectorOther"), "'=HYPERLINK(\"x\")");
});
test("textos libres recortados a 200 como el formulario", () => {
  const s = accepted(withChanges({ sector: "otro", sectorOther: "a".repeat(300) }));
  assert.equal(s.cell(CJ, "sectorOther").length, 200);
});
test("form desconocido sigue rechazado y no escribe en Creamos juntas", () => {
  const s = load();
  assert.deepEqual(s.post({ ...base, form: "Creamos-Juntas" }), { ok: false, error: "invalid_form" });
  assert.equal(s.rowsOf(CJ).length, 0);
});
test("los otros formularios no escriben en Creamos juntas", () => {
  const s = load();
  s.post({ name: "Ana", email: "ana@example.com", phone: "+34 600 000 000", country: "CO", countryName: "Colombia", projectType: ["escritura"], budget: "lt100", language: "es", consent: true });
  assert.equal(s.rowsOf(CJ).length, 0);
});

// ── Aviso por correo ───────────────────────────────────────────────────────
test("aviso a NOTIFY_EMAIL con el asunto propio y la etiqueta, no la clave", () => {
  const s = accepted(base, { notifyEmail: "hola@example.com" });
  assert.equal(s.mails.length, 1);
  assert.equal(s.mails[0].subject, "Nueva respuesta en Creamos juntas: Ana Pérez");
  assert.match(s.mails[0].body, /country: España/);
});
test("comparte el límite de 20 avisos por hora con los otros formularios", () => {
  const s = load({ notifyEmail: "hola@example.com" });
  for (let i = 0; i < 22; i++) assert.equal(s.post(base).ok, true);
  assert.equal(s.rowsOf(CJ).length, 22);
  assert.equal(s.mails.length, 20);
});

// ── Paridad con el sitio ───────────────────────────────────────────────────
const tsList = (name) => [...read("lib/creamosJuntas.ts").match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\] as const;`))[1].matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]);
const es = JSON.parse(read("lib/i18n/es.json")).creamosJuntas.options;
for (const [tsName, gsName, dictName] of [
  ["COUNTRIES", "CJ_COUNTRIES", "countries"],
  ["SECTORS", "CJ_SECTORS", "sectors"],
  ["SPACES", "CJ_SPACES", "spaces"],
  ["TOPICS", "CJ_TOPICS", "topics"],
  ["MODALITIES", "CJ_MODALITIES", "modalities"],
  ["AGES", "CJ_AGES", "ages"],
  ["GENDERS", "CJ_GENDERS", "genders"],
  ["BUDGETS", "CJ_BUDGETS", "budgets"],
  ["SENSITIVE_TOOLS", "CJ_SENSITIVE_TOOLS", "sensitive"],
]) {
  test(`${gsName}: claves iguales a lib/creamosJuntas.ts y etiquetas iguales a es.json`, () => {
    const gs = evalConst(gsName);
    assert.deepEqual(Object.keys(gs), tsList(tsName));
    assert.deepEqual({ ...gs }, es[dictName]);
  });
}
test("CREAMOS_JUNTAS_COLUMNS cubre todos los campos que manda el formulario", () => {
  const sent = Object.keys(base).filter((k) => k !== "form");
  for (const k of sent) assert.ok(columns.includes(k), `falta la columna ${k}`);
  assert.ok(columns.includes("receivedAt"));
});
