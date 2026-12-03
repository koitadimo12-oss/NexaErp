import { X } from 'lucide-react'
import type { Vente } from '../../services/venteService'
import type { Client } from '../../services/clientService'
import type { Product } from '../../services/productService'

interface VenteDetailsProps {
  vente: Vente
  clients: Client[]
  products: Product[]
  onClose: () => void
}

const VenteDetails = ({
  vente,
  clients,
  products,
  onClose,
}: VenteDetailsProps) => {
  const client = clients.find((item) => item.id === vente.clientId)

  const nomClient = client
    ? client.typeClient === 'ENTREPRISE'
      ? client.raisonSociale || client.nom
      : `${client.prenom || ''} ${client.nom}`.trim()
    : 'Client inconnu'

  const formatMontant = (montant: number | string) =>
    `${Number(montant).toLocaleString('fr-FR')} FCFA`

  const obtenirNomProduit = (productId: string) => {
    const produit = products.find((item) => item.id === productId)
    return produit?.nom || 'Produit inconnu'
  }

  const statut = {
    EN_ATTENTE: 'En attente',
    VALIDEE: 'Validée',
    ANNULEE: 'Annulée',
  }[vente.statut]

  const statutStyle = {
    EN_ATTENTE: 'bg-orange-100 text-orange-700',
    VALIDEE: 'bg-green-100 text-green-700',
    ANNULEE: 'bg-red-100 text-red-700',
  }[vente.statut]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="text-xl font-bold text-[#073B3A]">
              Détails de la vente
            </h2>
            <p className="mt-1 text-sm text-gray-500">{vente.reference}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            title="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Client</p>
              <p className="mt-1 font-semibold text-gray-800">{nomClient}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Date de création</p>
              <p className="mt-1 font-semibold text-gray-800">
                {new Date(vente.createdAt).toLocaleString('fr-FR')}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Statut</p>
              <span className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-medium ${statutStyle}`}>
                {statut}
              </span>
            </div>

            <div>
              <p className="text-sm text-gray-500">Nombre d'articles</p>
              <p className="mt-1 font-semibold text-gray-800">
                {vente.lignes?.length || 0}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-gray-800">
              Produits vendus
            </h3>

            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full min-w-[450px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Produit</th>
                    <th className="px-4 py-3">Quantité</th>
                    <th className="px-4 py-3">Prix unitaire</th>
                    <th className="px-4 py-3">Total</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {vente.lignes?.map((ligne) => (
                    <tr key={ligne.id}>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {obtenirNomProduit(ligne.productId)}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {ligne.quantite}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {formatMontant(ligne.prixUnitaire)}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {formatMontant(ligne.totalLigne)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {vente.notes && (
            <div>
              <h3 className="mb-2 font-semibold text-gray-800">Notes</h3>
              <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                {vente.notes}
              </p>
            </div>
          )}

          <div className="rounded-lg bg-[#F2EFE9] p-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-700">Montant total</span>
              <span className="text-xl font-bold text-[#073B3A]">
                {formatMontant(vente.montantTotal)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#073B3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#052e2d]"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}

export default VenteDetails