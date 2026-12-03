import { Eye, Ban } from 'lucide-react'
import type { Vente } from '../../services/venteService'
import type { Client } from '../../services/clientService'

interface VenteTableProps {
  ventes: Vente[]
  clients: Client[]
  loading: boolean
  onView: (vente: Vente) => void
  onCancel: (vente: Vente) => void
}

const VenteTable = ({
  ventes,
  clients,
  loading,
  onView,
  onCancel,
}: VenteTableProps) => {
  const obtenirNomClient = (clientId: string) => {
    const client = clients.find((item) => item.id === clientId)

    if (!client) return 'Client inconnu'

    return client.typeClient === 'ENTREPRISE'
      ? client.raisonSociale || client.nom
      : `${client.prenom || ''} ${client.nom}`.trim()
  }

  const formaterMontant = (montant: number | string) =>
    `${Number(montant).toLocaleString('fr-FR')} FCFA`

  const obtenirStatut = (statut: Vente['statut']) => {
    switch (statut) {
      case 'VALIDEE':
        return {
          texte: 'Validée',
          style: 'bg-green-100 text-green-700',
        }
      case 'ANNULEE':
        return {
          texte: 'Annulée',
          style: 'bg-red-100 text-red-700',
        }
      default:
        return {
          texte: 'En attente',
          style: 'bg-orange-100 text-orange-700',
        }
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
        Chargement des ventes...
      </div>
    )
  }

  if (ventes.length === 0) {
    return (
      <div className="rounded-xl bg-white p-10 text-center shadow-sm">
        <p className="font-medium text-gray-700">Aucune vente enregistrée</p>
        <p className="mt-1 text-sm text-gray-500">
          Les ventes créées apparaîtront ici.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-5 py-4">Référence</th>
              <th className="px-5 py-4">Client</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Articles</th>
              <th className="px-5 py-4">Montant total</th>
              <th className="px-5 py-4">Statut</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 text-sm">
            {ventes.map((vente) => {
              const statut = obtenirStatut(vente.statut)

              return (
                <tr key={vente.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 font-semibold text-[#073B3A]">
                    {vente.reference}
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {obtenirNomClient(vente.clientId)}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {new Date(vente.createdAt).toLocaleDateString('fr-FR')}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {vente.lignes?.length || 0}
                  </td>

                  <td className="px-5 py-4 font-medium text-gray-800">
                    {formaterMontant(vente.montantTotal)}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statut.style}`}>
                      {statut.texte}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onView(vente)}
                        title="Voir les détails"
                        className="rounded-lg p-2 text-[#073B3A] hover:bg-[#8ED6C5]/30"
                      >
                        <Eye size={18} />
                      </button>

                      {vente.statut !== 'ANNULEE' && (
                        <button
                          type="button"
                          onClick={() => onCancel(vente)}
                          title="Annuler la vente"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Ban size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default VenteTable