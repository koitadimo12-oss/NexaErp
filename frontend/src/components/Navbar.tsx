
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Globe, Menu, X, ChevronDown } from 'lucide-react'

function Navbar() {
  const { t, i18n } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)

  const isArabic = i18n.language.startsWith('ar')

  // Change la langue et adapte la direction de la page.
  const changeLanguage = async (lang: string) => {
    await i18n.changeLanguage(lang)

    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'

    setMenuOpen(false)
  }

  // Ferme le menu mobile.
  const closeMenu = () => setMenuOpen(false)

  // Définit les liens vers les sections de la page d'accueil.
  const navLinks = [
    { label: t('about.label'), href: '#about' },
    { label: t('nav.features'), href: '#features' },
    { label: t('advantages.label'), href: '#advantages' },
    { label: t('modules.label'), href: '#modules' },
    { label: t('nav.pricing'), href: '#pricing' },
  ]

  return (
    <header
      dir={isArabic ? 'rtl' : 'ltr'}
      className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl"
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 lg:px-8">

        {/* Logo */}
        <a
          href="#home"
          onClick={closeMenu}
          className="flex shrink-0 items-center"
          aria-label="NexaERP - Accueil"
        >
          <img
            src="/images/logo-nexaerp.png"
            alt="NexaERP"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </a>

        {/* Navigation desktop */}
        <div className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-semibold text-slate-600 transition hover:text-[#0866E9]"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {/* Sélecteur de langue */}
          <div
            className="relative flex h-11 w-[100px] items-center rounded-xl border border-slate-200 bg-white transition hover:border-[#0866E9]"
            dir="ltr"
          >
            <Globe
              size={17}
              className="pointer-events-none absolute left-3 text-[#0866E9]"
            />

            <select
              value={
                i18n.language.startsWith('ar')
                  ? 'ar'
                  : i18n.language.startsWith('en')
                    ? 'en'
                    : 'fr'
              }
              onChange={(e) => changeLanguage(e.target.value)}
              className="h-full w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-9 pr-8 text-sm font-bold text-[#071B49] outline-none"
              aria-label="Choisir la langue"
              title="Choisir la langue"
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-2 text-[#0866E9]"
            />
          </div>

          {/* Connexion */}
          <Link
            to="/connexion"
            className="hidden whitespace-nowrap text-sm font-semibold text-[#071B49] transition hover:text-[#0866E9] sm:inline-flex"
          >
            {t('nav.login')}
          </Link>

          {/* Inscription */}
          <Link
            to="/inscription"
            className="hidden whitespace-nowrap rounded-xl bg-[#0866E9] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0756C7] sm:inline-flex"
          >
            {t('nav.start')}
          </Link>

          {/* Menu mobile */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 transition hover:border-[#0866E9] hover:text-[#0866E9] lg:hidden"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          dir={isArabic ? 'rtl' : 'ltr'}
          className="border-t border-slate-100 bg-white px-5 py-5 lg:hidden"
        >
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="font-semibold text-[#071B49] transition hover:text-[#0866E9]"
              >
                {link.label}
              </a>
            ))}

            <div className="my-1 border-t border-slate-100" />

            <Link
              to="/connexion"
              onClick={closeMenu}
              className="font-semibold text-[#071B49] transition hover:text-[#0866E9]"
            >
              {t('nav.login')}
            </Link>

            <Link
              to="/inscription"
              onClick={closeMenu}
              className="rounded-xl bg-[#0866E9] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#0756C7]"
            >
              {t('nav.start')}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
