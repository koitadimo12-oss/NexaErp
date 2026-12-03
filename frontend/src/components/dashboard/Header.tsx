import { Menu, Bell } from 'lucide-react'

interface HeaderProps {
  companyName?: string
  onMenuClick: () => void
}

function Header({ companyName, onMenuClick }: HeaderProps) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="text-slate-600 md:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-[#073B3A]">
            Tableau de bord
          </h2>

          <p className="text-xs text-slate-500">
            {companyName || 'NexaERP'}
          </p>
        </div>
      </div>

      <button
        className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
        aria-label="Notifications"
      >
        <Bell size={21} />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
      </button>
    </header>
  )
}

export default Header