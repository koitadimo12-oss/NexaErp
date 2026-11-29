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
  const isArabic = i18n.language === 'ar'
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight

  const features = [
    {
      icon: ShoppingCart,
      title: t('features.sales'),
      description: t('features.salesDescription'),
    },
    {
      icon: Package,
      title: t('features.stock'),
      description: t('features.stockDescription'),
    },
    {
      icon: FileText,
      title: t('features.purchases'),
      description: t('features.purchasesDescription'),
    },
    {
      icon: Users,
      title: t('features.customers'),
      description: t('features.customersDescription'),
    },
    {
      icon: Truck,
      title: t('features.suppliers'),
      description: t('features.suppliersDescription'),
    },
    {
      icon: ShieldCheck,
      title: t('features.users'),
      description: t('features.usersDescription'),
    },
  ]

  return (
    <section
      id="features"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-white px-5 py-20 sm:py-24 lg:px-8"
    >
      {/* Décoration */}
      <div className="pointer-events-none absolute -right-32 top-20 h-72 w-72 rounded-full bg-[#00BDF2]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">

        {/* Présentation */}
        <div className="mx-auto mb-14 max-w-2xl text-center sm:mb-16">
          <span className="text-sm font-bold uppercase tracking-widest text-[#0866E9]">
            {t('features.label')}
          </span>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#071B49] sm:text-4xl lg:text-5xl">
            {t('features.title')}{' '}
            <span className="text-[#0866E9]">
              {t('features.titleAccent')}
            </span>
          </h2>

          <p className="mt-5 leading-8 text-slate-500">
            {t('features.description')}
          </p>
        </div>

        {/* Cartes des fonctionnalités */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon

            return (
              <article
                key={index}
                className="group relative rounded-2xl border border-slate-100 bg-[#F7F9FC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0866E9]/30 hover:bg-white hover:shadow-xl hover:shadow-[#071B49]/5 sm:p-7"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0866E9]/10 text-[#0866E9] transition-all duration-300 group-hover:bg-[#0866E9] group-hover:text-white">
                    <Icon size={26} strokeWidth={1.8} />
                  </div>

                  <DirectionArrow
                    size={19}
                    className="text-slate-300 transition-all duration-300 group-hover:-translate-y-1 group-hover:text-[#0866E9]"
                  />
                </div>

                <h3 className="mt-6 text-lg font-bold text-[#071B49]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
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