
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { connexion } from '../services/authService'

function Connexion() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    motDePasse: '',
    slugEntreprise: '',
  })

  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState('')
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setErreur('')
    setLoading(true)

    try {
      const resultat = await connexion(formData)

      if (!resultat.access_token) {
        throw new Error('Le serveur n’a pas retourné de token JWT.')
      }

      localStorage.setItem('access_token', resultat.access_token)

      navigate('/dashboard', { replace: true })
    } catch (error: unknown) {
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

      const message = Array.isArray(data?.message)
        ? data.message.join(' ')
        : data?.message

      setErreur(
        message ||
          (error instanceof Error
            ? error.message
            : 'Une erreur est survenue lors de la connexion.'),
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
          Connexion à NexaERP
        </h1>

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

          <div className="relative">
            <input
              type={afficherMotDePasse ? 'text' : 'password'}
              name="motDePasse"
              value={formData.motDePasse}
              onChange={handleChange}
              required
              minLength={12}
              maxLength={128}
              className="w-full rounded border p-3 pr-12"
            />

            <button
              type="button"
              onClick={() => setAfficherMotDePasse((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
              aria-label={
                afficherMotDePasse
                  ? 'Masquer le mot de passe'
                  : 'Afficher le mot de passe'
              }
            >
              {afficherMotDePasse ? '🙈' : '👁️'}
            </button>
          </div>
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
        </div>

        {erreur && (
          <p className="rounded bg-red-100 p-3 text-red-700">
            {erreur}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-[#073B3A] p-3 text-white disabled:opacity-50"
        >
          {loading ? 'Connexion en cours...' : 'Se connecter'}
        </button>
      </form>
    </div>
  )
}

export default Connexion
