import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Truck,
  Mail,
  Phone,
  MapPin,
  Building2,
  User,
  RefreshCw,
} from 'lucide-react'

import {
  obtenirFournisseurs,
  creerFournisseur,
  modifierFournisseur,
  supprimerFournisseur,
  type Fournisseur,
  type FournisseurData,
  type TypeFournisseur,
} from '../services/fournisseurService'

function Fournisseurs() {
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([])
  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [modalOuvert, setModalOuvert] = useState(false)
  const [fournisseurSelectionne, setFournisseurSelectionne] =
    useState<Fournisseur | null>(null)
  const [suppression, setSuppression] = useState<string | null>(null)

  const [formulaire, setFormulaire] = useState<FournisseurData>({
    typeFournisseur: 'ENTREPRISE',
    nom: '',
    prenom: '',
    raisonSociale: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: '',
  })

  // Charge les fournisseurs.
  const chargerFournisseurs = async () => {
    try {
      setChargement(true)
      setErreur('')

      const donnees = await obtenirFournisseurs()
      setFournisseurs(donnees)
    } catch (error: any) {
      console.error('Erreur chargement fournisseurs:', error)
      setErreur(
        error.response?.data?.message ||
          'Impossible de charger les fournisseurs.',
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerFournisseurs()
  }, [])

  // Filtre les fournisseurs.
  const fournisseursFiltres = useMemo(() => {
    const terme = recherche.toLowerCase().trim()

    return fournisseurs.filter((fournisseur) => {
      const texte = [
        fournisseur.nom,
        fournisseur.prenom,
        fournisseur.raisonSociale,
        fournisseur.email,
        fournisseur.telephone,
        fournisseur.ville,
        fournisseur.pays,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return texte.includes(terme)
    })
  }, [fournisseurs, recherche])

  // Réinitialise le formulaire.
  const reinitialiserFormulaire = () => {
    setFormulaire({
      typeFournisseur: 'ENTREPRISE',
      nom: '',
      prenom: '',
      raisonSociale: '',
      email: '',
      telephone: '',
      adresse: '',
      ville: '',
      pays: '',
    })

    setFournisseurSelectionne(null)
  }

  // Ouvre le formulaire de création.
  const ouvrirCreation = () => {
    reinitialiserFormulaire()
    setErreur('')
    setModalOuvert(true)
  }

  // Ouvre le formulaire de modification.
  const ouvrirModification = (fournisseur: Fournisseur) => {
    setFournisseurSelectionne(fournisseur)

    setFormulaire({
      typeFournisseur: fournisseur.typeFournisseur,
      nom: fournisseur.nom,
      prenom: fournisseur.prenom || '',
      raisonSociale: fournisseur.raisonSociale || '',
      email: fournisseur.email || '',
      telephone: fournisseur.telephone || '',
      adresse: fournisseur.adresse || '',
      ville: fournisseur.ville || '',
      pays: fournisseur.pays || '',
    })

    setErreur('')
    setModalOuvert(true)
  }

  // Modifie les champs du formulaire.
  const modifierChamp = (
    champ: keyof FournisseurData,
    valeur: string,
  ) => {
    setFormulaire((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }))
  }

  // Enregistre le fournisseur.
  const enregistrerFournisseur = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    try {
      setErreur('')

      const donnees: FournisseurData = {
        typeFournisseur: formulaire.typeFournisseur,
        nom: formulaire.nom.trim(),
        prenom: formulaire.prenom?.trim() || undefined,
        raisonSociale: formulaire.raisonSociale?.trim() || undefined,
        email: formulaire.email?.trim() || undefined,
        telephone: formulaire.telephone?.trim() || undefined,
        adresse: formulaire.adresse?.trim() || undefined,
        ville: formulaire.ville?.trim() || undefined,
        pays: formulaire.pays?.trim() || undefined,
      }

      if (fournisseurSelectionne) {
        await modifierFournisseur(fournisseurSelectionne.id, donnees)
      } else {
        await creerFournisseur(donnees)
      }

      await chargerFournisseurs()
      setModalOuvert(false)
      reinitialiserFormulaire()
    } catch (error: any) {
      console.error('Erreur enregistrement fournisseur:', error)

      const message = error.response?.data?.message

      setErreur(
        Array.isArray(message)
          ? message.join(' ')
          : message || 'Impossible d’enregistrer le fournisseur.',
      )
    }
  }

  // Supprime un fournisseur.
  const confirmerSuppression = async (id: string) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce fournisseur ?')) {
      return
    }

    try {
      setSuppression(id)
      setErreur('')

      await supprimerFournisseur(id)
      await chargerFournisseurs()
    } catch (error: any) {
      console.error('Erreur suppression fournisseur:', error)

      setErreur(
        error.response?.data?.message ||
          'Impossible de supprimer ce fournisseur.',
      )
    } finally {
      setSuppression(null)
    }
  }

  // Affiche le nom du fournisseur.
  const afficherNom = (fournisseur: Fournisseur) => {
    if (fournisseur.typeFournisseur === 'ENTREPRISE') {
      return fournisseur.raisonSociale || fournisseur.nom
    }

    return `${fournisseur.prenom || ''} ${fournisseur.nom}`.trim()
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] p-4 text-[#071B49] sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* En-tête */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Truck size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Fournisseurs
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Gérez vos partenaires et fournisseurs.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={ouvrirCreation}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#073B3A] px-5 py-3 font-medium text-white transition hover:bg-[#0B5553]"
          >
            <Plus size={20} />
            Nouveau fournisseur
          </button>
        </div>

        {/* Statistiques */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total fournisseurs</p>

            <p className="mt-2 text-3xl font-bold">
              {fournisseurs.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Résultats de recherche
            </p>

            <p className="mt-2 text-3xl font-bold text-[#073B3A]">
              {fournisseursFiltres.length}
            </p>
          </div>
        </div>

        {/* Recherche */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />

            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un fournisseur..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 outline-none transition focus:border-[#073B3A]"
            />
          </div>

          <button
            onClick={chargerFournisseurs}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 transition hover:bg-gray-50"
          >
            <RefreshCw size={18} />
            Actualiser
          </button>
        </div>

        {/* Erreur */}
        {erreur && !modalOuvert && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {erreur}
          </div>
        )}

        {/* Tableau */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Fournisseur
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Type
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Contact
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Localisation
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {chargement ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex items-center justify-center gap-2 text-gray-500">
                        <RefreshCw className="animate-spin" size={20} />
                        Chargement...
                      </div>
                    </td>
                  </tr>
                ) : fournisseursFiltres.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3 text-gray-400">
                        <Truck size={40} />

                        <p>
                          {recherche
                            ? 'Aucun fournisseur trouvé.'
                            : 'Aucun fournisseur enregistré.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  fournisseursFiltres.map((fournisseur) => (
                    <tr
                      key={fournisseur.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            {fournisseur.typeFournisseur === 'ENTREPRISE' ? (
                              <Building2 size={20} />
                            ) : (
                              <User size={20} />
                            )}
                          </div>

                          <div>
                            <p className="font-semibold">
                              {afficherNom(fournisseur)}
                            </p>

                            {fournisseur.typeFournisseur === 'ENTREPRISE' &&
                              fournisseur.nom && (
                                <p className="text-xs text-gray-500">
                                  Contact : {fournisseur.nom}
                                  {fournisseur.prenom
                                    ? ` ${fournisseur.prenom}`
                                    : ''}
                                </p>
                              )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-medium">
                          {fournisseur.typeFournisseur === 'ENTREPRISE'
                            ? 'Entreprise'
                            : 'Particulier'}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {fournisseur.email && (
                            <p className="flex items-center gap-2 text-sm text-gray-600">
                              <Mail size={15} />
                              {fournisseur.email}
                            </p>
                          )}

                          {fournisseur.telephone && (
                            <p className="flex items-center gap-2 text-sm text-gray-600">
                              <Phone size={15} />
                              {fournisseur.telephone}
                            </p>
                          )}

                          {!fournisseur.email &&
                            !fournisseur.telephone && (
                              <span className="text-sm text-gray-400">
                                Aucun contact
                              </span>
                            )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-1 text-sm text-gray-600">
                          {fournisseur.ville && (
                            <p className="flex items-center gap-2">
                              <MapPin size={15} />
                              {fournisseur.ville}
                            </p>
                          )}

                          {fournisseur.pays && (
                            <p className="pl-5 text-xs text-gray-500">
                              {fournisseur.pays}
                            </p>
                          )}

                          {!fournisseur.ville &&
                            !fournisseur.pays && (
                              <span className="text-gray-400">
                                Non renseignée
                              </span>
                            )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() =>
                              ouvrirModification(fournisseur)
                            }
                            title="Modifier"
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            onClick={() =>
                              confirmerSuppression(fournisseur.id)
                            }
                            disabled={suppression === fournisseur.id}
                            title="Supprimer"
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {suppression === fournisseur.id ? (
                              <RefreshCw
                                size={18}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={18} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pied du tableau */}
          {!chargement && (
            <div className="border-t border-gray-100 px-6 py-4 text-sm text-gray-500">
              {fournisseursFiltres.length} fournisseur(s) affiché(s)
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOuvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* En-tête modal */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-xl font-bold">
                  {fournisseurSelectionne
                    ? 'Modifier le fournisseur'
                    : 'Nouveau fournisseur'}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Renseignez les informations du fournisseur.
                </p>
              </div>

              <button
                onClick={() => {
                  setModalOuvert(false)
                  reinitialiserFormulaire()
                }}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Formulaire */}
            <form
              onSubmit={enregistrerFournisseur}
              className="space-y-5 p-6"
            >
              {erreur && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {erreur}
                </div>
              )}

              {/* Type */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Type de fournisseur *
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {(
                    ['ENTREPRISE', 'PARTICULIER'] as TypeFournisseur[]
                  ).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => modifierChamp('typeFournisseur', type)}
                      className={`rounded-xl border p-4 text-sm font-medium transition ${
                        formulaire.typeFournisseur === type
                          ? 'border-[#073B3A] bg-[#073B3A]/5 text-[#073B3A]'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="mb-2 flex justify-center">
                        {type === 'ENTREPRISE' ? (
                          <Building2 size={22} />
                        ) : (
                          <User size={22} />
                        )}
                      </div>

                      {type === 'ENTREPRISE'
                        ? 'Entreprise'
                        : 'Particulier'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Informations */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {formulaire.typeFournisseur === 'ENTREPRISE' && (
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium">
                      Raison sociale *
                    </label>

                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={formulaire.raisonSociale || ''}
                      onChange={(e) =>
                        modifierChamp('raisonSociale', e.target.value)
                      }
                      placeholder="Nom de l'entreprise"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    {formulaire.typeFournisseur === 'ENTREPRISE'
                      ? 'Nom du contact *'
                      : 'Nom *'}
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={formulaire.nom}
                    onChange={(e) => modifierChamp('nom', e.target.value)}
                    placeholder="Nom"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Prénom
                  </label>

                  <input
                    type="text"
                    maxLength={100}
                    value={formulaire.prenom || ''}
                    onChange={(e) =>
                      modifierChamp('prenom', e.target.value)
                    }
                    placeholder="Prénom"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Email
                  </label>

                  <input
                    type="email"
                    maxLength={150}
                    value={formulaire.email || ''}
                    onChange={(e) =>
                      modifierChamp('email', e.target.value)
                    }
                    placeholder="contact@entreprise.com"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Téléphone
                  </label>

                  <input
                    type="tel"
                    maxLength={30}
                    value={formulaire.telephone || ''}
                    onChange={(e) =>
                      modifierChamp('telephone', e.target.value)
                    }
                    placeholder="+221..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">
                    Adresse
                  </label>

                  <input
                    type="text"
                    value={formulaire.adresse || ''}
                    onChange={(e) =>
                      modifierChamp('adresse', e.target.value)
                    }
                    placeholder="Adresse complète"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Ville
                  </label>

                  <input
                    type="text"
                    maxLength={100}
                    value={formulaire.ville || ''}
                    onChange={(e) =>
                      modifierChamp('ville', e.target.value)
                    }
                    placeholder="Ville"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Pays
                  </label>

                  <input
                    type="text"
                    maxLength={100}
                    value={formulaire.pays || ''}
                    onChange={(e) =>
                      modifierChamp('pays', e.target.value)
                    }
                    placeholder="Pays"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#073B3A]"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setModalOuvert(false)
                    reinitialiserFormulaire()
                  }}
                  className="rounded-xl border border-gray-200 px-5 py-3 font-medium transition hover:bg-gray-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#073B3A] px-5 py-3 font-medium text-white transition hover:bg-[#0B5553]"
                >
                  {fournisseurSelectionne
                    ? 'Enregistrer les modifications'
                    : 'Créer le fournisseur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Fournisseurs