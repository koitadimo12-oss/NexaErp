import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react'

function CTA() {
  const { t, i18n } = useTranslation()
  const isArabic = i18n.language.startsWith('ar')
  const DirectionArrow = isArabic ? ArrowLeft : ArrowRight

  return (
    <section className="relative overflow-hidden px-6 py-24 sm:px-10 lg:px-20">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[#071B49] px-8 py-16 sm:px-14 lg:px-20 lg:py-20">
        {/* Decorations */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#00BDF2]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#0866E9]/30 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-[#8ED6C5]">
            <Sparkles size={16} />
            <span>{t('cta.label')}</span>
          </div>

          <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
            {t('cta.title')}
            <span className="mt-2 block bg-gradient-to-r from-[#00BDF2] to-[#8ED6C5] bg-clip-text text-transparent">
              {t('cta.titleAccent')}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">
            {t('cta.description')}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {/* Accès à l'inscription */}
            <Link
              to="/inscription"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#00BDF2] px-8 py-4 font-semibold text-[#071B49] transition duration-300 hover:bg-[#8ED6C5] hover:shadow-lg hover:shadow-[#00BDF2]/20"
            >
              {t('cta.button')}
              <DirectionArrow size={18} />
            </Link>

            {/* Accès aux tarifs */}
            <a
              href="#pricing"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 px-8 py-4 font-medium text-white transition duration-300 hover:bg-white/10"
            >
              {t('cta.secondary')}
            </a>
          </div>

          <p className="mt-6 text-sm text-white/50">
            {t('cta.note')}
          </p>
        </div>
      </div>
    </section>
  )
}

export default CTA