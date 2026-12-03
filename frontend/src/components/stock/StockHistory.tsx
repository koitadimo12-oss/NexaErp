import { X, History, ArrowDownLeft, ArrowUpRight, RefreshCw } from 'lucide-react'
import type { StockMovement } from '../../services/stockService'

interface StockHistoryProps {
  productName: string
  movements: StockMovement[]
  loading: boolean
  onClose: () => void
}

export default function StockHistory({
  productName,
  movements,
  loading,
  onClose,
}: StockHistoryProps) {
  // Formate la date pour une lecture facile.
  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('fr-FR', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  }

  // Retourne le libellé et l'apparence du type de mouvement.
  const getMovementInfo = (type: StockMovement['type']) => {
    switch (type) {
      case 'ENTREE':
        return {
          label: 'Entrée',
          icon: ArrowDownLeft,
          className: 'bg-green-100 text-green-700',
          quantityClass: 'text-green-700',
          sign: '+',
        }

      case 'SORTIE':
        return {
          label: 'Sortie',
          icon: ArrowUpRight,
          className: 'bg-red-100 text-red-700',
          quantityClass: 'text-red-700',
          sign: '-',
        }

      default:
        return {
          label: 'Ajustement',
          icon: RefreshCw,
          className: 'bg-orange-100 text-orange-700',
          quantityClass: 'text-orange-700',
          sign: '',
        }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <div className="flex items-center gap-2">
              <History size={21} className="text-[#073B3A]" />
              <h2 className="text-xl font-bold text-[#073B3A]">
                Historique du stock
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500">{productName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-auto p-6">
          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Chargement de l'historique...
            </p>
          ) : movements.length === 0 ? (
            <div className="py-10 text-center">
              <History size={38} className="mx-auto text-gray-300" />
              <p className="mt-3 font-medium text-gray-700">
                Aucun mouvement enregistré
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Les entrées, sorties et ajustements apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-gray-50 text-sm text-gray-500">
                  <tr>
                    <th className="rounded-l-lg px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Quantité</th>
                    <th className="px-4 py-3 font-medium">Ancienne quantité</th>
                    <th className="px-4 py-3 font-medium">Nouvelle quantité</th>
                    <th className="rounded-r-lg px-4 py-3 font-medium">Motif</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {movements.map((movement) => {
                    const info = getMovementInfo(movement.type)
                    const Icon = info.icon

                    return (
                      <tr key={movement.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {formatDate(movement.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${info.className}`}
                          >
                            <Icon size={14} />
                            {info.label}
                          </span>
                        </td>

                        <td className={`px-4 py-4 font-semibold ${info.quantityClass}`}>
                          {info.sign}{movement.quantite}
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {movement.ancienneQuantite}
                        </td>

                        <td className="px-4 py-4 text-sm font-medium text-gray-800">
                          {movement.nouvelleQuantite}
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-500">
                          {movement.motif || '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-gray-100 p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#073B3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#052F2E]"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}