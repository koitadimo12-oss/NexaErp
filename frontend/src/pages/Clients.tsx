import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  X,
  Loader2,
} from 'lucide-react'

import {
  obtenirClients,
  creerClient,
  modifierClient,
  supprimerClient,
} from '../services/clientService'

import type {
  Client,
  ClientData,
  TypeClient,
} from '../services/clientService'

const formulaireInitial: ClientData = {
  typeClient: 'PARTICULIER',
  nom: '',
  prenom: '',
  raisonSociale: '',
  email: '',
  telephone: '',
  adresse: '',
  ville: '',
  pays: '',
}

function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [modalOuvert, setModalOuvert] = useState(false)
  const [clientModifie, setClientModifie] = useState<Client | null>(null)
  const [formulaire, setFormulaire] =
    useState<ClientData>(formulaireInitial)

  // Charge les clients depuis l'API.
  const chargerClients = async () => {
    try {
      setChargement(true)
      setErreur('')

      const resultat = await obtenirClients()
      setClients(resultat)
    } catch (error: any) {
      console.error('Erreur lors du chargement des clients :', error)

      setErreur(
        error.response?.data?.message ||
          'Impossible de charger les clients.',
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerClients()
  }, [])

  // Ouvre le formulaire de création.
  const ouvrirCreation = () => {
    setClientModifie(null)
    setFormulaire(formulaireInitial)
    setErreur('')
    setModalOuvert(true)
  }

  // Ouvre le formulaire de modification.
  const ouvrirModification = (client: Client) => {
    setClientModifie(client)

    setFormulaire({
      typeClient: client.typeClient,
      nom: client.nom || '',
      prenom: client.prenom || '',
      raisonSociale: client.raisonSociale || '',
      email: client.email || '',
      telephone: client.telephone || '',
      adresse: client.adresse || '',
      ville: client.ville || '',
      pays: client.pays || '',
    })

    setErreur('')
    setModalOuvert(true)
  }

  // Met à jour un champ du formulaire.
  const modifierChamp = (
    champ: keyof ClientData,
    valeur: string,
  ) => {
    setFormulaire((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }))
  }

  // Crée ou modifie un client.
  const enregistrerClient = async (
    evenement: React.FormEvent<HTMLFormElement>,
  ) => {
    evenement.preventDefault()

    try {
      setEnregistrement(true)
      setErreur('')

      const donnees = {
        ...formulaire,
        nom: formulaire.nom.trim(),
        prenom: formulaire.prenom?.trim() || undefined,
        raisonSociale: formulaire.raisonSociale?.trim() || undefined,
        email: formulaire.email?.trim() || undefined,
        telephone: formulaire.telephone?.trim() || undefined,
        adresse: formulaire.adresse?.trim() || undefined,
        ville: formulaire.ville?.trim() || undefined,
        pays: formulaire.pays?.trim() || undefined,
      }

      if (clientModifie) {
        await modifierClient(clientModifie.id, donnees)
        console.log('Client modifié avec succès.')
      } else {
        await creerClient(donnees)
        console.log('Client créé avec succès.')
      }

      setModalOuvert(false)
      setFormulaire(formulaireInitial)
      setClientModifie(null)

      await chargerClients()
    } catch (error: any) {
      console.error('Erreur lors de l’enregistrement du client :', error)

      const message = error.response?.data?.message
      setErreur(
        Array.isArray(message)
          ? message.join(' ')
          : message || 'Une erreur est survenue.',
      )
    } finally {
      setEnregistrement(false)
    }
  }

  // Supprime un client après confirmation.
  const supprimer = async (client: Client) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le client ${client.nom} ?`,
    )

    if (!confirmation) return

    try {
      await supprimerClient(client.id)

      console.log('Client supprimé avec succès.')
      await chargerClients()
    } catch (error: any) {
      console.error('Erreur lors de la suppression :', error)

      setErreur(
        error.response?.data?.message ||
          'Impossible de supprimer ce client.',
      )
    }
  }

  // Filtre les clients selon la recherche.
  const clientsFiltres = clients.filter((client) => {
    const texte = recherche.toLowerCase()

    return [
      client.nom,
      client.prenom,
      client.raisonSociale,
      client.email,
      client.telephone,
    ]
      .filter(Boolean)
      .some((valeur) => valeur!.toLowerCase().includes(texte))
  })

  return (
    <div className="min-h-screen bg-[#F7F9FC] p-6">
      <div className="mx-auto max-w-7xl">

        {/* En-tête */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#071B49]">
              Gestion des clients
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Consultez et gérez les clients de votre entreprise.
            </p>
          </div>

          <button
            onClick={ouvrirCreation}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#073B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#052D2C]"
          >
            <Plus size={18} />
            Nouveau client
          </button>
        </div>

        {/* Statistique */}
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-[#8ED6C5]/30 p-3 text-[#073B3A]">
              <Users size={24} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total des clients</p>
              <p className="text-2xl font-bold text-[#071B49]">
                {clients.length}
              </p>
            </div>
          </div>
        </div>

        {/* Recherche */}
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <Search size={19} className="text-gray-400" />

          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un client..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {/* Erreur */}
        {erreur && !modalOuvert && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {erreur}
          </div>
        )}

        {/* Tableau */}
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          {chargement ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-[#073B3A]" size={30} />
            </div>
          ) : clientsFiltres.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="mx-auto mb-3 text-gray-300" size={40} />

              <p className="font-semibold text-gray-600">
                Aucun client trouvé
              </p>

              <p className="mt-1 text-sm text-gray-400">
                Ajoutez votre premier client pour commencer.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Client</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">E-mail</th>
                    <th className="px-6 py-4">Téléphone</th>
                    <th className="px-6 py-4">Ville</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {clientsFiltres.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#071B49]">
                          {client.raisonSociale ||
                            `${client.prenom || ''} ${client.nom}`}
                        </p>

                        {client.raisonSociale && (
                          <p className="text-xs text-gray-400">
                            {client.prenom} {client.nom}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-[#8ED6C5]/20 px-3 py-1 text-xs font-medium text-[#073B3A]">
                          {client.typeClient === 'ENTREPRISE'
                            ? 'Entreprise'
                            : 'Particulier'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {client.email || '—'}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {client.telephone || '—'}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {client.ville || '—'}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => ouvrirModification(client)}
                            title="Modifier"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => supprimer(client)}
                            title="Supprimer"
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Formulaire de création et modification */}
      {modalOuvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#071B49]">
                  {clientModifie ? 'Modifier le client' : 'Nouveau client'}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Renseignez les informations du client.
                </p>
              </div>

              <button
                onClick={() => setModalOuvert(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {erreur && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {erreur}
              </div>
            )}

            <form onSubmit={enregistrerClient} className="space-y-4">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Type de client *
                </label>

                <select
                  value={formulaire.typeClient}
                  onChange={(e) =>
                    modifierChamp(
                      'typeClient',
                      e.target.value as TypeClient,
                    )
                  }
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                >
                  <option value="PARTICULIER">Particulier</option>
                  <option value="ENTREPRISE">Entreprise</option>
                </select>
              </div>

              {formulaire.typeClient === 'ENTREPRISE' && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Raison sociale
                  </label>

                  <input
                    type="text"
                    value={formulaire.raisonSociale || ''}
                    onChange={(e) =>
                      modifierChamp('raisonSociale', e.target.value)
                    }
                    maxLength={150}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Nom *
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={formulaire.nom}
                    onChange={(e) => modifierChamp('nom', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Prénom
                  </label>

                  <input
                    type="text"
                    maxLength={100}
                    value={formulaire.prenom || ''}
                    onChange={(e) => modifierChamp('prenom', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    E-mail
                  </label>

                  <input
                    type="email"
                    maxLength={150}
                    value={formulaire.email || ''}
                    onChange={(e) => modifierChamp('email', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Téléphone
                  </label>

                  <input
                    type="tel"
                    maxLength={30}
                    value={formulaire.telephone || ''}
                    onChange={(e) =>
                      modifierChamp('telephone', e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ville
                  </label>

                  <input
                    type="text"
                    maxLength={100}
                    value={formulaire.ville || ''}
                    onChange={(e) => modifierChamp('ville', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Pays
                  </label>

                  <input
                    type="text"
                    maxLength={100}
                    value={formulaire.pays || ''}
                    onChange={(e) => modifierChamp('pays', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Adresse
                </label>

                <textarea
                  rows={2}
                  value={formulaire.adresse || ''}
                  onChange={(e) => modifierChamp('adresse', e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOuvert(false)}
                  className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={enregistrement}
                  className="flex items-center gap-2 rounded-lg bg-[#073B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#052D2C] disabled:opacity-60"
                >
                  {enregistrement && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {clientModifie ? 'Enregistrer les modifications' : 'Créer le client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Clients