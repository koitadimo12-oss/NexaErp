import { Package, AlertTriangle, XCircle, Boxes } from 'lucide-react'

interface StockStatsProps {
  total: number
  lowStock: number
  outOfStock: number
  totalQuantity: number
}

export default function StockStats({
  total,
  lowStock,
  outOfStock,
  totalQuantity,
}: StockStatsProps) {
  // Liste des indicateurs affichés sur la page Stock.
  const stats = [
    {
      label: 'Produits en stock',
      value: total,
      icon: Package,
      color: '#073B3A',
      background: '#E5F0ED',
    },
    {
      label: 'Quantité totale',
      value: totalQuantity,
      icon: Boxes,
      color: '#2563EB',
      background: '#DBEAFE',
    },
    {
      label: 'Stock faible',
      value: lowStock,
      icon: AlertTriangle,
      color: '#D47745',
      background: '#FCE8DC',
    },
    {
      label: 'Ruptures de stock',
      value: outOfStock,
      icon: XCircle,
      color: '#DC2626',
      background: '#FEE2E2',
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
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>

                <h3 className="mt-2 text-2xl font-bold text-gray-800">
                  {stat.value.toLocaleString('fr-FR')}
                </h3>
              </div>

              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ backgroundColor: stat.background }}
              >
                <Icon size={23} style={{ color: stat.color }} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}