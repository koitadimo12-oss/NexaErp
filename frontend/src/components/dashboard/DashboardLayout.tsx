import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'

import Sidebar from './Sidebar'
import Header from './Header'

interface DashboardLayoutProps {
  children: ReactNode
  companyName?: string
}

function DashboardLayout({
  children,
  companyName,
}: DashboardLayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const [menuOuvert, setMenuOuvert] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/connexion', { replace: true })
  }

  const handleNavigate = (path: string) => {
    navigate(path)
    setMenuOuvert(false)
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#071B49]">
      <Sidebar
        activePath={location.pathname}
        isOpen={menuOuvert}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        onClose={() => setMenuOuvert(false)}
      />

      <main className="md:ml-64">
        <Header
          companyName={companyName}
          onMenuClick={() => setMenuOuvert(true)}
        />

        {children}
      </main>
    </div>
  )
}

export default DashboardLayout