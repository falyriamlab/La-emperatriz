"use client";

import { CTAButton } from "@/components/CTAButton";
import { DecorativeSvg } from "@/components/decorative/DecorativeSvg";
import { ChevronDown } from "@/components/icons/ChevronDown";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { FOCUS_RING_ON_DARK } from "@/components/form/fields";

export function Hero() {
  const { t } = useLanguage();

  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-morado-oscuro px-6 py-16"
    >
      <DecorativeSvg
        src="/elements/stamp.svg"
        width={447}
        height={447}
        className="absolute -top-48 -right-48 z-0 hidden opacity-[0.15] sm:block lg:-top-64 lg:-right-64"
        imgClassName="h-[24rem] w-auto lg:h-[32rem]"
      />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center text-center">
        <div className="motion-safe:[animation:hero-rise_0.5s_ease-out_both] inline-flex items-center gap-2 rounded-full border border-crema/25 bg-crema/10 px-4 py-2 text-sm font-semibold text-crema backdrop-blur-sm">
          {t.hero.badge}
        </div>

        {/* Brand name on its own line in the display serif; the promise below
            stays bold sans. One h1 so the name is part of the page heading. */}
        <h1 className="motion-safe:[animation:hero-rise_0.5s_ease-out_0.1s_both] mt-6 tracking-tight text-crema">
          <span className="block font-display text-5xl leading-none font-semibold italic max-[359px]:text-4xl sm:text-7xl md:text-8xl">
            {t.hero.brand}
          </span>
          <span className="sr-only">. </span>
          <span className="mt-4 block text-5xl leading-[0.95] font-bold max-[359px]:text-4xl sm:text-6xl md:text-7xl">
            {t.hero.title}
          </span>
        </h1>

        <p className="motion-safe:[animation:hero-rise_0.5s_ease-out_0.2s_both] mt-6 max-w-2xl text-lg text-crema/85 italic sm:text-xl">
          {t.hero.subtitle}
        </p>

        <div className="motion-safe:[animation:hero-rise_0.5s_ease-out_0.3s_both] mt-10 flex flex-col items-center gap-4">
          <CTAButton surface="dark" href="#inversion">
            {t.hero.ctaPrimary}
          </CTAButton>
          <a
            href="#como-funciona"
            className={`-my-3 inline-flex items-center gap-1.5 py-3 text-sm font-semibold text-crema/85 underline-offset-4 transition-colors hover:text-crema hover:underline ${FOCUS_RING_ON_DARK}`}
          >
            {t.hero.ctaSecondary}
            <ChevronDown className="h-[1em] w-[1em]" />
          </a>
        </div>
      </div>
    </section>
  );
}
