import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  ArrowLeft,
  Boxes,
  Building2,
  Workflow,
} from 'lucide-react'

function About() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.language.startsWith('ar')
  const DirectionArrow = isArabic ? ArrowLeft : ArrowRight

  return (
    <section
      id="about"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">

        {/* En-tête */}
        <div className="mx-auto mb-16 max-w-3xl text-center">

          <span className="inline-flex items-center rounded-full bg-[#0866E9]/10 px-4 py-2 text-sm font-bold text-[#0866E9]">
            {t('about.label')}
          </span>

          <h2 className="mt-6 text-3xl font-black leading-tight text-[#071B49] sm:text-4xl lg:text-5xl">
            {t('about.title')}{' '}
            <span className="bg-gradient-to-r from-[#0866E9] to-[#00BDF2] bg-clip-text text-transparent">
              {t('about.titleAccent')}
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
            {t('about.description')}
          </p>

        </div>

        {/* Contenu */}
        <div className="grid items-stretch gap-8 lg:grid-cols-2">

          {/* Bloc principal */}
          <div className="group relative flex flex-col justify-center overflow-hidden rounded-[2rem] bg-[#071B49] p-8 text-white shadow-xl shadow-[#071B49]/10 sm:p-10 lg:p-12">

            {/* Décorations */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#00BDF2]/20 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#0866E9]/30 blur-3xl" />

            <div className="relative">

              <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-[#00BDF2] transition duration-300 group-hover:scale-110">
                <Workflow size={32} />
              </div>

              <h3 className="text-2xl font-bold leading-snug sm:text-3xl">
                {t('about.cardTitle')}
              </h3>

              <p className="mt-5 text-sm leading-8 text-white/70 sm:text-base">
                {t('about.cardDescription')}
              </p>

              <a
                href="#features"
                className="group/link mt-8 inline-flex items-center gap-3 font-bold text-[#00BDF2] transition hover:text-white"
              >
                {t('about.link')}

                <DirectionArrow
                  size={19}
                  className={`transition-transform duration-300 ${
                    isArabic
                      ? 'group-hover/link:-translate-x-1'
                      : 'group-hover/link:translate-x-1'
                  }`}
                />
              </a>

            </div>
          </div>

          {/* Blocs secondaires */}
          <div className="grid gap-8">

            {/* Bloc modules */}
            <div className="group rounded-[2rem] border border-slate-100 bg-[#F7F9FC] p-8 transition duration-300 hover:-translate-y-1 hover:border-[#0866E9]/20 hover:shadow-xl sm:p-9">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0866E9]/10 text-[#0866E9] transition duration-300 group-hover:scale-110">
                <Boxes size={28} />
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#071B49] sm:text-2xl">
                {t('about.moduleTitle')}
              </h3>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                {t('about.moduleDescription')}
              </p>

            </div>

            {/* Bloc entreprise */}
            <div className="group rounded-[2rem] border border-slate-100 bg-[#F7F9FC] p-8 transition duration-300 hover:-translate-y-1 hover:border-[#00BDF2]/30 hover:shadow-xl sm:p-9">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00BDF2]/10 text-[#0866E9] transition duration-300 group-hover:scale-110">
                <Building2 size={28} />
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#071B49] sm:text-2xl">
                {t('about.businessTitle')}
              </h3>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                {t('about.businessDescription')}
              </p>

            </div>

          </div>

        </div>

      </div>
    </section>
  )
}

export default About