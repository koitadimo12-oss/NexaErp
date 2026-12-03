import { Package, History, ArrowLeftRight } from 'lucide-react'
import type { Stock } from '../../services/stockService'

// Informations du produit associé à chaque stock.
interface ProductInfo {
  id: string
  nom: string
  reference: string
}

// Propriétés nécessaires pour afficher et gérer le tableau.
interface StockTableProps {
  stocks: Stock[]
  products: ProductInfo[]
  loading: boolean
  onViewHistory: (stock: Stock) => void
  onCreateMovement: (stock: Stock) => void
}

export default function StockTable({
  stocks,
  products,
  loading,
  onViewHistory,
  onCreateMovement,
}: StockTableProps) {
  // Recherche le produit correspondant à un stock.
  const getProduct = (productId: string) => {
    return products.find((product) => product.id === productId)
  }

  // Détermine le statut du stock selon sa quantité.
  const getStockStatus = (stock: Stock) => {
    if (stock.quantite === 0) {
      return {
        label: 'Rupture',
        className: 'bg-red-100 text-red-700',
      }
    }

    if (stock.quantite <= stock.seuilAlerte) {
      return {
        label: 'Stock faible',
        className: 'bg-orange-100 text-orange-700',
      }
    }

    return {
      label: 'Disponible',
      className: 'bg-green-100 text-green-700',
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-100 bg-white p-10 text-center text-gray-500">
        Chargement des stocks...
      </div>
    )
  }

  if (stocks.length === 0) {
    return (
      <div className="rounded-xl border border-gray-100 bg-white p-10 text-center">
        <Package size={42} className="mx-auto mb-3 text-gray-300" />
        <h3 className="font-semibold text-[#073B3A]">
          Aucun stock enregistré
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Ajoutez un stock initial pour commencer à suivre vos produits.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="border-b border-gray-100 bg-gray-50">
            <tr>
              <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                Produit
              </th>
              <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                Quantité
              </th>
              <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                Seuil d'alerte
              </th>
              <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                Statut
              </th>
              <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {stocks.map((stock) => {
              const product = getProduct(stock.productId)
              const status = getStockStatus(stock)

              return (
                <tr key={stock.id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#073B3A]">
                      {product?.nom || 'Produit introuvable'}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Réf. : {product?.reference || 'Non disponible'}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-semibold text-gray-800">
                      {stock.quantite}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {stock.seuilAlerte}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onCreateMovement(stock)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#073B3A] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#052e2d]"
                      >
                        <ArrowLeftRight size={14} />
                        Mouvement
                      </button>

                      <button
                        type="button"
                        onClick={() => onViewHistory(stock)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        <History size={14} />
                        Historique
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}