import { Package, CheckCircle, XCircle } from 'lucide-react'
import type { Product } from '../../services/productService'

interface ProductStatsProps {
  products: Product[]
}

export default function ProductStats({ products }: ProductStatsProps) {
  const total = products.length
  const actifs = products.filter((product) => product.isActive).length
  const inactifs = total - actifs

  const stats = [
    {
      label: 'Total produits',
      value: total,
      icon: Package,
      description: 'Produits enregistrés',
    },
    {
      label: 'Produits actifs',
      value: actifs,
      icon: CheckCircle,
      description: 'Produits disponibles',
    },
    {
      label: 'Produits inactifs',
      value: inactifs,
      icon: XCircle,
      description: 'Produits désactivés',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-[#073B3A]">
                  {stat.value}
                </p>
              </div>

              <div className="rounded-xl bg-[#8ED6C5]/20 p-3">
                <Icon size={24} className="text-[#073B3A]" />
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              {stat.description}
            </p>
          </div>
        )
      })}
    </div>
  )
}