import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Search, RefreshCw, Package } from 'lucide-react'

import DashboardLayout from '../components/dashboard/DashboardLayout'
import ProductStats from '../components/products/productStats'
import ProductTable from '../components/products/productTable'
import ProductForm from '../components/products/productForm'

import {
  obtenirProduits,
  creerProduit,
  modifierProduit,
  supprimerProduit,
} from '../services/productService'

import type {
  Product,
  ProductData,
} from '../services/productService'

import { obtenirCategories } from '../services/categoryService'

// Récupère le message d'erreur renvoyé par l'API.
const obtenirMessageErreur = (error: unknown): string => {
  const message = (
    error as {
      response?: {
        data?: {
          message?: string | string[]
        }
      }
    }
  )?.response?.data?.message

  if (Array.isArray(message)) {
    return message.join(', ')
  }

  return message || 'Une erreur est survenue.'
}

export default function Products() {
  // Stocke les produits et les catégories récupérés depuis le backend.
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<
    { id: string; nom: string }[]
  >([])

  // Gère les états de chargement et les messages d'erreur.
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Gère la recherche et le filtre par statut.
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Contrôle l'ouverture du formulaire et le produit sélectionné.
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(
    null,
  )

  // Charge les produits et les catégories depuis leurs services respectifs.
  const loadData = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const [productsResult, categoriesResult] = await Promise.allSettled([
        obtenirProduits(),
        obtenirCategories(),
      ])

      if (productsResult.status === 'fulfilled') {
        setProducts(productsResult.value)
      } else {
        throw productsResult.reason
      }

      // Les produits restent accessibles même si les catégories échouent.
      if (categoriesResult.status === 'fulfilled') {
        setCategories(categoriesResult.value)
      } else {
        setCategories([])
      }
    } catch (err) {
      setError(obtenirMessageErreur(err))
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Charge les données à l'ouverture de la page.
  useEffect(() => {
    loadData()
  }, [loadData])

  // Filtre les produits selon la recherche et leur statut.
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchValue = search.toLowerCase().trim()

      const matchesSearch =
        product.nom.toLowerCase().includes(searchValue) ||
        product.reference.toLowerCase().includes(searchValue) ||
        (product.description ?? '').toLowerCase().includes(searchValue)

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && product.isActive) ||
        (statusFilter === 'inactive' && !product.isActive)

      return matchesSearch && matchesStatus
    })
  }, [products, search, statusFilter])

  // Ouvre le formulaire pour ajouter un nouveau produit.
  const handleAdd = () => {
    setSelectedProduct(null)
    setIsFormOpen(true)
  }

  // Ouvre le formulaire avec les informations du produit sélectionné.
  const handleEdit = (product: Product) => {
    setSelectedProduct(product)
    setIsFormOpen(true)
  }

  // Ferme le formulaire et réinitialise le produit sélectionné.
  const handleCloseForm = () => {
    setIsFormOpen(false)
    setSelectedProduct(null)
  }

  // Crée un produit ou modifie le produit sélectionné.
  const handleSubmit = async (data: ProductData) => {
    if (selectedProduct) {
      await modifierProduit(selectedProduct.id, data)
    } else {
      await creerProduit(data)
    }

    handleCloseForm()
    await loadData()
  }

  // Demande une confirmation avant de supprimer un produit.
  const handleDelete = async (product: Product) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le produit "${product.nom}" ?`,
    )

    if (!confirmation) return

    try {
      setError('')
      await supprimerProduit(product.id)
      await loadData()
    } catch (err) {
      setError(obtenirMessageErreur(err))
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* En-tête de la page et bouton d'ajout. */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#8ED6C5]/20 p-3">
                <Package size={25} className="text-[#073B3A]" />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-[#073B3A]">
                  Produits
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Gérez le catalogue des produits de votre entreprise.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#073B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b514e]"
          >
            <Plus size={19} />
            Nouveau produit
          </button>
        </div>

        {/* Affiche les éventuelles erreurs de communication avec l'API. */}
        {error && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError('')}
              className="font-semibold"
            >
              Fermer
            </button>
          </div>
        )}

        {/* Affiche les statistiques générales des produits. */}
        {!isLoading && <ProductStats products={products} />}

        {/* Barre de recherche et filtre par statut. */}
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher par nom, référence ou description..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#073B3A]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#073B3A]"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>

          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            title="Actualiser"
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? 'animate-spin' : ''}
            />
            Actualiser
          </button>
        </div>

        {/* Affiche le chargement ou le tableau des produits. */}
        {isLoading ? (
          <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center shadow-sm">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-[#073B3A]"
            />
            <p className="mt-4 text-sm text-gray-500">
              Chargement des produits...
            </p>
          </div>
        ) : (
          <ProductTable
            products={filteredProducts}
            categories={categories}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {/* Affiche le formulaire uniquement lorsqu'il est ouvert. */}
        {isFormOpen && (
          <ProductForm
            product={selectedProduct}
            categories={categories}
            onClose={handleCloseForm}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </DashboardLayout>
  )
}