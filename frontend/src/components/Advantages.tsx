import { useTranslation } from 'react-i18next'
import {
  ShieldCheck,
  Layers3,
  RefreshCw,
  LayoutDashboard,
} from 'lucide-react'

function Advantages() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.language.startsWith('ar')

  const advantages = [
    {
      id: 'centralized',
      icon: Layers3,
      title: t('advantages.centralizedTitle'),
      description: t('advantages.centralizedDescription'),
      color: '#0866E9',
      bg: 'bg-[#0866E9]/10',
    },
    {
      id: 'organization',
      icon: LayoutDashboard,
      title: t('advantages.organizationTitle'),
      description: t('advantages.organizationDescription'),
      color: '#00BDF2',
      bg: 'bg-[#00BDF2]/10',
    },
    {
      id: 'tracking',
      icon: RefreshCw,
      title: t('advantages.trackingTitle'),
      description: t('advantages.trackingDescription'),
      color: '#0D9488',
      bg: 'bg-emerald-500/10',
    },
    {
      id: 'security',
      icon: ShieldCheck,
      title: t('advantages.securityTitle'),
      description: t('advantages.securityDescription'),
      color: '#071B49',
      bg: 'bg-white/10',
    },
  ]

  return (
    <section
      id="advantages"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-[#071B49] px-5 py-24 sm:px-8 lg:py-32"
    >
      {/* Décorations */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#0866E9]/20 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-[#00BDF2]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* En-tête */}
        <div className="mx-auto mb-16 max-w-3xl text-center">

          <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-[#00BDF2]">
            {t('advantages.label')}
          </span>

          <h2 className="mt-6 text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
            {t('advantages.title')}{' '}
            <span className="bg-gradient-to-r from-[#00BDF2] to-[#8ED6C5] bg-clip-text text-transparent">
              {t('advantages.titleAccent')}
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-white/65 sm:text-lg">
            {t('advantages.description')}
          </p>

        </div>

        {/* Grille des avantages */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {advantages.map((advantage) => {
            const Icon = advantage.icon

            return (
              <article
                key={advantage.id}
                className="group rounded-3xl border border-white/10 bg-white/[0.04] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#00BDF2]/40 hover:bg-white/[0.07]"
              >

                {/* Icône */}
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl ${advantage.bg} transition duration-300 group-hover:scale-110`}
                  style={{ color: advantage.color }}
                >
                  <Icon size={30} strokeWidth={1.8} />
                </div>

                {/* Texte */}
                <h3 className="mt-7 text-xl font-bold text-white">
                  {advantage.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-white/60">
                  {advantage.description}
                </p>

                {/* Ligne décorative */}
                <div className="mt-7 h-1 w-12 rounded-full bg-gradient-to-r from-[#0866E9] to-[#00BDF2] transition-all duration-300 group-hover:w-20" />

              </article>
            )
          })}

        </div>

      </div>
    </section>
  )
}

export default Advantages