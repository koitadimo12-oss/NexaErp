import { useState } from 'react'
import { X, PackagePlus } from 'lucide-react'
import type { Product } from '../../services/productService'
import type { CreateStockData } from '../../services/stockService'

interface StockFormProps {
  products: Product[]
  existingProductIds: string[]
  onClose: () => void
  onSubmit: (data: CreateStockData) => Promise<void>
}

export default function StockForm({
  products,
  existingProductIds,
  onClose,
  onSubmit,
}: StockFormProps) {
  const [productId, setProductId] = useState('')
  const [quantite, setQuantite] = useState('')
  const [seuilAlerte, setSeuilAlerte] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Seuls les produits actifs sans stock initial sont proposés.
  const availableProducts = products.filter(
    (product) =>
      product.isActive && !existingProductIds.includes(product.id),
  )

  // Vérifie les valeurs puis transmet le stock à la page.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!productId) {
      setError('Veuillez sélectionner un produit.')
      return
    }

    const quantity = Number(quantite)
    const alertThreshold = Number(seuilAlerte)

    if (
      quantite.trim() === '' ||
      seuilAlerte.trim() === '' ||
      !Number.isInteger(quantity) ||
      !Number.isInteger(alertThreshold) ||
      quantity < 0 ||
      alertThreshold < 0
    ) {
      setError('Les quantités doivent être des nombres entiers positifs ou nuls.')
      return
    }

    try {
      setLoading(true)

      await onSubmit({
        productId,
        quantite: quantity,
        seuilAlerte: alertThreshold,
      })

      onClose()
    } catch {
      setError('Impossible de créer le stock. Veuillez réessayer.')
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
              Créer un stock initial
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Enregistrer la quantité de départ d'un produit.
            </p>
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
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Produit
            </label>

            <select
              value={productId}
              onChange={(event) => setProductId(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
              required
            >
              <option value="">Sélectionner un produit</option>

              {availableProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.nom} — {product.reference}
                </option>
              ))}
            </select>

            {availableProducts.length === 0 && (
              <p className="mt-2 text-sm text-orange-600">
                Aucun produit actif disponible sans stock initial.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Quantité initiale
            </label>

            <input
              type="number"
              min="0"
              step="1"
              value={quantite}
              onChange={(event) => setQuantite(event.target.value)}
              placeholder="Ex : 100"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Seuil d'alerte
            </label>

            <input
              type="number"
              min="0"
              step="1"
              value={seuilAlerte}
              onChange={(event) => setSeuilAlerte(event.target.value)}
              placeholder="Ex : 10"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
              required
            />

            <p className="mt-1 text-xs text-gray-400">
              Une alerte sera affichée lorsque le stock atteindra ce seuil.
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
              disabled={loading || availableProducts.length === 0}
              className="flex items-center gap-2 rounded-lg bg-[#073B3A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#052F2E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PackagePlus size={17} />
              {loading ? 'Enregistrement...' : 'Créer le stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}