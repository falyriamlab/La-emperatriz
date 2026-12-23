"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { MdCardGiftcard, MdCheck } from "react-icons/md";
import { CTAButton } from "@/components/CTAButton";
import { DecorativeSvg } from "@/components/decorative/DecorativeSvg";
import {
  describedBy,
  EMAIL_RE,
  ErrorMessage,
  FOCUS_RING,
  HINT_CLASS,
  isValidPhone,
  LABEL_CLASS,
  PrivacyInfo,
  textInputClass,
} from "@/components/form/fields";
import { ChevronDown } from "@/components/icons/ChevronDown";
import { LanguageToggle } from "@/components/LanguageToggle";
import {
  AGES,
  BUDGETS,
  COUNTRIES,
  CREAMOS_JUNTAS_VIDEO_URL,
  GENDERS,
  MODALITIES,
  SECTORS,
  SENSITIVE_TOOLS,
  SPACES,
  TOPICS,
  WHATSAPP_COMMUNITY_LINK,
  type AgeKey,
  type BudgetKey,
  type CountryKey,
  type GenderKey,
  type ModalityKey,
  type SectorKey,
  type SensitiveToolKey,
  type SpaceKey,
  type TopicKey,
} from "@/lib/creamosJuntas";
import { BASE_PATH } from "@/lib/basePath";
import { LEGAL } from "@/lib/legal";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { submitCreamosJuntas } from "@/lib/leads";

const TEXT_MAX_LENGTH = 200;

type Values = {
  name: string;
  email: string;
  phone: string;
  country: CountryKey | "";
  age: AgeKey | "";
  gender: GenderKey | "";
  sector: SectorKey | "";
  sectorOther: string;
  spaces: SpaceKey[];
  spacesOther: string;
  topics: TopicKey[];
  topicsOther: string;
  modality: ModalityKey | "";
  budget: BudgetKey | "";
  sensitive: "si" | "no" | "";
  sensitiveTools: SensitiveToolKey[];
  sensitiveToolsOther: string;
  consent: boolean;
};

type Field = keyof Values;
// Stored as dictionary keys so switching ES↔PT re-translates messages on screen.
type ErrorKey = "required" | "choose" | "chooseAtLeastOne" | "email" | "phone" | "consent";
type Errors = Partial<Record<Field, ErrorKey>>;
type Status = "idle" | "sending" | "error";

const INITIAL_VALUES: Values = {
  name: "",
  email: "",
  phone: "",
  country: "",
  age: "",
  gender: "",
  sector: "",
  sectorOther: "",
  spaces: [],
  spacesOther: "",
  topics: [],
  topicsOther: "",
  modality: "",
  budget: "",
  sensitive: "",
  sensitiveTools: [],
  sensitiveToolsOther: "",
  consent: false,
};

// DOM order — the first invalid one in this list receives focus on submit.
const FIELD_ORDER: Field[] = [
  "name",
  "email",
  "phone",
  "country",
  "age",
  "gender",
  "sector",
  "sectorOther",
  "spaces",
  "spacesOther",
  "topicsOther",
  "modality",
  "sensitive",
  "sensitiveToolsOther",
  "consent",
];

function validate(field: Field, v: Values): ErrorKey | undefined {
  switch (field) {
    case "name":
      return v.name.trim() ? undefined : "required";
    case "email":
      if (!v.email.trim()) return "required";
      return EMAIL_RE.test(v.email.trim()) ? undefined : "email";
    case "phone":
      if (!v.phone.trim()) return "required";
      return isValidPhone(v.phone.trim()) ? undefined : "phone";
    case "country":
    case "age":
    case "gender":
    case "sector":
    case "modality":
    case "sensitive":
      return v[field] ? undefined : "choose";
    case "sectorOther":
      return v.sector === "otro" && !v.sectorOther.trim() ? "required" : undefined;
    case "spaces":
      return v.spaces.length ? undefined : "chooseAtLeastOne";
    case "spacesOther":
      return v.spaces.includes("otro") && !v.spacesOther.trim() ? "required" : undefined;
    case "topicsOther":
      return v.topics.includes("otro") && !v.topicsOther.trim() ? "required" : undefined;
    case "sensitiveToolsOther":
      return v.sensitive === "si" && v.sensitiveTools.includes("otro") && !v.sensitiveToolsOther.trim()
        ? "required"
        : undefined;
    case "consent":
      return v.consent ? undefined : "consent";
    default:
      return undefined;
  }
}

