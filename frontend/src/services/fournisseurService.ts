import api from './api'

export type TypeFournisseur = 'PARTICULIER' | 'ENTREPRISE'

export interface Fournisseur {
  id: string
  typeFournisseur: TypeFournisseur
  nom: string
  prenom: string | null
  raisonSociale: string | null
  email: string | null
  telephone: string | null
  adresse: string | null
  ville: string | null
  pays: string | null
  estActif: boolean
  entrepriseId: string
  dateCreation: string
  dateModification: string
}

export interface FournisseurData {
  typeFournisseur: TypeFournisseur
  nom: string
  prenom?: string
  raisonSociale?: string
  email?: string
  telephone?: string
  adresse?: string
  ville?: string
  pays?: string
  estActif?: boolean
}

// Récupère tous les fournisseurs.
export const obtenirFournisseurs = async (): Promise<Fournisseur[]> => {
  const response = await api.get('/fournisseurs')
  return response.data
}

// Récupère un fournisseur par son identifiant.
export const obtenirFournisseur = async (
  id: string,
): Promise<Fournisseur> => {
  const response = await api.get(`/fournisseurs/${id}`)
  return response.data
}

// Crée un fournisseur.
export const creerFournisseur = async (data: FournisseurData) => {
  const response = await api.post('/fournisseurs', data)
  return response.data
}

// Modifie un fournisseur.
export const modifierFournisseur = async (
  id: string,
  data: Partial<FournisseurData>,
) => {
  const response = await api.patch(`/fournisseurs/${id}`, data)
  return response.data
}

// Supprime un fournisseur.
export const supprimerFournisseur = async (id: string) => {
  const response = await api.delete(`/fournisseurs/${id}`)
  return response.data
}