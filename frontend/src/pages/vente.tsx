import { useCallback, useEffect, useState } from 'react'
import { Plus, RefreshCw, ShoppingCart } from 'lucide-react'

import DashboardLayout from '../components/dashboard/DashboardLayout'
import VenteStats from '../components/ventes/VenteStats'
import VenteTable from '../components/ventes/venteTable'
import VenteForm from '../components/ventes/venteForm'
import VenteDetails from '../components/ventes/venteDetails'

import {
  obtenirVentes,
  creerVente,
  annulerVente,
} from '../services/venteService'

import type {
  Vente,
  CreateVenteData,
} from '../services/venteService'

import { obtenirClients } from '../services/clientService'
import type { Client } from '../services/clientService'

import { obtenirProduits } from '../services/productService'
import type { Product } from '../services/productService'

const Ventes = () => {
  const [ventes, setVentes] = useState<Vente[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [venteSelectionnee, setVenteSelectionnee] = useState<Vente | null>(null)

  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  // Charge les ventes, les clients et les produits depuis le backend.
  const chargerDonnees = useCallback(async () => {
    setLoading(true)
    setErreur('')

    try {
      const [ventesData, clientsData, produitsData] = await Promise.all([
        obtenirVentes(),
        obtenirClients(),
        obtenirProduits(),
      ])

      setVentes(ventesData)
      setClients(clientsData)
      setProducts(produitsData)
    } catch (error: any) {
      setErreur(
        error.response?.data?.message ||
          'Impossible de charger les données des ventes.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    chargerDonnees()
  }, [chargerDonnees])

  // Crée une vente et actualise la liste.
  const gererCreation = async (data: CreateVenteData) => {
    setSubmitting(true)
    setErreur('')
    setMessage('')

    try {
      await creerVente(data)
      setShowForm(false)
      setMessage('La vente a été créée avec succès.')
      await chargerDonnees()
    } catch (error: any) {
      setErreur(
        error.response?.data?.message ||
          'Une erreur est survenue lors de la création de la vente.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Annule une vente après confirmation et actualise le stock côté serveur.
  const gererAnnulation = async (vente: Vente) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment annuler la vente ${vente.reference} ? Le stock sera restauré.`,
    )

    if (!confirmation) return

    setErreur('')
    setMessage('')

    try {
      await annulerVente(vente.id)
      setMessage('La vente a été annulée et le stock a été restauré.')
      await chargerDonnees()
    } catch (error: any) {
      setErreur(
        error.response?.data?.message ||
          "Impossible d'annuler cette vente.",
      )
    }
  }

  // Calcule les indicateurs affichés en haut de la page.
  const ventesActives = ventes.filter(
    (vente) => vente.statut !== 'ANNULEE',
  )

  const chiffreAffaires = ventesActives.reduce(
    (total, vente) => total + Number(vente.montantTotal),
    0,
  )

  const enAttente = ventes.filter(
    (vente) => vente.statut === 'EN_ATTENTE',
  ).length

  const annulees = ventes.filter(
    (vente) => vente.statut === 'ANNULEE',
  ).length

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* En-tête de la page */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingCart className="text-[#073B3A]" size={26} />
              <h1 className="text-2xl font-bold text-[#073B3A]">
                Gestion des ventes
              </h1>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Gérez les ventes et suivez votre chiffre d'affaires.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={chargerDonnees}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Actualiser
            </button>

            <button
              type="button"
              onClick={() => {
                setErreur('')
                setMessage('')
                setShowForm(true)
              }}
              className="flex items-center gap-2 rounded-lg bg-[#073B3A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#052e2d]"
            >
              <Plus size={18} />
              Nouvelle vente
            </button>
          </div>
        </div>

        {/* Messages de retour */}
        {erreur && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {Array.isArray(erreur) ? erreur.join(', ') : erreur}
          </div>
        )}

        {message && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Indicateurs */}
        <VenteStats
          total={ventes.length}
          chiffreAffaires={chiffreAffaires}
          enAttente={enAttente}
          annulees={annulees}
        />

        {/* Liste des ventes */}
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Historique des ventes
            </h2>
            <p className="text-sm text-gray-500">
              Retrouvez ici toutes les ventes enregistrées.
            </p>
          </div>

          <VenteTable
            ventes={ventes}
            clients={clients}
            loading={loading}
            onView={setVenteSelectionnee}
            onCancel={gererAnnulation}
          />
        </div>
      </div>

      {/* Fenêtre de création */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#073B3A]">
                Nouvelle vente
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Sélectionnez un client et les produits à vendre.
              </p>
            </div>

            <VenteForm
              clients={clients}
              products={products}
              submitting={submitting}
              onSubmit={gererCreation}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}

      {/* Fenêtre des détails */}
      {venteSelectionnee && (
        <VenteDetails
          vente={venteSelectionnee}
          clients={clients}
          products={products}
          onClose={() => setVenteSelectionnee(null)}
        />
      )}
    </DashboardLayout>
  )
}

export default Ventes