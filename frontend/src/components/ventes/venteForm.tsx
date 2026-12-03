import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { Client } from '../../services/clientService'
import type { Product } from '../../services/productService'
import type { CreateVenteData } from '../../services/venteService'

interface VenteFormProps {
  clients: Client[]
  products: Product[]
  submitting: boolean
  onSubmit: (data: CreateVenteData) => void
  onCancel: () => void
}

interface LigneFormulaire {
  productId: string
  quantite: number
}

const VenteForm = ({
  clients,
  products,
  submitting,
  onSubmit,
  onCancel,
}: VenteFormProps) => {
  const [clientId, setClientId] = useState('')
  const [lignes, setLignes] = useState<LigneFormulaire[]>([
    { productId: '', quantite: 1 },
  ])
  const [notes, setNotes] = useState('')

  // Met à jour une ligne du formulaire.
  const modifierLigne = (
    index: number,
    champ: keyof LigneFormulaire,
    valeur: string | number,
  ) => {
    setLignes((anciennes) =>
      anciennes.map((ligne, i) =>
        i === index ? { ...ligne, [champ]: valeur } : ligne,
      ),
    )
  }

  // Ajoute une nouvelle ligne de produit.
  const ajouterLigne = () => {
    setLignes((anciennes) => [
      ...anciennes,
      { productId: '', quantite: 1 },
    ])
  }

  // Supprime une ligne de produit.
  const supprimerLigne = (index: number) => {
    setLignes((anciennes) => anciennes.filter((_, i) => i !== index))
  }

  const obtenirPrix = (productId: string) => {
    const produit = products.find((item) => item.id === productId)
    return produit ? Number(produit.prixVente) : 0
  }

  const total = lignes.reduce(
    (somme, ligne) =>
      somme + obtenirPrix(ligne.productId) * ligne.quantite,
    0,
  )

  // Vérifie les données avant de transmettre la vente à la page.
  const gererSoumission = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!clientId || lignes.length === 0) return

    const lignesValides = lignes.filter(
      (ligne) => ligne.productId && ligne.quantite > 0,
    )

    if (lignesValides.length !== lignes.length) return

    onSubmit({
      clientId,
      lignes: lignesValides,
      notes: notes.trim() || undefined,
    })
  }

  const clientsActifs = clients.filter((client) => client.estActif)
  const produitsActifs = products.filter((product) => product.isActive)

  const formatMontant = (montant: number) =>
    `${montant.toLocaleString('fr-FR')} FCFA`

  return (
    <form onSubmit={gererSoumission} className="space-y-6">
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Client *
        </label>

        <select
          required
          value={clientId}
          onChange={(event) => setClientId(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#073B3A]"
        >
          <option value="">Sélectionner un client</option>
          {clientsActifs.map((client) => (
            <option key={client.id} value={client.id}>
              {client.typeClient === 'ENTREPRISE'
                ? client.raisonSociale || client.nom
                : `${client.prenom || ''} ${client.nom}`.trim()}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">Produits</h3>

          <button
            type="button"
            onClick={ajouterLigne}
            className="flex items-center gap-2 rounded-lg bg-[#073B3A]/10 px-3 py-2 text-sm font-medium text-[#073B3A] hover:bg-[#073B3A]/20"
          >
            <Plus size={16} />
            Ajouter un produit
          </button>
        </div>

        <div className="space-y-3">
          {lignes.map((ligne, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 p-3 sm:grid-cols-[1fr_120px_44px]"
            >
              <div>
                <label className="mb-1 block text-xs text-gray-500">
                  Produit *
                </label>

                <select
                  required
                  value={ligne.productId}
                  onChange={(event) =>
                    modifierLigne(index, 'productId', event.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#073B3A]"
                >
                  <option value="">Sélectionner un produit</option>
                  {produitsActifs.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.nom} — {formatMontant(Number(product.prixVente))}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-500">
                  Quantité *
                </label>

                <input
                  type="number"
                  min="1"
                  required
                  value={ligne.quantite}
                  onChange={(event) =>
                    modifierLigne(
                      index,
                      'quantite',
                      Math.max(1, Number(event.target.value)),
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#073B3A]"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  disabled={lignes.length === 1}
                  onClick={() => supprimerLigne(index)}
                  title="Supprimer cette ligne"
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              {ligne.productId && (
                <p className="text-sm text-gray-500 sm:col-span-3">
                  Sous-total :{' '}
                  <span className="font-semibold text-gray-800">
                    {formatMontant(
                      obtenirPrix(ligne.productId) * ligne.quantite,
                    )}
                  </span>
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Notes (facultatif)
        </label>

        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Ajouter une remarque sur cette vente..."
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#073B3A]"
        />
      </div>

      <div className="rounded-lg bg-[#F2EFE9] p-4">
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-700">Montant total estimé</span>
          <span className="text-xl font-bold text-[#073B3A]">
            {formatMontant(total)}
          </span>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Le montant définitif est calculé par le serveur.
        </p>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Annuler
        </button>

        <button
          type="submit"
          disabled={submitting || clientsActifs.length === 0 || produitsActifs.length === 0}
          className="rounded-lg bg-[#073B3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#052e2d] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Enregistrement...' : 'Créer la vente'}
        </button>
      </div>
    </form>
  )
}

export default VenteForm