import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowUpLeft,
} from 'lucide-react'

function Hero() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.language === 'ar'

  const DirectionArrow = isArabic ? ArrowLeft : ArrowRight
  const ExternalArrow = isArabic ? ArrowUpLeft : ArrowUpRight

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-[#F7F9FC] px-5 pb-20 pt-16 lg:px-8 lg:pb-28 lg:pt-24"
    >
      {/* Décorations */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#00BDF2]/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#0866E9]/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-10">

        {/* Présentation */}
        <div className="relative z-10">

          {/* Badge */}
          <div className="mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-[#0866E9]/15 bg-white px-4 py-2 text-sm font-semibold text-[#0866E9] shadow-sm">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#00BDF2]" />
            {t('hero.badge')}
          </div>

          {/* Titre */}
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-[#071B49] sm:text-5xl lg:text-6xl">
            {t('hero.title')}{' '}

            <span className="bg-gradient-to-r from-[#0866E9] to-[#00BDF2] bg-clip-text text-transparent">
              {t('hero.titleAccent')}
            </span>{' '}

            {t('hero.titleEnd')}
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            {t('hero.description')}
          </p>

          {/* Boutons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">

            <a
              href="/register"
              className="inline-flex items-center gap-3 rounded-xl bg-[#0866E9] px-6 py-4 font-semibold text-white shadow-lg shadow-[#0866E9]/20 transition hover:-translate-y-1 hover:bg-[#0756C7]"
            >
              {t('hero.cta')}
              <DirectionArrow size={19} />
            </a>

            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-[#071B49]/15 bg-white px-6 py-4 font-semibold text-[#071B49] transition hover:border-[#0866E9] hover:text-[#0866E9]"
            >
              {t('hero.secondary')}
              <ExternalArrow size={18} />
            </a>

          </div>

          {/* Essai gratuit */}
          <div className="mt-7 inline-flex items-center gap-3 rounded-xl border border-emerald-100 bg-white px-4 py-3 shadow-sm">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-600">
              ✓
            </span>

            <span className="text-sm font-medium text-slate-600">
              {t('hero.note')}
            </span>
          </div>

        </div>

        {/* Illustration téléphone NexaERP */}
        <div className="relative mx-auto w-full max-w-[620px]">

          {/* Lumière décorative */}
          <div className="pointer-events-none absolute inset-8 rounded-full bg-[#0866E9]/15 blur-3xl" />

          {/* Image de présentation */}
         <div className="relative rounded-3xl">
  <img
    src="/images/hero-nexaerp.png"
    alt="Présentation de NexaERP"
    className="block h-auto w-full rounded-3xl object-contain"
  />
</div>
          {/* Décoration */}
          <div className="pointer-events-none absolute -bottom-5 -left-3 -z-0 h-20 w-20 rounded-2xl bg-[#00BDF2]/20 blur-xl" />

          <div className="pointer-events-none absolute -right-3 -top-5 -z-0 h-24 w-24 rounded-full bg-[#0866E9]/15 blur-2xl" />

        </div>

      </div>
    </section>
  )
}

export default Hero