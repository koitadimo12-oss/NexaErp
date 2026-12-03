import api from './api'

// Statuts possibles d'une vente selon le backend.
export type VenteStatut = 'EN_ATTENTE' | 'VALIDEE' | 'ANNULEE'

// Structure d'une ligne de vente.
export interface LigneVente {
  id: string
  venteId: string
  productId: string
  quantite: number
  prixUnitaire: number | string
  totalLigne: number | string
}

// Structure complète d'une vente.
export interface Vente {
  id: string
  reference: string
  clientId: string
  montantTotal: number | string
  statut: VenteStatut
  notes: string | null
  entrepriseId: string
  createdAt: string
  updatedAt: string
  lignes: LigneVente[]
}

// Données envoyées pour une ligne de vente.
export interface CreateLigneVenteData {
  productId: string
  quantite: number
}

// Données nécessaires pour créer une vente.
export interface CreateVenteData {
  clientId: string
  lignes: CreateLigneVenteData[]
  notes?: string
}

// Récupère toutes les ventes de l'entreprise.
export const obtenirVentes = async (): Promise<Vente[]> => {
  const response = await api.get('/ventes')
  return response.data
}

// Récupère les détails d'une vente.
export const obtenirVente = async (id: string): Promise<Vente> => {
  const response = await api.get(`/ventes/${id}`)
  return response.data
}

// Crée une vente avec une clé unique pour éviter les doublons.
export const creerVente = async (data: CreateVenteData): Promise<Vente> => {
  const idempotencyKey = crypto.randomUUID()

  const response = await api.post('/ventes', data, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  })

  return response.data
}

// Annule une vente et restaure les quantités en stock côté backend.
export const annulerVente = async (id: string): Promise<Vente> => {
  const response = await api.patch(`/ventes/${id}/annuler`)
  return response.data
}