import { useState } from 'react'
import { X, ArrowDownToLine } from 'lucide-react'
import type { Stock } from '../../services/stockService'
import type {
  CreateMovementData,
  MovementType,
} from '../../services/stockService'

interface StockMovementFormProps {
  stock: Stock
  productName: string
  onClose: () => void
  onSubmit: (stockId: string, data: CreateMovementData) => Promise<void>
}

export default function StockMovementForm({
  stock,
  productName,
  onClose,
  onSubmit,
}: StockMovementFormProps) {
  const [type, setType] = useState<MovementType>('ENTREE')
  const [quantite, setQuantite] = useState('')
  const [motif, setMotif] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Adapte le libellé de quantité au type de mouvement.
  const quantityLabel =
    type === 'AJUSTEMENT' ? 'Nouvelle quantité' : 'Quantité à déplacer'

  // Valide et enregistre le mouvement demandé.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const quantity = Number(quantite)

    if (
      quantite.trim() === '' ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      setError('Veuillez saisir une quantité entière positive ou nulle.')
      return
    }

    if ((type === 'ENTREE' || type === 'SORTIE') && quantity === 0) {
      setError('Une entrée ou une sortie doit être supérieure à zéro.')
      return
    }

    if (type === 'SORTIE' && quantity > stock.quantite) {
      setError('La quantité à sortir dépasse le stock disponible.')
      return
    }

    if (motif.length > 255) {
      setError('Le motif ne doit pas dépasser 255 caractères.')
      return
    }

    try {
      setLoading(true)

      await onSubmit(stock.id, {
        type,
        quantite: quantity,
        motif: motif.trim() || undefined,
      })

      onClose()
    } catch {
      setError('Impossible d’enregistrer le mouvement. Vérifiez les données.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <h2 className="text-xl font-bold text-[#073B3A]">
              Mouvement de stock
            </h2>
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

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="rounded-lg bg-[#E5F0ED] p-4">
            <p className="text-sm text-gray-600">Stock actuellement disponible</p>
            <p className="mt-1 text-2xl font-bold text-[#073B3A]">
              {stock.quantite}
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Type de mouvement
            </label>

            <select
              value={type}
              onChange={(event) => setType(event.target.value as MovementType)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
            >
              <option value="ENTREE">Entrée de stock</option>
              <option value="SORTIE">Sortie de stock</option>
              <option value="AJUSTEMENT">Ajustement du stock</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              {quantityLabel}
            </label>

            <input
              type="number"
              min="0"
              step="1"
              value={quantite}
              onChange={(event) => setQuantite(event.target.value)}
              placeholder="Saisir une quantité"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
              required
            />

            {type === 'AJUSTEMENT' && (
              <p className="mt-1 text-xs text-gray-400">
                Cette valeur remplacera la quantité actuelle.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Motif (facultatif)
            </label>

            <textarea
              value={motif}
              onChange={(event) => setMotif(event.target.value)}
              maxLength={255}
              rows={3}
              placeholder="Ex : Réception de marchandises..."
              className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {motif.length}/255
            </p>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-[#073B3A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#052F2E] disabled:opacity-50"
            >
              <ArrowDownToLine size={17} />
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}