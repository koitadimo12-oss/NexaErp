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
      className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:py-32"
    >
      {/* Décorations */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#00BDF2]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#0866E9]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* En-tête */}
        <div className="mx-auto mb-20 max-w-3xl text-center">

          <span className="inline-flex items-center gap-2 rounded-full border border-[#0866E9]/10 bg-[#F7F9FC] px-4 py-2 text-sm font-bold text-[#0866E9]">
            <Sparkles size={16} />
            {t('pricing.label')}
          </span>

          <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight text-[#071B49] sm:text-4xl lg:text-5xl">
            {t('pricing.title')}{' '}
            <span className="bg-gradient-to-r from-[#0866E9] to-[#00BDF2] bg-clip-text text-transparent">
              {t('pricing.titleAccent')}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            {t('pricing.description')}
          </p>

        </div>

        {/* Cartes tarifaires */}
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 md:grid-cols-2 xl:grid-cols-3">

          {plans.map((plan, index) => (
            <article
              key={index}
              className={`relative flex h-full flex-col overflow-visible rounded-[2rem] p-8 transition duration-300 hover:-translate-y-2 ${
                plan.featured
                  ? 'border-2 border-[#0866E9] bg-[#071B49] text-white shadow-2xl shadow-[#0866E9]/20'
                  : 'border border-slate-200 bg-[#F7F9FC] text-[#071B49] hover:border-[#0866E9]/30 hover:shadow-xl'
              }`}
            >

              {/* Badge */}
              {plan.featured && (
                <span
                  className={`absolute -top-4 ${
                    isArabic ? 'left-6' : 'right-6'
                  } inline-flex items-center gap-2 rounded-full bg-[#00BDF2] px-4 py-2 text-xs font-extrabold text-[#071B49] shadow-lg`}
                >
                  <Sparkles size={14} />
                  {t('pricing.recommended')}
                </span>
              )}

              {/* Nom */}
              <h3 className="text-xl font-extrabold">
                {plan.name}
              </h3>

              {/* Description */}
              <p
                className={`mt-4 min-h-[80px] text-sm leading-7 ${
                  plan.featured ? 'text-blue-100/80' : 'text-slate-500'
                }`}
              >
                {plan.description}
              </p>

              {/* Prix */}
              <div className="mt-8 flex flex-wrap items-baseline gap-2">
                <span className="text-4xl font-black tracking-tight sm:text-5xl">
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
                  plan.featured ? 'bg-white/15' : 'bg-slate-200'
                }`}
              />

              {/* Liste */}
              <ul className="flex-1 space-y-5">
                {plan.features.map((feature, featureIndex) => (
                  <li
                    key={featureIndex}
                    className="flex items-start gap-3 text-sm leading-7"
                  >
                    <span
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        plan.featured
                          ? 'bg-emerald-400/15 text-emerald-300'
                          : 'bg-emerald-100 text-emerald-700'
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
                className={`mt-10 inline-flex w-full items-center justify-center gap-3 rounded-xl px-5 py-4 font-bold transition duration-300 ${
                  plan.featured
                    ? 'bg-[#0866E9] text-white shadow-lg shadow-[#0866E9]/20 hover:bg-[#00BDF2] hover:text-[#071B49]'
                    : 'border-2 border-[#0866E9] bg-white text-[#0866E9] hover:bg-[#0866E9] hover:text-white'
                }`}
              >
                {t('pricing.start')}
                <DirectionArrow size={18} />
              </a>

            </article>
          ))}

        </div>

        {/* Rappel */}
        <div className="mx-auto mt-14 flex max-w-3xl items-center gap-4 rounded-2xl border border-emerald-100 bg-[#F7F9FC] p-5 sm:p-6">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <Check size={24} />
          </div>

          <p className="text-sm font-semibold leading-7 text-slate-600 sm:text-base">
            {t('pricing.trial')}
          </p>

        </div>

      </div>
    </section>
  )
}

export default Pricing