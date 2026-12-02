import { useTranslation } from 'react-i18next'
import {
  ShoppingCart,
  ShoppingBag,
  Package,
  Boxes,
  Users,
  Truck,
  ArrowUpRight,
  ArrowUpLeft,
} from 'lucide-react'

function Modules() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.language.startsWith('ar')
  const ExternalArrow = isArabic ? ArrowUpLeft : ArrowUpRight

  const modules = [
    {
      id: 'sales',
      icon: ShoppingCart,
      title: t('modules.salesTitle'),
      description: t('modules.salesDescription'),
      color: '#0866E9',
      bg: 'bg-blue-50',
    },
    {
      id: 'purchases',
      icon: ShoppingBag,
      title: t('modules.purchasesTitle'),
      description: t('modules.purchasesDescription'),
      color: '#D47745',
      bg: 'bg-orange-50',
    },
    {
      id: 'stock',
      icon: Package,
      title: t('modules.stockTitle'),
      description: t('modules.stockDescription'),
      color: '#0D9488',
      bg: 'bg-emerald-50',
    },
    {
      id: 'products',
      icon: Boxes,
      title: t('modules.productsTitle'),
      description: t('modules.productsDescription'),
      color: '#7C3AED',
      bg: 'bg-violet-50',
    },
    {
      id: 'clients',
      icon: Users,
      title: t('modules.clientsTitle'),
      description: t('modules.clientsDescription'),
      color: '#0891B2',
      bg: 'bg-cyan-50',
    },
    {
      id: 'suppliers',
      icon: Truck,
      title: t('modules.suppliersTitle'),
      description: t('modules.suppliersDescription'),
      color: '#CA8A04',
      bg: 'bg-amber-50',
    },
  ]

  return (
    <section
      id="modules"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-[#F7F9FC] px-5 py-24 sm:px-8 lg:py-32"
    >
      {/* Décorations */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#0866E9]/5 blur-3xl" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-[#00BDF2]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">

        {/* En-tête */}
        <div className="mx-auto mb-16 max-w-3xl text-center">

          <span className="inline-flex rounded-full border border-[#0866E9]/10 bg-white px-4 py-2 text-sm font-bold text-[#0866E9] shadow-sm">
            {t('modules.label')}
          </span>

          <h2 className="mt-6 text-3xl font-black leading-tight text-[#071B49] sm:text-4xl lg:text-5xl">
            {t('modules.title')}{' '}
            <span className="bg-gradient-to-r from-[#0866E9] to-[#00BDF2] bg-clip-text text-transparent">
              {t('modules.titleAccent')}
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-slate-600 sm:text-lg">
            {t('modules.description')}
          </p>

        </div>

        {/* Grille des modules */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {modules.map((module) => {
            const Icon = module.icon

            return (
              <article
                key={module.id}
                className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-[#0866E9]/20 hover:shadow-xl hover:shadow-[#071B49]/5"
              >

                {/* Décoration */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-slate-50 transition duration-300 group-hover:bg-blue-50" />

                <div className="relative">

                  {/* Icône */}
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl ${module.bg} transition duration-300 group-hover:scale-110`}
                    style={{ color: module.color }}
                  >
                    <Icon size={30} strokeWidth={1.8} />
                  </div>

                  {/* Titre */}
                  <h3 className="mt-7 text-xl font-bold text-[#071B49]">
                    {module.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {module.description}
                  </p>

                  {/* Indicateur */}
                  <div className="mt-7 flex items-center justify-between">

                    <div className="h-1 w-12 rounded-full bg-gradient-to-r from-[#0866E9] to-[#00BDF2] transition-all duration-300 group-hover:w-20" />

                    <ExternalArrow
                      size={20}
                      className={`text-slate-300 transition duration-300 group-hover:text-[#0866E9] ${
                        isArabic
                          ? 'group-hover:-translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                    />

                  </div>

                </div>

              </article>
            )
          })}

        </div>

      </div>
    </section>
  )
}

export default Modules