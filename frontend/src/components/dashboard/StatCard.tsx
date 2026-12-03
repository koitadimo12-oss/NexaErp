import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  icon: LucideIcon
  value?: string | number
  description?: string
}

function StatCard({
  label,
  icon: Icon,
  value = '—',
  description = 'Données à connecter',
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>

        <div className="rounded-xl bg-[#8ED6C5]/30 p-3 text-[#073B3A]">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-5 text-2xl font-bold text-[#073B3A]">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  )
}

export default StatCard