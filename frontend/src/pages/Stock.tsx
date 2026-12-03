import { useEffect, useState } from 'react'
import { Plus, RefreshCw, } from 'lucide-react'

import StockStats from '../components/stock/StockStats'
import StockTable from '../components/stock/StockTable'
import StockForm from '../components/stock/StockForm'
import StockMovementForm from '../components/stock/StockMovementForm'
import StockHistory from '../components/stock/StockHistory'

import {
  obtenirStocks,
  creerStock,
  creerMouvementStock,
  obtenirMouvementsStock,
} from '../services/stockService'

import type {
  Stock,
  StockMovement,
  CreateStockData,
  CreateMovementData,
} from '../services/stockService'

import { obtenirProduits } from '../services/productService'
import type { Product } from '../services/productService'

export default function StockPage() {
  const [stocks, setStocks] = useState<Stock[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showStockForm, setShowStockForm] = useState(false)
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [showMovementForm, setShowMovementForm] = useState(false)

  const [historyStock, setHistoryStock] = useState<Stock | null>(null)
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  // Charge les stocks et les produits depuis le backend.
  const loadData = async () => {
    try {
      setError('')

      const [stocksData, productsData] = await Promise.all([
        obtenirStocks(),
        obtenirProduits(),
      ])

      setStocks(stocksData)
      setProducts(productsData)
    } catch (err) {
      console.error('Erreur de chargement du stock :', err)
      setError('Impossible de charger les données du stock.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Calcule les indicateurs affichés en haut de la page.
  const totalQuantity = stocks.reduce(
    (total, stock) => total + stock.quantite,
    0,
  )

  const lowStock = stocks.filter(
    (stock) => stock.quantite > 0 && stock.quantite <= stock.seuilAlerte,
  ).length

  const outOfStock = stocks.filter(
    (stock) => stock.quantite === 0,
  ).length

  // Crée le stock initial d'un produit.
  const handleCreateStock = async (data: CreateStockData) => {
    await creerStock(data)
    await loadData()
  }

  // Enregistre une entrée, une sortie ou un ajustement.
  const handleCreateMovement = async (
    stockId: string,
    data: CreateMovementData,
  ) => {
    await creerMouvementStock(stockId, data)
    await loadData()
  }

  // Ouvre le formulaire de mouvement pour un stock donné.
  const openMovementForm = (stock: Stock) => {
    setSelectedStock(stock)
    setShowMovementForm(true)
  }

  // Récupère l'historique des mouvements d'un stock.
  const openHistory = async (stock: Stock) => {
    setHistoryStock(stock)
    setMovements([])
    setHistoryLoading(true)

    try {
      const data = await obtenirMouvementsStock(stock.id)
      setMovements(data)
    } catch (err) {
      console.error('Erreur de chargement de l’historique :', err)
    } finally {
      setHistoryLoading(false)
    }
  }

  // Retrouve le nom du produit associé à un stock.
  const getProductName = (productId: string) => {
    return products.find((product) => product.id === productId)?.nom
      || 'Produit introuvable'
  }

  return (
    <div className="space-y-6">
      {/* En-tête de la page */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#073B3A]">
            Gestion du stock
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Suivez les quantités, les alertes et les mouvements de vos produits.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={loadData}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Actualiser
          </button>

          <button
            type="button"
            onClick={() => setShowStockForm(true)}
            className="flex items-center gap-2 rounded-lg bg-[#073B3A] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#052F2E]"
          >
            <Plus size={18} />
            Nouveau stock
          </button>
        </div>
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Indicateurs du stock */}
      <StockStats
        total={stocks.length}
        totalQuantity={totalQuantity}
        lowStock={lowStock}
        outOfStock={outOfStock}
      />

      {/* Tableau des stocks */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              État des stocks
            </h2>

            <p className="text-sm text-gray-500">
              {stocks.length} stock(s) enregistré(s)
            </p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-100 bg-white p-10 text-center text-gray-500">
            Chargement des stocks...
          </div>
        ) : (
          <StockTable
            stocks={stocks}
            products={products}
            loading={loading}
            onViewHistory={openHistory}
            onCreateMovement={openMovementForm}
          />
        )}
      </div>

      {/* Formulaire de création du stock initial */}
      {showStockForm && (
        <StockForm
          products={products}
          existingProductIds={stocks.map((stock) => stock.productId)}
          onClose={() => setShowStockForm(false)}
          onSubmit={handleCreateStock}
        />
      )}

      {/* Formulaire de mouvement */}
      {showMovementForm && selectedStock && (
        <StockMovementForm
          stock={selectedStock}
          productName={getProductName(selectedStock.productId)}
          onClose={() => {
            setShowMovementForm(false)
            setSelectedStock(null)
          }}
          onSubmit={handleCreateMovement}
        />
      )}

      {/* Historique des mouvements */}
      {historyStock && (
        <StockHistory
          productName={getProductName(historyStock.productId)}
          movements={movements}
          loading={historyLoading}
          onClose={() => {
            setHistoryStock(null)
            setMovements([])
          }}
        />
      )}
    </div>
  )
}