import api from './api'

export interface Category {
  id: string
  nom: string
  description: string | null
  entrepriseId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CategoryData {
  nom: string
  description?: string
  isActive?: boolean
}

// Récupère toutes les catégories.
export const obtenirCategories = async (): Promise<Category[]> => {
  const response = await api.get('/categories')
  return response.data
}

// Récupère une catégorie par son identifiant.
export const obtenirCategorie = async (
  id: string,
): Promise<Category> => {
  const response = await api.get(`/categories/${id}`)
  return response.data
}

// Crée une catégorie.
export const creerCategorie = async (data: CategoryData) => {
  const response = await api.post('/categories', data)
  return response.data
}

// Modifie une catégorie.
export const modifierCategorie = async (
  id: string,
  data: Partial<CategoryData>,
) => {
  const response = await api.patch(`/categories/${id}`, data)
  return response.data
}

// Supprime une catégorie.
export const supprimerCategorie = async (id: string) => {
  const response = await api.delete(`/categories/${id}`)
  return response.data
}