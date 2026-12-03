import { Edit, Trash2, Package } from 'lucide-react'
import type { Product } from '../../services/productService'

interface ProductTableProps {
  products: Product[]
  categories: { id: string; nom: string }[]
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

export default function ProductTable({
  products,
  categories,
  onEdit,
  onDelete,
}: ProductTableProps) {
  const formatPrice = (price: number | string) => {
    return Number(price).toLocaleString('fr-FR', {
      maximumFractionDigits: 2,
    }) + ' FCFA'
  }

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return 'Non catégorisé'

    return categories.find((category) => category.id === categoryId)?.nom
      ?? 'Catégorie inconnue'
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">
        <Package size={42} className="mx-auto text-gray-300" />

        <h3 className="mt-4 font-semibold text-gray-700">
          Aucun produit trouvé
        </h3>

        <p className="mt-2 text-sm text-gray-400">
          Ajoutez un produit ou modifiez votre recherche.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Produit</th>
              <th className="px-5 py-4 font-semibold">Référence</th>
              <th className="px-5 py-4 font-semibold">Catégorie</th>
              <th className="px-5 py-4 font-semibold">Prix d'achat</th>
              <th className="px-5 py-4 font-semibold">Prix de vente</th>
              <th className="px-5 py-4 font-semibold">Statut</th>
              <th className="px-5 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="transition hover:bg-gray-50">
                <td className="px-5 py-4">
                  <div className="font-medium text-gray-800">
                    {product.nom}
                  </div>
                  {product.description && (
                    <div className="mt-1 max-w-[200px] truncate text-xs text-gray-400">
                      {product.description}
                    </div>
                  )}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {product.reference}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {getCategoryName(product.categorieId)}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {formatPrice(product.prixAchat)}
                </td>

                <td className="px-5 py-4 text-sm font-semibold text-[#073B3A]">
                  {formatPrice(product.prixVente)}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      product.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {product.isActive ? 'Actif' : 'Inactif'}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      title="Modifier"
                      className="rounded-lg p-2 text-[#073B3A] transition hover:bg-[#8ED6C5]/20"
                    >
                      <Edit size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      title="Supprimer"
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-400">
        {products.length} produit(s) affiché(s)
      </div>
    </div>
  )
}