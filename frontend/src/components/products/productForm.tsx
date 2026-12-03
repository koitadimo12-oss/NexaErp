import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type {
  Product,
  ProductData,
} from '../../services/productService'

interface ProductFormProps {
  product: Product | null
  categories: { id: string; nom: string }[]
  onClose: () => void
  onSubmit: (data: ProductData) => Promise<void>
}

export default function ProductForm({
  product,
  categories,
  onClose,
  onSubmit,
}: ProductFormProps) {
  const [nom, setNom] = useState('')
  const [reference, setReference] = useState('')
  const [description, setDescription] = useState('')
  const [prixAchat, setPrixAchat] = useState('')
  const [prixVente, setPrixVente] = useState('')
  const [categorieId, setCategorieId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (product) {
      setNom(product.nom)
      setReference(product.reference)
      setDescription(product.description ?? '')
      setPrixAchat(String(product.prixAchat))
      setPrixVente(String(product.prixVente))
      setCategorieId(product.categorieId ?? '')
    }
  }, [product])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const achat = Number(prixAchat)
    const vente = Number(prixVente)

    if (!Number.isFinite(achat) || achat < 0 ||
        !Number.isFinite(vente) || vente < 0) {
      setError('Veuillez saisir des prix valides et positifs.')
      return
    }

    setIsSubmitting(true)

    try {
      await onSubmit({
        nom: nom.trim(),
        reference: reference.trim(),
        description: description.trim() || undefined,
        prixAchat: achat,
        prixVente: vente,
        categorieId: categorieId || undefined,
      })
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string | string[] } } })
          ?.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Une erreur est survenue.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-[#073B3A]">
              {product ? 'Modifier le produit' : 'Nouveau produit'}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Renseignez les informations du produit.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
            aria-label="Fermer"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Nom du produit *
              </label>
              <input
                required
                maxLength={100}
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex : Ordinateur portable"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#073B3A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Référence *
              </label>
              <input
                required
                maxLength={50}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Ex : PROD-001"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#073B3A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Prix d'achat (FCFA) *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={prixAchat}
                onChange={(e) => setPrixAchat(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#073B3A]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Prix de vente (FCFA) *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={prixVente}
                onChange={(e) => setPrixVente(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#073B3A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Catégorie
              </label>
              <select
                value={categorieId}
                onChange={(e) => setCategorieId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#073B3A]"
              >
                <option value="">Sans catégorie</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nom}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description facultative du produit..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#073B3A]"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#073B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b514e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? 'Enregistrement...'
                : product
                  ? 'Enregistrer les modifications'
                  : 'Créer le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}