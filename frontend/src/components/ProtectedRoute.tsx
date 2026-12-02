import { Navigate, Outlet } from 'react-router-dom'

// Protège les pages réservées aux utilisateurs connectés.
function ProtectedRoute() {
  const token = localStorage.getItem('access_token')

  if (!token) {
    return <Navigate to="/connexion" replace />
  }

  return <Outlet />
}

export default ProtectedRoute