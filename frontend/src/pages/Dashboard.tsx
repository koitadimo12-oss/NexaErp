import { useEffect, useState } from 'react'
import {
  ChartNoAxesCombined,
  Users,
  Package,
  ShoppingCart,
} from 'lucide-react'

import api from '../services/api'

import DashboardLayout from '../components/dashboard/DashboardLayout'
import StatCard from '../components/dashboard/StatCard'
import RecentActivities from '../components/dashboard/RecentActivities'

interface UserProfile {
  id: string
  prenom: string
  nom: string
  email: string
  telephone: string | null
  estActif: boolean
  entrepriseId: string
  role: {
    id: string
    nom: string
    code: string
    permissions: string[]
  } | null
  dateCreation: string
}

interface Company {
  id: string
  name: string
  slug: string
  address: string | null
  phone: string | null
  email: string | null
  language: string
  status: string
  isActive: boolean
  kycStatus: string
  kycSubmittedAt: string | null
  kycValidatedAt: string | null
  kycRejectionReason: string | null
  subscriptionStatus: string
  trialStartedAt: string | null
  trialEndsAt: string | null
  subscriptionStartedAt: string | null
  subscriptionEndsAt: string | null
  paymentConfirmedAt: string | null
  paymentReference: string | null
  activatedAt: string | null
  suspendedAt: string | null
  suspensionReason: string | null
  createdAt: string
  updatedAt: string
}

function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Chargement du profil et de l'entreprise.
  useEffect(() => {
    let actif = true

    const chargerDonnees = async () => {
      try {
        const [profilResultat, entrepriseResultat] =
          await Promise.allSettled([
            api.get('/users/me'),
            api.get('/companies/me'),
          ])

        if (!actif) return

        if (profilResultat.status === 'fulfilled') {
          setProfile(profilResultat.value.data)
        } else {
          console.error(
            'Erreur lors du chargement du profil :',
            profilResultat.reason,
          )
        }

        if (entrepriseResultat.status === 'fulfilled') {
          setCompany(entrepriseResultat.value.data)
        } else {
          console.error(
            "Erreur lors du chargement de l'entreprise :",
            entrepriseResultat.reason,
          )
        }

        if (
          profilResultat.status === 'rejected' ||
          entrepriseResultat.status === 'rejected'
        ) {
          setError(
            'Certaines informations du compte sont indisponibles.',
          )
        }
      } catch (erreur) {
        console.error('Erreur de chargement du dashboard :', erreur)

        if (actif) {
          setError(
            'Impossible de charger les informations du compte.',
          )
        }
      } finally {
        if (actif) {
          setLoading(false)
        }
      }
    }

    chargerDonnees()

    return () => {
      actif = false
    }
  }, [])

  // Formate une date.
  const formaterDate = (date: string | null) => {
    if (!date) return 'Non définie'

    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  // Traduit le statut de l'abonnement.
  const statutAbonnement = (statut?: string) => {
    switch (statut) {
      case 'TRIAL':
        return 'Essai gratuit'
      case 'ACTIVE':
        return 'Abonnement actif'
      case 'EXPIRED':
        return 'Abonnement expiré'
      case 'CANCELLED':
        return 'Abonnement annulé'
      case 'NOT_STARTED':
        return 'Non démarré'
      default:
        return 'Indisponible'
    }
  }

  const dateFinAbonnement =
    company?.subscriptionStatus === 'TRIAL'
      ? company.trialEndsAt
      : company?.subscriptionEndsAt

  return (
    <DashboardLayout companyName={company?.name}>
      <div className="p-5 sm:p-8">

        {/* Bienvenue */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold sm:text-3xl">
            {loading
              ? 'Chargement...'
              : `Bonjour ${profile?.prenom || ''} ${profile?.nom || ''} 👋`}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Bienvenue dans votre espace de gestion.
          </p>
        </div>

        {/* Erreur */}
        {error && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            {error}
          </div>
        )}

        {/* Profil et entreprise */}
        <div className="mb-8 grid gap-5 lg:grid-cols-2">

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-bold text-[#073B3A]">
              Mon profil
            </h2>

            {loading ? (
              <p className="text-sm text-slate-400">
                Chargement du profil...
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <p>
                  <span className="text-slate-500">Nom :</span>{' '}
                  <strong>
                    {profile
                      ? `${profile.prenom} ${profile.nom}`
                      : 'Indisponible'}
                  </strong>
                </p>

                <p>
                  <span className="text-slate-500">E-mail :</span>{' '}
                  {profile?.email || 'Indisponible'}
                </p>

                <p>
                  <span className="text-slate-500">Téléphone :</span>{' '}
                  {profile?.telephone || 'Non renseigné'}
                </p>

                <p>
                  <span className="text-slate-500">Rôle :</span>{' '}
                  {profile?.role?.nom || 'Non défini'}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-bold text-[#073B3A]">
              Mon entreprise
            </h2>

            {loading ? (
              <p className="text-sm text-slate-400">
                Chargement de l'entreprise...
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <p>
                  <span className="text-slate-500">Nom :</span>{' '}
                  <strong>{company?.name || 'Indisponible'}</strong>
                </p>

                <p>
                  <span className="text-slate-500">Adresse :</span>{' '}
                  {company?.address || 'Non renseignée'}
                </p>

                <p>
                  <span className="text-slate-500">Téléphone :</span>{' '}
                  {company?.phone || 'Non renseigné'}
                </p>

                <p>
                  <span className="text-slate-500">E-mail :</span>{' '}
                  {company?.email || 'Non renseigné'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Abonnement */}
        <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-[#073B3A]">
            Mon abonnement
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">Statut</p>
              <p className="mt-1 font-bold text-[#073B3A]">
                {loading
                  ? 'Chargement...'
                  : statutAbonnement(company?.subscriptionStatus)}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Date de fin</p>
              <p className="mt-1 font-bold">
                {loading
                  ? 'Chargement...'
                  : formaterDate(dateFinAbonnement || null)}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Statut du dossier KYC
              </p>
              <p className="mt-1 font-bold">
                {company?.kycStatus || 'Indisponible'}
              </p>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Chiffre d’affaires"
            icon={ChartNoAxesCombined}
          />

          <StatCard
            label="Clients"
            icon={Users}
          />

          <StatCard
            label="Produits"
            icon={Package}
          />

          <StatCard
            label="Ventes"
            icon={ShoppingCart}
          />
        </div>

        {/* Activités */}
        <RecentActivities />
      </div>
    </DashboardLayout>
  )
}

export default Dashboard