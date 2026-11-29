import { useTranslation } from 'react-i18next'
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react'

function Pricing() {
  const { t, i18n } = useTranslation()
  const isArabic = i18n.language === 'ar'
  const DirectionArrow = isArabic ? ArrowLeft : ArrowRight

  const plans = [
    {
      name: t('pricing.trialTitle'),
      price: '0',
      duration: t('pricing.trialDuration'),
      description: t('pricing.trialDescription'),
      features: [
        t('pricing.trialFeature1'),
        t('pricing.trialFeature2'),
        t('pricing.trialFeature3'),
      ],
      featured: false,
    },
    {
      name: t('pricing.monthly'),
      price: t('pricing.monthlyPrice'),
      duration: t('pricing.month'),
      description: t('pricing.monthlyDescription'),
      features: [
        t('pricing.monthlyFeature1'),
        t('pricing.monthlyFeature2'),
        t('pricing.monthlyFeature3'),
      ],
      featured: false,
    },
    {
      name: t('pricing.annual'),
      price: t('pricing.annualPrice'),
      duration: t('pricing.year'),
      description: t('pricing.annualDescription'),
      features: [
        t('pricing.annualFeature1'),
        t('pricing.annualFeature2'),
        t('pricing.annualFeature3'),
      ],
      featured: true,
    },
  ]

  return (
    <section
      id="pricing"
      dir={isArabic ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-[#F7F9FC] px-5 py-24 lg:px-8"
    >
      {/* Décoration */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#0866E9]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">

        {/* Présentation */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#0866E9]/10 px-4 py-2 text-sm font-bold text-[#0866E9]">
            <Sparkles size={16} />
            {t('pricing.label')}
          </span>

          <h2 className="mt-5 text-3xl font-extrabold leading-tight text-[#071B49] sm:text-4xl lg:text-5xl">
            {t('pricing.title')}{' '}
            <span className="text-[#0866E9]">
              {t('pricing.titleAccent')}
            </span>
          </h2>

          <p className="mt-5 leading-8 text-slate-500">
            {t('pricing.description')}
          </p>
        </div>

        {/* Trois formules */}
        <div className="mx-auto grid max-w-6xl items-stretch gap-7 md:grid-cols-2 xl:grid-cols-3">

          {plans.map((plan, index) => (
            <article
              key={index}
              className={`relative flex h-full flex-col rounded-3xl p-8 transition-all duration-300 hover:-translate-y-2 ${
                plan.featured
                  ? 'border-2 border-[#0866E9] bg-[#071B49] text-white shadow-xl shadow-[#0866E9]/15'
                  : 'border border-slate-200 bg-white text-[#071B49] shadow-sm hover:shadow-xl hover:shadow-[#071B49]/5'
              }`}
            >

              {/* Badge recommandé */}
              {plan.featured && (
                <span
                  className={`absolute -top-4 ${
                    isArabic ? 'left-6' : 'right-6'
                  } rounded-full bg-[#00BDF2] px-4 py-2 text-xs font-extrabold text-[#071B49] shadow-lg`}
                >
                  {t('pricing.recommended')}
                </span>
              )}

              {/* Nom de la formule */}
              <h3 className="text-xl font-extrabold">
                {plan.name}
              </h3>

              {/* Description */}
              <p
                className={`mt-4 min-h-[72px] text-sm leading-7 ${
                  plan.featured ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                {plan.description}
              </p>

              {/* Prix */}
              <div className="mt-7 flex flex-wrap items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                  {plan.price}
                </span>

                <span
                  className={`text-sm font-semibold ${
                    plan.featured ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {t('pricing.currency')}
                </span>
              </div>

              <p
                className={`mt-3 text-sm font-medium ${
                  plan.featured ? 'text-blue-200' : 'text-slate-400'
                }`}
              >
                / {plan.duration}
              </p>

              {/* Séparateur */}
              <div
                className={`my-8 h-px ${
                  plan.featured ? 'bg-white/15' : 'bg-slate-100'
                }`}
              />

              {/* Avantages */}
              <ul className="flex-1 space-y-5">
                {plan.features.map((feature, featureIndex) => (
                  <li
                    key={featureIndex}
                    className="flex items-start gap-3 text-sm leading-6"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        plan.featured
                          ? 'bg-emerald-400/15 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      <Check size={13} strokeWidth={3} />
                    </span>

                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Bouton */}
              <a
                href="/register"
                className={`mt-10 flex w-full items-center justify-center gap-3 rounded-xl px-5 py-4 text-sm font-bold transition-all duration-300 ${
                  plan.featured
                    ? 'bg-[#0866E9] text-white hover:bg-[#00BDF2] hover:text-[#071B49]'
                    : 'border-2 border-[#0866E9] text-[#0866E9] hover:bg-[#0866E9] hover:text-white'
                }`}
              >
                {t('pricing.start')}
                <DirectionArrow size={18} />
              </a>

            </article>
          ))}

        </div>

        {/* Rappel essai gratuit */}
        <div className="mx-auto mt-12 flex max-w-fit items-center justify-center gap-3 rounded-2xl border border-emerald-100 bg-white px-6 py-4 shadow-sm">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Check size={19} />
          </span>

          <p className="text-sm font-semibold text-slate-600">
            {t('pricing.trial')}
          </p>
        </div>

      </div>
    </section>
  )
}

export default Pricing