import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FolderOpen,
  RefreshCw,
  X,
  CheckCircle,
  XCircle,
  Tag,
} from 'lucide-react'

import {
  obtenirCategories,
  creerCategorie,
  modifierCategorie,
  supprimerCategorie,
  type Category,
  type CategoryData,
} from '../services/categoryService'

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  const [modalOuvert, setModalOuvert] = useState(false)
  const [categorieSelectionnee, setCategorieSelectionnee] =
    useState<Category | null>(null)

  const [nom, setNom] = useState('')
  const [description, setDescription] = useState('')
  const [enregistrement, setEnregistrement] = useState(false)

  // Chargement des catégories.
  const chargerCategories = async () => {
    try {
      setChargement(true)
      setErreur('')

      const donnees = await obtenirCategories()
      setCategories(donnees)
    } catch (error: any) {
      setErreur(
        error.response?.data?.message ||
          'Impossible de récupérer les catégories.',
      )
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerCategories()
  }, [])

  // Recherche des catégories.
  const categoriesFiltrees = useMemo(() => {
    const terme = recherche.toLowerCase().trim()

    if (!terme) return categories

    return categories.filter(
      (categorie) =>
        categorie.nom.toLowerCase().includes(terme) ||
        categorie.description?.toLowerCase().includes(terme),
    )
  }, [categories, recherche])

  const totalCategories = categories.length

  const categoriesActives = categories.filter(
    (categorie) => categorie.isActive,
  ).length

  // Ouvre le formulaire de création.
  const ouvrirCreation = () => {
    setCategorieSelectionnee(null)
    setNom('')
    setDescription('')
    setErreur('')
    setSucces('')
    setModalOuvert(true)
  }

  // Ouvre le formulaire de modification.
  const ouvrirModification = (categorie: Category) => {
    setCategorieSelectionnee(categorie)
    setNom(categorie.nom)
    setDescription(categorie.description || '')
    setErreur('')
    setSucces('')
    setModalOuvert(true)
  }

  // Ferme le formulaire.
  const fermerModal = () => {
    if (enregistrement) return

    setModalOuvert(false)
    setCategorieSelectionnee(null)
    setNom('')
    setDescription('')
  }

  // Création ou modification.
  const enregistrerCategorie = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (!nom.trim()) {
      setErreur('Le nom de la catégorie est obligatoire.')
      return
    }

    const donnees: CategoryData = {
      nom: nom.trim(),
      description: description.trim(),
    }

    try {
      setEnregistrement(true)
      setErreur('')

      if (categorieSelectionnee) {
        await modifierCategorie(
          categorieSelectionnee.id,
          donnees,
        )
        setSucces('Catégorie modifiée avec succès.')
      } else {
        await creerCategorie(donnees)
        setSucces('Catégorie créée avec succès.')
      }

      setModalOuvert(false)
      setCategorieSelectionnee(null)
      setNom('')
      setDescription('')

      await chargerCategories()
    } catch (error: any) {
      setErreur(
        error.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement.",
      )
    } finally {
      setEnregistrement(false)
    }
  }

  // Activation ou désactivation.
  const changerStatut = async (categorie: Category) => {
    try {
      setErreur('')
      setSucces('')

      await modifierCategorie(categorie.id, {
        isActive: !categorie.isActive,
      })

      setSucces(
        categorie.isActive
          ? 'Catégorie désactivée.'
          : 'Catégorie activée.',
      )

      await chargerCategories()
    } catch (error: any) {
      setErreur(
        error.response?.data?.message ||
          'Impossible de modifier le statut.',
      )
    }
  }

  // Suppression.
  const supprimer = async (categorie: Category) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer la catégorie "${categorie.nom}" ? Cette action est définitive.`,
    )

    if (!confirmation) return

    try {
      setErreur('')
      setSucces('')

      await supprimerCategorie(categorie.id)

      setSucces('Catégorie supprimée avec succès.')

      await chargerCategories()
    } catch (error: any) {
      setErreur(
        error.response?.data?.message ||
          'Impossible de supprimer cette catégorie.',
      )
    }
  }

  return (
    <div className="min-h-screen bg-[#F2EFE9] p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* En-tête */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#D47745]">
              <Tag size={16} />
              Gestion commerciale
            </div>

            <h1 className="text-3xl font-bold text-[#073B3A]">
              Catégories
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Organisez vos produits en différentes catégories.
            </p>
          </div>

          <button
            onClick={ouvrirCreation}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#073B3A] px-5 py-3 font-semibold text-white transition hover:bg-[#0A514F]"
          >
            <Plus size={19} />
            Nouvelle catégorie
          </button>
        </div>

        {/* Messages */}
        {erreur && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{erreur}</span>

            <button onClick={() => setErreur('')}>
              <X size={18} />
            </button>
          </div>
        )}

        {succes && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <span>{succes}</span>

            <button onClick={() => setSucces('')}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* Statistiques */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Total des catégories
                </p>

                <p className="mt-2 text-3xl font-bold text-[#073B3A]">
                  {totalCategories}
                </p>
              </div>

              <div className="rounded-xl bg-[#8ED6C5]/30 p-3 text-[#073B3A]">
                <FolderOpen size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Catégories actives
                </p>

                <p className="mt-2 text-3xl font-bold text-green-600">
                  {categoriesActives}
                </p>
              </div>

              <div className="rounded-xl bg-green-100 p-3 text-green-600">
                <CheckCircle size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Tableau */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center">
            <div>
              <h2 className="font-bold text-[#073B3A]">
                Liste des catégories
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {categoriesFiltrees.length} résultat(s)
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  placeholder="Rechercher une catégorie..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#073B3A] sm:w-64"
                />
              </div>

              <button
                onClick={chargerCategories}
                disabled={chargement}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-[#073B3A] transition hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={chargement ? 'animate-spin' : ''}
                />
                Actualiser
              </button>
            </div>
          </div>

          {chargement ? (
            <div className="flex flex-col items-center justify-center py-16">
              <RefreshCw className="mb-3 animate-spin text-[#073B3A]" size={30} />
              <p className="text-sm text-gray-500">
                Chargement des catégories...
              </p>
            </div>
          ) : categoriesFiltrees.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-4 rounded-full bg-[#8ED6C5]/20 p-5 text-[#073B3A]">
                <FolderOpen size={35} />
              </div>

              <h3 className="font-semibold text-[#073B3A]">
                Aucune catégorie trouvée
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {recherche
                  ? 'Essayez une autre recherche.'
                  : 'Commencez par créer votre première catégorie.'}
              </p>

              {!recherche && (
                <button
                  onClick={ouvrirCreation}
                  className="mt-5 flex items-center gap-2 rounded-xl bg-[#073B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A514F]"
                >
                  <Plus size={17} />
                  Créer une catégorie
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Catégorie</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4">Date de création</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {categoriesFiltrees.map((categorie) => (
                    <tr
                      key={categorie.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-[#8ED6C5]/20 p-2 text-[#073B3A]">
                            <Tag size={18} />
                          </div>

                          <span className="font-semibold text-[#073B3A]">
                            {categorie.nom}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-6 py-4 text-sm text-gray-600">
                        {categorie.description || 'Aucune description'}
                      </td>

                      <td className="px-6 py-4">
                        {categorie.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            <CheckCircle size={13} />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                            <XCircle size={13} />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(categorie.createdAt).toLocaleDateString(
                          'fr-FR',
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => changerStatut(categorie)}
                            title={
                              categorie.isActive
                                ? 'Désactiver'
                                : 'Activer'
                            }
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-green-50 hover:text-green-600"
                          >
                            {categorie.isActive ? (
                              <XCircle size={18} />
                            ) : (
                              <CheckCircle size={18} />
                            )}
                          </button>

                          <button
                            onClick={() => ouvrirModification(categorie)}
                            title="Modifier"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            onClick={() => supprimer(categorie)}
                            title="Supprimer"
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={18} />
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

      {/* Modal création / modification */}
      {modalOuvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-[#073B3A]">
                  {categorieSelectionnee
                    ? 'Modifier la catégorie'
                    : 'Nouvelle catégorie'}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Renseignez les informations de la catégorie.
                </p>
              </div>

              <button
                onClick={fermerModal}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={enregistrerCategorie} className="p-5">
              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nom de la catégorie *
                </label>

                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  maxLength={100}
                  required
                  placeholder="Ex : Informatique"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#073B3A] focus:ring-2 focus:ring-[#8ED6C5]/30"
                />
              </div>

              <div className="mb-6">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="Décrivez cette catégorie..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#073B3A] focus:ring-2 focus:ring-[#8ED6C5]/30"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {description.length}/500
                </p>
              </div>

              {erreur && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {erreur}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fermerModal}
                  disabled={enregistrement}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={enregistrement}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#073B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0A514F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {enregistrement && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {enregistrement
                    ? 'Enregistrement...'
                    : categorieSelectionnee
                      ? 'Enregistrer les modifications'
                      : 'Créer la catégorie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Categories