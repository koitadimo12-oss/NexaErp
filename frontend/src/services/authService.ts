import api from './api'

export interface InscriptionData {
  prenom: string
  nom: string
  email: string
  motDePasse: string
  nomEntreprise: string
  slugEntreprise: string
}

export interface ConnexionData {
  email: string
  motDePasse: string
  slugEntreprise: string
}

export const inscription = async (data: InscriptionData) => {
  const response = await api.post('/auth/register', data)
  return response.data
}

export const connexion = async (data: ConnexionData) => {
  const response = await api.post('/auth/login', data)
  return response.data
}