function validateAll(values: Values): Errors {
  const errors: Errors = {};
  for (const field of FIELD_ORDER) {
    const error = validate(field, values);
    if (error) errors[field] = error;
  }
  return errors;
}

function toggle<T>(list: T[], item: T, on: boolean): T[] {
  const without = list.filter((x) => x !== item);
  return on ? [...without, item] : without;
}

export function CreamosJuntasForm() {
  const { t, language } = useLanguage();
  const m = t.creamosJuntas;
  const errorCopy = t.contactForm.errors;
  const uid = useId();
  const id = (part: string) => `${uid}-${part}`;

  const [values, setValues] = useState<Values>(INITIAL_VALUES);
  const [consentAt, setConsentAt] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [done, setDone] = useState(false);

  // Synchronous guard against double submit (the disabled button only takes
  // effect after a re-render).
  const submittingRef = useRef(false);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const thanksTitleRef = useRef<HTMLHeadingElement>(null);
  const submitErrorRef = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Partial<Record<Field, HTMLElement | null>>>({});

  useEffect(() => {
    if (!done) return;
    // The thank-you step replaces the form: bring its top into view and move
    // focus to its title so screen readers announce it.
    cardRef.current?.scrollIntoView({ block: "start" });
    thanksTitleRef.current?.focus({ preventScroll: true });
  }, [done]);

  useEffect(() => {
    // The button is disabled while sending, so focus falls back to <body>;
    // if the send fails, bring it to the message.
    if (status === "error") submitErrorRef.current?.focus();
  }, [status]);

  const hasErrors = FIELD_ORDER.some((field) => errors[field]);

  function errorText(key: ErrorKey) {
    return errorCopy[key];
  }

  function setFieldError(field: Field, nextValues: Values) {
    setErrors((prev) => ({ ...prev, [field]: validate(field, nextValues) }));
  }

  function update<K extends Field>(field: K, value: Values[K]) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    // Re-validate live only the fields already flagged (a change in one can
    // fix another, e.g. leaving "Otro"), so messages clear as soon as they are
    // fixed — new errors wait for blur/submit.
    setErrors((prev) => {
      const next: Errors = {};
      for (const f of FIELD_ORDER) {
        if (!prev[f]) continue;
        const error = validate(f, nextValues);
        if (error) next[f] = error;
      }
      return next;
    });
  }

  function focusField(field: Field) {
    const el = fieldRefs.current[field];
    if (!el) return;
    // Centered so nothing sticky covers it.
    el.scrollIntoView({ block: "center" });
    el.focus({ preventScroll: true });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    // Honeypot filled → a bot. Pretend it worked, send nothing.
    if (honeypotRef.current?.value) {
      setDone(true);
      return;
    }

    const nextErrors = validateAll(values);
    setErrors(nextErrors);
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      setShowSummary(true);
      focusField(firstInvalid);
      return;
    }
    setShowSummary(false);

    submittingRef.current = true;
    setStatus("sending");
    const now = new Date().toISOString();
    const wantsTools = values.sensitive === "si";
    const result = await submitCreamosJuntas({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      country: values.country as CountryKey,
      age: values.age as AgeKey,
      gender: values.gender as GenderKey,
      sector: values.sector as SectorKey,
      sectorOther: values.sector === "otro" ? values.sectorOther.trim() : "",
      spaces: values.spaces,
      spacesOther: values.spaces.includes("otro") ? values.spacesOther.trim() : "",
      topics: values.topics,
      topicsOther: values.topics.includes("otro") ? values.topicsOther.trim() : "",
      modality: values.modality as ModalityKey,
      budget: values.budget,
      wantsSensitiveTools: wantsTools,
      sensitiveTools: wantsTools ? values.sensitiveTools : [],
      sensitiveToolsOther:
        wantsTools && values.sensitiveTools.includes("otro") ? values.sensitiveToolsOther.trim() : "",
      language,
      consent: true,
      consentAt: consentAt ?? now,
      pageUrl: window.location.href,
      submittedAt: now,
    });
    submittingRef.current = false;
    if (result.ok) {
      setStatus("idle");
      setDone(true);
    } else {
      setStatus("error");
    }
  }

  function fieldProps(field: Field, required: boolean, hintId?: string) {
    const error = errors[field];
    return {
      id: id(field),
      name: field,
      onBlur: () => setFieldError(field, values),
      "aria-required": required ? (true as const) : undefined,
      "aria-invalid": error ? (true as const) : undefined,
      "aria-describedby": describedBy(hintId, error && id(`${field}-error`)),
    };
  }

  function renderError(field: Field) {
    const error = errors[field];
    return error && <ErrorMessage id={id(`${field}-error`)}>{errorText(error)}</ErrorMessage>;
  }

  /** Visible asterisk for sighted users; screen readers get "(obligatorio)". */
  function requiredMark() {
    return (
      <>
        <span aria-hidden="true"> *</span>
        <span className="sr-only"> ({m.required})</span>
      </>
    );
  }

  function renderTextInput(
    field: "name" | "email" | "phone" | "sectorOther" | "spacesOther" | "topicsOther" | "sensitiveToolsOther",
    copy: { label: string; placeholder: string; hint?: string },
    options: { required: boolean; type?: "text"; autoComplete?: string; inputMode?: "email" | "tel" | "text" },
  ) {
    const hintId = copy.hint ? id(`${field}-hint`) : undefined;
    return (
      <div>
        <label htmlFor={id(field)} className={LABEL_CLASS}>
          {copy.label}
          {options.required && requiredMark()}
        </label>
        <input
          ref={(el) => {
            fieldRefs.current[field] = el;
          }}
          {...fieldProps(field, options.required, hintId)}
          type="text"
          autoComplete={options.autoComplete ?? "off"}
          inputMode={options.inputMode}
          maxLength={TEXT_MAX_LENGTH}
          value={values[field]}
          placeholder={copy.placeholder}
          onChange={(e) => update(field, e.target.value)}
          className={`mt-2 ${textInputClass(Boolean(errors[field]))}`}
        />
        {copy.hint && (
          <p id={hintId} className={HINT_CLASS}>
            {copy.hint}
          </p>
        )}
        {renderError(field)}
      </div>
    );
  }

  function renderSelect<K extends string>(
    field: "country" | "age" | "gender" | "sector" | "modality" | "budget",
    copy: { label: string; placeholder: string },
    keys: readonly K[],
    labels: Record<string, string>,
    autoComplete?: string,
    required = true,
  ) {
    const value = values[field];
    return (
      <div>
        <label htmlFor={id(field)} className={LABEL_CLASS}>
          {copy.label}
          {required && requiredMark()}
        </label>
        <div className="relative mt-2">
          <select
            ref={(el) => {
              fieldRefs.current[field] = el;
            }}
            {...fieldProps(field, required)}
            autoComplete={autoComplete}
            value={value}
            onChange={(e) => update(field, e.target.value as Values[typeof field])}
            // Same box as the text inputs, with the brand chevron instead of
            // the native arrow (same pattern as the other forms' selects).
            className={`${textInputClass(Boolean(errors[field]), !value)} cursor-pointer appearance-none pr-12`}
          >
            <option value="" disabled>
              {copy.placeholder}
            </option>
            {keys.map((key) => (
              <option key={key} value={key} className="text-negro">
                {labels[key]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-morado-oscuro" />
        </div>
        {renderError(field)}
      </div>
    );
  }

  /** Multi-select group of checkboxes, with its "Otro" text field when picked. */
  function renderCheckGroup<K extends string>(
    field: "spaces" | "topics" | "sensitiveTools",
    otherField: "spacesOther" | "topicsOther" | "sensitiveToolsOther",
    copy: { label: string; hint: string },
    otherCopy: { label: string; placeholder: string },
    keys: readonly K[],
    labels: Record<string, string>,
    required: boolean,
  ) {
    const selected = values[field] as string[];
    const hintId = id(`${field}-hint`);
    const errorId = id(`${field}-error`);
    const error = errors[field];
    return (
      <fieldset
        className="min-w-0"
        aria-describedby={describedBy(hintId, error && errorId)}
        aria-invalid={error ? true : undefined}
      >
        <legend className={LABEL_CLASS}>
          {copy.label}
          {required && requiredMark()}
        </legend>
        <p id={hintId} className={HINT_CLASS}>
          {copy.hint}
        </p>
        <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {keys.map((key, index) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
              <input
                ref={
                  index === 0
                    ? (el) => {
                        fieldRefs.current[field] = el;
                      }
                    : undefined
                }
                type="checkbox"
                name={field}
                value={key}
                checked={selected.includes(key)}
                onChange={(e) =>
                  update(field, toggle(selected, key, e.target.checked) as Values[typeof field])
                }
                className={`h-5 w-5 flex-none cursor-pointer accent-morado-oscuro ${FOCUS_RING}`}
              />
              <span className="text-sm text-negro/80">{labels[key]}</span>
            </label>
          ))}
        </div>
        {renderError(field)}
        {selected.includes("otro") && (
          <div className="mt-3">
            {renderTextInput(otherField, otherCopy, { required: true })}
          </div>
        )}
      </fieldset>
    );
  }

  function renderSensitiveField() {
    const copy = m.fields.sensitive;
    const error = errors.sensitive;
    const errorId = id("sensitive-error");
    return (
      <fieldset className="min-w-0" aria-describedby={error ? errorId : undefined} aria-invalid={error ? true : undefined}>
        <legend className={LABEL_CLASS}>
          {copy.label}
          {requiredMark()}
        </legend>
        <div className="mt-2 flex flex-wrap gap-x-8">
          {(["si", "no"] as const).map((key, index) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                ref={
                  index === 0
                    ? (el) => {
                        fieldRefs.current.sensitive = el;
                      }
                    : undefined
                }
                type="radio"
                name="sensitive"
                value={key}
                checked={values.sensitive === key}
                onChange={() => update("sensitive", key)}
                className={`h-5 w-5 flex-none cursor-pointer accent-morado-oscuro ${FOCUS_RING}`}
              />
              <span className="text-sm text-negro/80">{key === "si" ? copy.yes : copy.no}</span>
            </label>
          ))}
        </div>
        {renderError("sensitive")}
      </fieldset>
    );
  }

  const steps = [m.steps.data, m.steps.thanks];
  const currentStep = done ? 1 : 0;
  const sending = status === "sending";
  const firstName = values.name.trim().split(/\s+/)[0] ?? "";

  return (
    <>
      <section className="relative overflow-hidden bg-morado-oscuro px-6 pt-16 pb-44 sm:pt-24 sm:pb-52">
        <DecorativeSvg
          src="/elements/stamp.svg"
          width={447}
          height={447}
          className="absolute -top-40 -right-40 hidden opacity-[0.15] sm:block lg:-top-52 lg:-right-52"
          imgClassName="h-[22rem] w-auto lg:h-[28rem]"
        />
        <DecorativeSvg
          src="/elements/star-ellipse.svg"
          width={500}
          height={587}
          className="absolute -bottom-24 -left-24 hidden opacity-[0.12] md:block"
          imgClassName="h-[20rem] w-auto"
        />

        <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="motion-safe:[animation:hero-rise_0.5s_ease-out_both] inline-flex items-center rounded-full border border-crema/25 bg-crema/10 px-4 py-2 text-sm font-semibold tracking-[0.2em] text-crema uppercase backdrop-blur-sm">
            {m.badge}
          </p>
          <h1 className="motion-safe:[animation:hero-rise_0.5s_ease-out_0.1s_both] mt-6 text-5xl leading-[0.95] font-bold tracking-tight text-crema max-[359px]:text-4xl sm:text-6xl md:text-7xl">
            <span className="block font-display font-semibold italic">{m.title[0]}</span>
            <span className="block">{m.title[1]}</span>
          </h1>
          <p className="motion-safe:[animation:hero-rise_0.5s_ease-out_0.2s_both] mt-6 max-w-xl text-lg text-crema/85 italic sm:text-xl">
            {m.subtitle}
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-20 sm:pb-28">
        <div
          ref={cardRef}
          // Pulled up over the purple band; scroll-mt keeps the card's top in
          // view when the thank-you step scrolls it into view.
          className="motion-safe:[animation:hero-rise_0.5s_ease-out_0.3s_both] relative mx-auto -mt-32 max-w-2xl scroll-mt-6 rounded-3xl bg-white p-6 shadow-[0_24px_60px_-24px_rgba(107,57,140,0.35)] sm:-mt-40 sm:p-10"
        >
          {/* This page has no header, so the language switch lives here. */}
          <div className="mb-6 flex justify-end">
            <LanguageToggle />
          </div>

          <ol aria-label={m.steps.label} className="flex items-center gap-1.5 min-[375px]:gap-3">
            {steps.map((label, index) => {
              const completed = index < currentStep;
              const current = index === currentStep;
              return (
                <li
                  key={label}
                  aria-current={current ? "step" : undefined}
                  className="flex flex-1 items-center gap-1.5 last:flex-none min-[375px]:gap-3"
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-sm font-bold min-[375px]:h-9 min-[375px]:w-9 motion-safe:transition-colors motion-safe:duration-300 ${
                      completed || current
                        ? "bg-morado-oscuro text-crema"
                        : "border-[1.5px] border-lila text-lila"
                    }`}
                  >
                    {completed ? <MdCheck className="h-5 w-5" /> : index + 1}
                  </span>
                  <span
                    className={`text-sm font-bold min-[375px]:whitespace-nowrap ${current ? "text-morado-oscuro" : completed ? "text-morado-oscuro/80" : "text-negro/60"}`}
                  >
                    {label}
                    {completed && <span className="sr-only"> ({m.steps.done})</span>}
                  </span>
                  {index < steps.length - 1 && (
                    <span aria-hidden="true" className="h-0.5 flex-1 overflow-hidden rounded-full bg-lila/25 max-[374px]:min-w-3">
                      <span
                        className={`block h-full origin-left bg-morado-oscuro motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out ${
                          completed ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          {done ? (
            <div className="mt-10 text-center">
              <h2
                ref={thanksTitleRef}
                tabIndex={-1}
                // Focus target for the announcement, not a control: no ring.
                className="font-display text-3xl font-semibold text-morado-oscuro italic focus:outline-none sm:text-4xl"
              >
                {m.thanks.title.replace("{name}", firstName)}
              </h2>
              <p className="mx-auto mt-4 max-w-md text-lg text-negro/80">{m.thanks.body}</p>

              {/* Video path lives in lib/creamosJuntas.ts; empty → notice. */}
              <div className="mt-8 overflow-hidden rounded-2xl bg-lila/10">
                {CREAMOS_JUNTAS_VIDEO_URL ? (
                  // Own file: no third party. Nothing downloads until play
                  // (preload metadata); #t=0.1 shows a first frame on iOS.
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    src={`${BASE_PATH}${CREAMOS_JUNTAS_VIDEO_URL}#t=0.1`}
                    aria-label={m.thanks.videoTitle}
                    className="aspect-video w-full bg-negro"
                  >
                    {m.thanks.videoFallback}
                  </video>
                ) : (
                  <div className="flex aspect-video items-center justify-center px-6 text-center text-base text-negro/75">
                    {m.thanks.videoPlaceholder}
                  </div>
                )}
              </div>

              <div className="mt-6 rounded-2xl border border-lila/40 bg-lila/10 p-6 text-left">
                <h3 className="flex items-center gap-3 text-lg font-bold text-morado-oscuro">
                  <MdCardGiftcard aria-hidden="true" className="h-6 w-6 flex-none" />
                  {m.thanks.giftTitle}
                </h3>
                <p className="mt-2 text-base text-negro/80">{m.thanks.giftBody}</p>
              </div>

              <CTAButton
                href={WHATSAPP_COMMUNITY_LINK}
                target="_blank"
                rel="noopener noreferrer"
                surface="light"
                className="mt-8 w-full sm:w-auto"
              >
                {m.thanks.cta}
                <span className="sr-only"> ({m.thanks.newTab})</span>
              </CTAButton>
              <p className="mt-4 text-sm text-negro/70">{m.thanks.note}</p>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="relative mt-10">
              <h2 className="font-display text-3xl font-semibold text-morado-oscuro italic sm:text-4xl">
                {m.formTitle}
              </h2>
              <p className="mt-2 text-base text-negro/75">{m.formSubtitle}</p>

              <div className="mt-8 grid gap-6">
                {renderTextInput("name", m.fields.name, { required: true, autoComplete: "name" })}
                {renderTextInput("email", m.fields.email, { required: true, autoComplete: "email", inputMode: "email" })}
                {renderTextInput("phone", m.fields.phone, { required: true, autoComplete: "tel", inputMode: "tel" })}
                {renderSelect("country", m.fields.country, COUNTRIES, m.options.countries, "country-name")}
                {renderSelect("age", m.fields.age, AGES, m.options.ages)}
                {renderSelect("gender", m.fields.gender, GENDERS, m.options.genders)}
                {renderSelect("sector", m.fields.sector, SECTORS, m.options.sectors)}
                {values.sector === "otro" &&
                  renderTextInput("sectorOther", m.fields.sectorOther, { required: true })}
                {renderCheckGroup(
                  "spaces",
                  "spacesOther",
                  m.fields.spaces,
                  m.fields.spacesOther,
                  SPACES,
                  m.options.spaces,
                  true,
                )}
                {renderCheckGroup(
                  "topics",
                  "topicsOther",
                  m.fields.topics,
                  m.fields.topicsOther,
                  TOPICS,
                  m.options.topics,
                  false,
                )}
                {renderSelect("modality", m.fields.modality, MODALITIES, m.options.modalities)}
                {renderSelect("budget", m.fields.budget, BUDGETS, m.options.budgets, undefined, false)}
                {renderSensitiveField()}
                {values.sensitive === "si" &&
                  renderCheckGroup(
                    "sensitiveTools",
                    "sensitiveToolsOther",
                    m.fields.sensitiveWhich,
                    m.fields.sensitiveOther,
                    SENSITIVE_TOOLS,
                    m.options.sensitive,
                    false,
                  )}

                <div>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3">
                    <input
                      ref={(el) => {
                        fieldRefs.current.consent = el;
                      }}
                      type="checkbox"
                      name="consent"
                      checked={values.consent}
                      onChange={(e) => {
                        update("consent", e.target.checked);
                        setConsentAt(e.target.checked ? new Date().toISOString() : null);
                      }}
                      onBlur={() => setFieldError("consent", values)}
                      aria-required="true"
                      aria-invalid={errors.consent ? true : undefined}
                      aria-describedby={describedBy(errors.consent && id("consent-error"), id("privacy-summary"))}
                      className={`mt-0.5 h-5 w-5 flex-none cursor-pointer accent-morado-oscuro ${FOCUS_RING}`}
                    />
                    <span className="text-sm text-negro/80">
                      {m.consent}
                      {requiredMark()}
                      {LEGAL.privacy && (
                        <>
                          {" "}
                          <a
                            href={LEGAL.privacy}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`font-bold text-morado-oscuro underline underline-offset-2 hover:decoration-coral ${FOCUS_RING}`}
                          >
                            {t.contactForm.consent.linkLabel}
                          </a>
                        </>
                      )}
                    </span>
                  </label>
                  {renderError("consent")}
                  <PrivacyInfo
                    summaryId={id("privacy-summary")}
                    summary={m.privacySummary}
                    more={m.privacyMore}
                    notice={m.privacyNotice}
                  />
                </div>
              </div>

              {/* Honeypot: invisible to people and assistive tech, bots fill it. */}
              <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
                <input ref={honeypotRef} type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>

              <div className="mt-8">
                {/* Always mounted (so updates are announced); empty, it adds no gap. */}
                <div aria-live="polite" className="mb-4 empty:mb-0">
                  {showSummary && hasErrors ? (
                    <ErrorMessage id={id("summary")}>{errorCopy.summary}</ErrorMessage>
                  ) : status === "error" ? (
                    <ErrorMessage id={id("submit-error")} focusRef={submitErrorRef}>
                      {errorCopy.submit}
                    </ErrorMessage>
                  ) : null}
                </div>

                <CTAButton type="submit" surface="light" disabled={sending} className="w-full">
                  {sending ? m.sending : m.submit}
                </CTAButton>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
