import api from './api'

// Types des mouvements autorisés par le backend.
export type MovementType = 'ENTREE' | 'SORTIE' | 'AJUSTEMENT'

// Structure d'un stock retourné par l'API.
export interface Stock {
  id: string
  productId: string
  quantite: number
  seuilAlerte: number
  entrepriseId: string
  createdAt: string
  updatedAt: string
}

// Structure d'un mouvement de stock.
export interface StockMovement {
  id: string
  stockId: string
  type: MovementType
  quantite: number
  ancienneQuantite: number
  nouvelleQuantite: number
  motif: string | null
  entrepriseId: string
  createdAt: string
}

// Données nécessaires pour créer un stock initial.
export interface CreateStockData {
  productId: string
  quantite: number
  seuilAlerte: number
}

// Données nécessaires pour enregistrer un mouvement.
export interface CreateMovementData {
  type: MovementType
  quantite: number
  motif?: string
}

// Récupère tous les stocks de l'entreprise.
export const obtenirStocks = async (): Promise<Stock[]> => {
  const response = await api.get('/stock')
  return response.data
}

// Récupère les stocks qui ont atteint leur seuil d'alerte.
export const obtenirAlertesStock = async (): Promise<Stock[]> => {
  const response = await api.get('/stock/alertes')
  return response.data
}

// Récupère les informations d'un stock précis.
export const obtenirStock = async (id: string): Promise<Stock> => {
  const response = await api.get(`/stock/${id}`)
  return response.data
}

// Crée le stock initial d'un produit.
export const creerStock = async (data: CreateStockData) => {
  const response = await api.post('/stock', data)
  return response.data
}

// Enregistre une entrée, une sortie ou un ajustement.
export const creerMouvementStock = async (
  stockId: string,
  data: CreateMovementData,
) => {
  const response = await api.post(`/stock/${stockId}/mouvements`, data)
  return response.data
}

// Récupère l'historique des mouvements d'un stock.
export const obtenirMouvementsStock = async (
  stockId: string,
): Promise<StockMovement[]> => {
  const response = await api.get(`/stock/${stockId}/mouvements`)
  return response.data
}