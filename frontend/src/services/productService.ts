import api from './api'

export interface Product {
  id: string
  nom: string
  reference: string
  description: string | null
  prixAchat: number | string
  prixVente: number | string
  categorieId: string | null
  isActive: boolean
  entrepriseId: string
  createdAt: string
  updatedAt: string
}

export interface ProductData {
  nom: string
  reference: string
  description?: string
  prixAchat: number
  prixVente: number
  categorieId?: string
}

export interface UpdateProductData {
  nom?: string
  reference?: string
  description?: string
  prixAchat?: number
  prixVente?: number
  categorieId?: string
  isActive?: boolean
}

// Récupérer tous les produits.
export const obtenirProduits = async (): Promise<Product[]> => {
  const response = await api.get('/products')
  return response.data
}

// Récupérer un produit par son identifiant.
export const obtenirProduit = async (id: string): Promise<Product> => {
  const response = await api.get(`/products/${id}`)
  return response.data
}

// Créer un produit.
export const creerProduit = async (data: ProductData) => {
  const response = await api.post('/products', data)
  return response.data
}

// Modifier un produit.
export const modifierProduit = async (
  id: string,
  data: UpdateProductData,
) => {
  const response = await api.put(`/products/${id}`, data)
  return response.data
}

// Supprimer un produit.
export const supprimerProduit = async (id: string) => {
  const response = await api.delete(`/products/${id}`)
  return response.data
}