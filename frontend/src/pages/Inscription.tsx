import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { inscription } from '../services/authService'

function Inscription() {
  const navigate = useNavigate()

  // Initialise les données du formulaire.
  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    motDePasse: '',
    nomEntreprise: '',
    slugEntreprise: '',
  })

  // Gère le chargement et les messages.
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')

  // Met à jour les champs du formulaire.
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Génère un identifiant valide à partir du nom de l'entreprise.
  const genererSlug = (value: string) => {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  // Envoie les données d'inscription au backend.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setMessage('')
    setErreur('')
    setLoading(true)

    console.log('[INSCRIPTION] Début de l’inscription.')

    try {
      const resultat = await inscription(formData)

      // Vérifie la présence du token JWT.
      if (!resultat.access_token) {
        throw new Error('Le serveur n’a pas retourné de token JWT.')
      }

      // Enregistre le JWT pour les prochaines requêtes.
      localStorage.setItem('access_token', resultat.access_token)

      console.log('[INSCRIPTION] Inscription réussie.')

      setMessage(resultat.message || 'Inscription réussie.')

      // Redirige vers le tableau de bord.
      navigate('/dashboard', { replace: true })
    } catch (error: unknown) {
      console.error('[INSCRIPTION] Échec de l’inscription :', error)

      // Récupère le message d'erreur du backend.
      const data = (
        error as {
          response?: {
            data?: {
              message?: string | string[]
            }
          }
          message?: string
        }
      ).response?.data

      const messageErreur = Array.isArray(data?.message)
        ? data.message.join(' ')
        : data?.message

      setErreur(
        messageErreur ||
          (error instanceof Error
            ? error.message
            : "Une erreur est survenue lors de l'inscription."),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg space-y-4 rounded-xl bg-white p-8 shadow"
      >
        <h1 className="text-2xl font-bold">
          Créer un compte NexaERP
        </h1>

        {/* Informations personnelles */}
        <div>
          <label className="block mb-1">Prénom</label>
          <input
            type="text"
            name="prenom"
            value={formData.prenom}
            onChange={handleChange}
            required
            maxLength={100}
            className="w-full rounded border p-3"
          />
        </div>

        <div>
          <label className="block mb-1">Nom</label>
          <input
            type="text"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
            required
            maxLength={100}
            className="w-full rounded border p-3"
          />
        </div>

        <div>
          <label className="block mb-1">Adresse e-mail</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            maxLength={150}
            className="w-full rounded border p-3"
          />
        </div>

        <div>
          <label className="block mb-1">Mot de passe</label>
          <input
            type="password"
            name="motDePasse"
            value={formData.motDePasse}
            onChange={handleChange}
            required
            minLength={12}
            maxLength={128}
            className="w-full rounded border p-3"
          />
          <p className="mt-1 text-sm text-gray-500">
            12 caractères minimum.
          </p>
        </div>

        {/* Informations sur l'entreprise */}
        <div>
          <label className="block mb-1">Nom de l'entreprise</label>
          <input
            type="text"
            name="nomEntreprise"
            value={formData.nomEntreprise}
            onChange={handleChange}
            onBlur={() =>
              setFormData((prev) => ({
                ...prev,
                slugEntreprise: genererSlug(prev.nomEntreprise),
              }))
            }
            required
            maxLength={150}
            className="w-full rounded border p-3"
          />
        </div>

        <div>
          <label className="block mb-1">
            Identifiant de l'entreprise
          </label>
          <input
            type="text"
            name="slugEntreprise"
            value={formData.slugEntreprise}
            onChange={handleChange}
            required
            maxLength={100}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            className="w-full rounded border p-3"
          />
          <p className="mt-1 text-sm text-gray-500">
            Lettres minuscules, chiffres et tirets uniquement.
          </p>
        </div>

        {/* Affichage des messages */}
        {message && (
          <p className="rounded bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {erreur && (
          <p className="rounded bg-red-100 p-3 text-red-700">
            {erreur}
          </p>
        )}

        {/* Bouton de soumission */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-[#073B3A] p-3 text-white disabled:opacity-50"
        >
          {loading ? 'Inscription en cours...' : 'Créer mon compte'}
        </button>
      </form>
    </div>
  )
}

export default Inscription