import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Menu,
  Bell,
  Truck,
} from 'lucide-react'

import api from '../services/api'

// Structure du profil retourné par le backend.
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

// Structure de l'entreprise retournée par le backend.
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
  const navigate = useNavigate()
  const location = useLocation()

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Charge les informations du compte et de l'entreprise.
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
          setError('Certaines informations du compte sont indisponibles.')
        }
      } catch (erreur) {
        console.error('Erreur de chargement du dashboard :', erreur)

        if (actif) {
          setError('Impossible de charger les informations du compte.')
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

  // Déconnecte l'utilisateur.
  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/connexion', { replace: true })
  }

  // Éléments du menu latéral.
  const menuItems = [
    { label: 'Tableau de bord', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Clients', icon: Users, path: '/clients' },
    { label: 'Fournisseurs', icon: Truck, path: '/fournisseurs' },
    { label: 'Produits', icon: Package },
    { label: 'Catégories', icon: Package },
    { label: 'Stocks', icon: Package },
    { label: 'Ventes', icon: ShoppingCart },
    { label: 'Achats', icon: ShoppingCart },
    { label: 'Utilisateurs', icon: Users },
    { label: 'Rôles et permissions', icon: Settings },
    { label: 'Statistiques', icon: ChartNoAxesCombined },
    { label: 'Paramètres', icon: Settings },
  ]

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
    <div className="min-h-screen bg-[#F7F9FC] text-[#071B49]">
      {/* Barre latérale */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex h-20 items-center border-b border-slate-100 px-6">
          <h1 className="text-2xl font-black text-[#0866E9]">
            NexaERP
          </h1>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          {menuItems.map((item) => {
            const Icon = item.icon
            const actif = location.pathname === item.path

            return (
              <button
                key={item.label}
                onClick={() => item.path && navigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  actif
                    ? 'bg-[#0866E9] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <main className="md:ml-64">
        {/* En-tête */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button className="text-slate-600 md:hidden">
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-bold">
                Tableau de bord
              </h2>

              <p className="text-xs text-slate-500">
                {company?.name || 'NexaERP'}
              </p>
            </div>
          </div>

          <button className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100">
            <Bell size={21} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
          </button>
        </header>

        {/* Corps */}
        <div className="p-5 sm:p-8">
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

          {/* Erreur de chargement */}
          {error && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
              {error}
            </div>
          )}

          {/* Informations du compte */}
          <div className="mb-8 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-bold">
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
              <h2 className="mb-4 font-bold">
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

          {/* Informations sur l'abonnement */}
          <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-bold">
              Mon abonnement
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500">
                  Statut
                </p>

                <p className="mt-1 font-bold text-[#0866E9]">
                  {loading
                    ? 'Chargement...'
                    : statutAbonnement(company?.subscriptionStatus)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Date de fin
                </p>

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

          {/* Cartes statistiques */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Chiffre d’affaires',
                icon: ChartNoAxesCombined,
              },
              { label: 'Clients', icon: Users },
              { label: 'Produits', icon: Package },
              { label: 'Ventes', icon: ShoppingCart },
            ].map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>

                    <div className="rounded-xl bg-blue-50 p-3 text-[#0866E9]">
                      <Icon size={21} />
                    </div>
                  </div>

                  <p className="mt-5 text-2xl font-bold">
                    —
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Données à connecter
                  </p>
                </div>
              )
            })}
          </div>

          {/* Activités récentes */}
          <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">
              Activités récentes
            </h2>

            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <ChartNoAxesCombined size={40} className="text-slate-300" />

              <p className="mt-4 font-medium text-slate-600">
                Aucune activité pour le moment
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Les activités de votre entreprise apparaîtront ici.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard