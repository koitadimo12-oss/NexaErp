import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Globe, Menu, X, ChevronDown } from 'lucide-react'

function Navbar() {
  const { t, i18n } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)

  const isArabic = i18n.language === 'ar'

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang)

    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'

    setMenuOpen(false)
  }

  return (
    <header
      dir={isArabic ? 'rtl' : 'ltr'}
      className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl"
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

        {/* Logo */}
        <a href="#" className="flex items-center">
          <img
            src="/images/logo-nexaerp.png"
            alt="NexaERP"
            className="h-17 w-auto object-contain"
          />
        </a>

        {/* Navigation desktop */}
        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#features"
            className="text-sm font-semibold text-slate-600 transition hover:text-[#0866E9]"
          >
            {t('nav.features')}
          </a>

          <a
            href="#pricing"
            className="text-sm font-semibold text-slate-600 transition hover:text-[#0866E9]"
          >
            {t('nav.pricing')}
          </a>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">

          {/* Sélecteur de langue */}
          <div
            className="relative flex min-h-12 min-w-[110px] items-center rounded-xl border border-slate-200 bg-white transition hover:border-[#0866E9] hover:bg-slate-50"
            dir="ltr"
          >
            <Globe
              size={18}
              className="pointer-events-none absolute left-3 text-[#0866E9]"
            />

            <select
              value={i18n.language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="h-12 w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-10 pr-9 text-sm font-bold text-[#071B49] outline-none"
              aria-label="Language"
              title="Choisir la langue"
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>

            <ChevronDown
              size={17}
              className={`pointer-events-none absolute text-[#0866E9] ${
                isArabic ? 'left-3' : 'right-3'
              }`}
            />
          </div>

          {/* Connexion */}
          <a
            href="/login"
            className="hidden text-sm font-semibold text-[#071B49] transition hover:text-[#0866E9] sm:inline-flex"
          >
            {t('nav.login')}
          </a>

          {/* Inscription */}
          <a
            href="/register"
            className="hidden rounded-xl bg-[#0866E9] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0756C7] sm:inline-flex"
          >
            {t('nav.start')}
          </a>

          {/* Bouton menu mobile */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 transition hover:border-[#0866E9] hover:text-[#0866E9] md:hidden"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 md:hidden">
          <div className="flex flex-col gap-5">

            <a
              href="#features"
              onClick={() => setMenuOpen(false)}
              className="font-semibold text-[#071B49] transition hover:text-[#0866E9]"
            >
              {t('nav.features')}
            </a>

            <a
              href="#pricing"
              onClick={() => setMenuOpen(false)}
              className="font-semibold text-[#071B49] transition hover:text-[#0866E9]"
            >
              {t('nav.pricing')}
            </a>

            <a
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="font-semibold text-[#071B49] transition hover:text-[#0866E9]"
            >
              {t('nav.login')}
            </a>

            <a
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-[#0866E9] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#0756C7]"
            >
              {t('nav.start')}
            </a>

          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar