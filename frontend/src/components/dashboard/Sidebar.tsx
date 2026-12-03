import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Truck,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface SidebarProps {
  activePath: string
  isOpen: boolean
  onNavigate: (path: string) => void
  onLogout: () => void
  onClose: () => void
}

interface MenuItem {
  label: string
  icon: LucideIcon
  path?: string
}

// Définition des modules disponibles dans la navigation.
const menuItems: MenuItem[] = [
  { label: 'Tableau de bord', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Clients', icon: Users, path: '/clients' },
  { label: 'Fournisseurs', icon: Truck, path: '/fournisseurs' },
  { label: 'Produits', icon: Package, path: '/products' },
  { label: 'Catégories', icon: Package, path: '/categories' },
  { label: 'Stocks', icon: Package, path: '/stock' },
  { label: 'Ventes', icon: ShoppingCart, path: '/ventes' },
  { label: 'Achats', icon: ShoppingCart },
  { label: 'Utilisateurs', icon: Users },
  { label: 'Rôles et permissions', icon: Settings },
  { label: 'Statistiques', icon: ChartNoAxesCombined },
  { label: 'Paramètres', icon: Settings },
]

function Sidebar({
  activePath,
  isOpen,
  onNavigate,
  onLogout,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* Fond sombre affiché lorsque le menu mobile est ouvert. */}
      {isOpen && (
        <button
          aria-label="Fermer le menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <h1 className="text-2xl font-black text-[#073B3A]">
            NexaERP
          </h1>

          <button
            onClick={onClose}
            className="text-slate-500 md:hidden"
            aria-label="Fermer"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          {menuItems.map((item) => {
            const Icon = item.icon
            const actif = activePath === item.path

            return (
              <button
                key={item.label}
                disabled={!item.path}
                onClick={() => item.path && onNavigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  actif
                    ? 'bg-[#073B3A] text-white'
                    : item.path
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'cursor-not-allowed text-slate-400'
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar