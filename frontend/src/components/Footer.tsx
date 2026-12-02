import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, ArrowUpLeft } from 'lucide-react'

function Footer() {
  const { t, i18n } = useTranslation()
  const isArabic = i18n.language.startsWith('ar')
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight

  return (
    <footer
      dir={isArabic ? 'rtl' : 'ltr'}
      className="bg-[#071B49] px-5 py-16 text-white lg:px-8"
    >
      <div className="mx-auto max-w-7xl">

        {/* Contenu principal */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 md:grid-cols-3">

          {/* Identité */}
          <div className="max-w-sm">

            <a
              href="#home"
              className="inline-flex items-center rounded-2xl bg-white px-5 py-3 shadow-lg transition hover:scale-[1.02]"
            >
              <img
                src="/images/logo-nexaerp.png"
                alt="NexaERP"
                className="h-16 w-auto max-w-[220px] object-contain"
              />
            </a>

            <p className="mt-5 text-sm leading-7 text-blue-100/80">
              {t('footer.description')}
            </p>

            <p className="mt-4 text-sm font-semibold text-[#00BDF2]">
              {t('footer.slogan')}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-lg font-bold">
              {t('footer.navigation')}
            </h3>

            <div className="mt-6 flex flex-col gap-4 text-sm text-blue-100/80">

              <a href="#about" className="transition hover:text-[#00BDF2]">
                {t('about.label')}
              </a>

              <a href="#features" className="transition hover:text-[#00BDF2]">
                {t('nav.features')}
              </a>

              <a href="#advantages" className="transition hover:text-[#00BDF2]">
                {t('advantages.label')}
              </a>

              <a href="#modules" className="transition hover:text-[#00BDF2]">
                {t('modules.label')}
              </a>

              <a href="#pricing" className="transition hover:text-[#00BDF2]">
                {t('nav.pricing')}
              </a>

            </div>
          </div>

          {/* Compte */}
          <div>
            <h3 className="text-lg font-bold">
              {t('footer.account')}
            </h3>

            <div className="mt-6 flex flex-col gap-4 text-sm text-blue-100/80">

              {/* Connexion */}
              <Link
                to="/connexion"
                className="inline-flex items-center gap-2 transition hover:text-[#00BDF2]"
              >
                {t('nav.login')}
                <DirectionArrow size={15} />
              </Link>

              {/* Inscription */}
              <Link
                to="/inscription"
                className="inline-flex items-center gap-2 transition hover:text-[#00BDF2]"
              >
                {t('cta.button')}
                <DirectionArrow size={15} />
              </Link>

            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="flex flex-col justify-between gap-4 pt-8 text-xs text-blue-100/60 sm:flex-row">

          <p>
            © {new Date().getFullYear()} NexaERP. {t('footer.rights')}
          </p>

          <p>{t('footer.slogan')}</p>

        </div>

      </div>
    </footer>
  )
}

export default Footer