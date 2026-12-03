import {
  ShoppingCart,
  Banknote,
  Clock,
  XCircle,
} from 'lucide-react'

// Propriétés nécessaires pour afficher les statistiques.
interface VenteStatsProps {
  total: number
  chiffreAffaires: number
  enAttente: number
  annulees: number
}

// Affiche les principaux indicateurs du module Ventes.
export default function VenteStats({
  total,
  chiffreAffaires,
  enAttente,
  annulees,
}: VenteStatsProps) {
  const stats = [
    {
      label: 'Total des ventes',
      value: total.toString(),
      icon: ShoppingCart,
      iconClass: 'bg-blue-100 text-blue-700',
    },
    {
      label: "Chiffre d'affaires",
      value: `${chiffreAffaires.toLocaleString('fr-FR')} FCFA`,
      icon: Banknote,
      iconClass: 'bg-green-100 text-green-700',
    },
    {
      label: 'En attente',
      value: enAttente.toString(),
      icon: Clock,
      iconClass: 'bg-orange-100 text-orange-700',
    },
    {
      label: 'Ventes annulées',
      value: annulees.toString(),
      icon: XCircle,
      iconClass: 'bg-red-100 text-red-700',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                {stat.label}
              </p>

              <div className={`rounded-lg p-3 ${stat.iconClass}`}>
                <Icon size={21} />
              </div>
            </div>

            <p className="mt-4 text-2xl font-bold text-[#073B3A]">
              {stat.value}
            </p>
          </div>
        )
      })}
    </div>
  )
}