import { useTranslation } from 'react-i18next'
import {
  ShoppingCart,
  Package,
  FileText,
  Users,
  Truck,
  ShieldCheck,
  ArrowUpRight,
  ArrowUpLeft,
} from 'lucide-react'

function Features() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.language.startsWith('ar')
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight

  const features = [
    {
      id: 'sales',
      icon: ShoppingCart,
      title: t('features.sales'),
      description: t('features.salesDescription'),
    },
    {
      id: 'stock',
      icon: Package,
      title: t('features.stock'),
      description: t('features.stockDescription'),
    },
    {
      id: 'purchases',
      icon: FileText,
      title: t('features.purchases'),
      description: t('features.purchasesDescription'),
    },
    {
      id: 'customers',
      icon: Users,
      title: t('features.customers'),
      description: t('features.customersDescription'),
    },
    {
      id: 'suppliers',
      icon: Truck,
      title: t('features.suppliers'),
      description: t('features.suppliersDescription'),
    },
    {
      id: 'users',
      icon: ShieldCheck,
      title: t('features.users'),
      description: t('features.usersDescription'),
    },
  ]

  return (
    <section
      id="features"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-8 lg:py-28"
    >
      {/* Décorations */}
      <div className="pointer-events-none absolute -right-32 top-20 h-72 w-72 rounded-full bg-[#00BDF2]/5 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-32 h-72 w-72 rounded-full bg-[#0866E9]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">

        {/* Présentation */}
        <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">

          <span className="inline-flex rounded-full bg-[#0866E9]/10 px-4 py-2 text-sm font-bold uppercase tracking-widest text-[#0866E9]">
            {t('features.label')}
          </span>

          <h2 className="mt-5 text-3xl font-black leading-tight text-[#071B49] sm:text-4xl lg:text-5xl">
            {t('features.title')}{' '}
            <span className="bg-gradient-to-r from-[#0866E9] to-[#00BDF2] bg-clip-text text-transparent">
              {t('features.titleAccent')}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-500 sm:text-lg">
            {t('features.description')}
          </p>

        </div>

        {/* Cartes des fonctionnalités */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article
                key={feature.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-[#F7F9FC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0866E9]/30 hover:bg-white hover:shadow-xl hover:shadow-[#071B49]/5 sm:p-7"
              >

                {/* Ligne décorative */}
                <div className="absolute inset-x-0 top-0 h-1 origin-right scale-x-0 bg-gradient-to-r from-[#0866E9] to-[#00BDF2] transition-transform duration-300 group-hover:scale-x-100" />

                <div className="flex items-start justify-between">

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0866E9]/10 text-[#0866E9] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#0866E9] group-hover:text-white">
                    <Icon size={26} strokeWidth={1.8} />
                  </div>

                  <DirectionArrow
                    size={19}
                    className={`text-slate-300 transition-all duration-300 group-hover:text-[#0866E9] ${
                      isArabic
                        ? 'group-hover:-translate-x-1'
                        : 'group-hover:translate-x-1'
                    }`}
                  />

                </div>

                <h3 className="mt-6 text-lg font-bold text-[#071B49] sm:text-xl">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
                  {feature.description}
                </p>

              </article>
            )
          })}

        </div>

      </div>
    </section>
  )
}

export default Features