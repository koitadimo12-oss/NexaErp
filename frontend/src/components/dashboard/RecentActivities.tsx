import { ChartNoAxesCombined } from 'lucide-react'

function RecentActivities() {
  return (
    <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-[#073B3A]">
        Activités récentes
      </h2>

      <div className="flex min-h-48 flex-col items-center justify-center text-center">
        <ChartNoAxesCombined size={40} className="text-slate-300" />

        <p className="mt-4 font-medium text-slate-600">
          Aucune activité pour le moment
        </p>

        <p className="mt-2 text-sm text-slate-400">
          Les activités de votre entreprise apparaîtront ici.
        </p>
      </div>
    </div>
  )
}

export default RecentActivities