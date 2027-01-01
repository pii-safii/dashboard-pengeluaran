import { BarChart3, Home, List, Plus, User } from 'lucide-react'

export default function MobileBottomNav({
  activeTab,
  onSelectTab,
  onOpenForm,
  onOpenProfile,
}) {
  const navBtn = (id, label, Icon) => {
    const isActive = activeTab === id
    return (
      <button
        key={id}
        type="button"
        onClick={() => onSelectTab(id)}
        className={`relative flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition ${
          isActive
            ? 'text-slate-900 dark:text-emerald-400'
            : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
        }`}
      >
        <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
        <span>{label}</span>
        {isActive && (
          <span className="absolute top-0 h-0.5 w-8 rounded-full bg-slate-900 dark:bg-emerald-400" />
        )}
      </button>
    )
  }

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden dark:border-slate-800 dark:bg-slate-900/95"
    >
      <div className="mx-auto flex max-w-md items-center justify-between px-2">
        {navBtn('home', 'Beranda', Home)}
        {navBtn('chart', 'Grafik', BarChart3)}

        {/* Tombol Tengah Floating Catat Baru */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <button
            type="button"
            onClick={onOpenForm}
            aria-label="Catat Transaksi Baru"
            className="-mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-lg shadow-slate-900/25 ring-4 ring-white transition active:scale-95 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-950/60 dark:ring-slate-900"
          >
            <Plus className="h-6 w-6" strokeWidth={2.5} />
          </button>
          <span className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
            Catat
          </span>
        </div>

        {navBtn('history', 'Riwayat', List)}

        <button
          type="button"
          onClick={onOpenProfile}
          className="flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium text-slate-400 transition hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <User className="h-5 w-5" strokeWidth={1.9} />
          <span>Akun</span>
        </button>
      </div>
    </nav>
  )
}
