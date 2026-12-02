
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowUpLeft,
  Check,
  Sparkles,
} from 'lucide-react'

function Hero() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.language.startsWith('ar')

  const DirectionArrow = isArabic ? ArrowLeft : ArrowRight
  const ExternalArrow = isArabic ? ArrowUpLeft : ArrowUpRight

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-[#F7F9FC] px-5 pb-24 pt-20 sm:px-8 lg:pb-32 lg:pt-28"
    >
      {/* Fond décoratif */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#00BDF2]/10 blur-[100px]" />

      <div className="pointer-events-none absolute -bottom-48 -left-40 h-[500px] w-[500px] rounded-full bg-[#0866E9]/10 blur-[100px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2 lg:gap-14">

        {/* Partie textuelle */}
        <div className="relative z-10">

          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#0866E9]/10 bg-white px-4 py-2 text-sm font-semibold text-[#0866E9] shadow-sm">
            <Sparkles size={16} />
            <span>{t('hero.badge')}</span>
          </div>

          {/* Titre */}
          <h1 className="max-w-2xl text-4xl font-black leading-[1.2] tracking-tight text-[#071B49] sm:text-5xl lg:text-[62px]">
            {t('hero.title')}

            <span className="mt-2 block bg-gradient-to-r from-[#0866E9] to-[#00BDF2] bg-clip-text text-transparent">
              {t('hero.titleAccent')}
            </span>

            <span className="mt-2 block">
              {t('hero.titleEnd')}
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            {t('hero.description')}
          </p>

          {/* Actions */}
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap">

            {/* Accès à l'inscription */}
            <Link
              to="/inscription"
              className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-[#0866E9] px-7 py-4 font-bold text-white shadow-xl shadow-[#0866E9]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#0756C7]"
            >
              {t('hero.cta')}

              <DirectionArrow
                size={20}
                className={`transition-transform duration-300 ${
                  isArabic
                    ? 'group-hover:-translate-x-1'
                    : 'group-hover:translate-x-1'
                }`}
              />
            </Link>

            {/* Accès aux fonctionnalités */}
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-7 py-4 font-bold text-[#071B49] transition duration-300 hover:border-[#0866E9] hover:text-[#0866E9]"
            >
              {t('hero.secondary')}
              <ExternalArrow size={19} />
            </a>

          </div>

          {/* Avantage de l'essai */}
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Check size={13} />
              </span>

              {t('hero.note')}
            </div>
          </div>

          {/* Ligne décorative */}
          <div className="mt-12 h-1 w-24 rounded-full bg-gradient-to-r from-[#0866E9] to-[#00BDF2]" />

        </div>

        {/* Illustration */}
        <div className="relative mx-auto w-full max-w-[650px]">

          {/* Halo */}
          <div className="pointer-events-none absolute inset-10 rounded-full bg-[#0866E9]/10 blur-[80px]" />

          {/* Image principale */}
          <div className="relative z-10 overflow-hidden rounded-[2rem] border border-white/70 bg-white/50 p-2 shadow-2xl shadow-[#071B49]/10 backdrop-blur-sm sm:p-3">
            <img
              src="/images/hero-nexaerp.png"
              alt="Illustration de présentation du logiciel NexaERP"
              fetchPriority="high"
              decoding="async"
              className="block h-auto w-full rounded-[1.5rem] object-contain"
            />
          </div>

          {/* Décorations */}
          <div className="pointer-events-none absolute -right-5 -top-5 h-24 w-24 rounded-3xl bg-[#00BDF2]/10 blur-2xl" />

          <div className="pointer-events-none absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-[#0866E9]/10 blur-3xl" />

        </div>

      </div>
    </section>
  )
}

export default Hero
