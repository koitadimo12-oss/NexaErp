import api from './api'

export type TypeClient = 'PARTICULIER' | 'ENTREPRISE'

export interface Client {
  id: string
  typeClient: TypeClient
  nom: string
  prenom: string | null
  raisonSociale: string | null
  email: string | null
  telephone: string | null
  adresse: string | null
  ville: string | null
  pays: string | null
  estActif: boolean
  dateCreation: string
  dateModification: string
}

export interface ClientData {
  typeClient: TypeClient
  nom: string
  prenom?: string
  raisonSociale?: string
  email?: string
  telephone?: string
  adresse?: string
  ville?: string
  pays?: string
}

// Récupère tous les clients de l'entreprise.
export const obtenirClients = async (): Promise<Client[]> => {
  const response = await api.get('/clients')
  return response.data
}

// Récupère un client par son identifiant.
export const obtenirClient = async (id: string): Promise<Client> => {
  const response = await api.get(`/clients/${id}`)
  return response.data
}

// Crée un nouveau client.
export const creerClient = async (data: ClientData) => {
  const response = await api.post('/clients', data)
  return response.data
}

// Modifie un client existant.
export const modifierClient = async (
  id: string,
  data: Partial<ClientData>,
) => {
  const response = await api.patch(`/clients/${id}`, data)
  return response.data
}

// Supprime un client.
export const supprimerClient = async (id: string) => {
  const response = await api.delete(`/clients/${id}`)
  return response.data
}