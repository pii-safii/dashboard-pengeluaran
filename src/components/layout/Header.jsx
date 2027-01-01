import { Moon, Plus, Sun, Wallet } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function Header({
  totalCount = 0,
  onOpenForm,
  onOpenProfile,
  user,
}) {
  const { isDark, toggleTheme } = useTheme()

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-20 border-b border-slate-300/45 bg-[#e7eef6]/88 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-colors dark:border-slate-800/70 dark:bg-[#0c172b]/88">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:py-3.5">
        {/* Kiri: Brand & Sapaan */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="neu-badge relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl p-1">
            <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white">
              <Wallet className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full bg-yellow-400 ring-2 ring-[#e7eef6] dark:ring-[#0c172b]" />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-lg">
              DompetKu
            </h1>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user ? (
                <>
                  Halo, <span className="font-semibold text-blue-700 dark:text-blue-400">{user.name}</span>
                  <span className="hidden text-slate-400 lg:inline"> · {today}</span>
                </>
              ) : (
                today
              )}
            </p>
          </div>
        </div>

        {/* Kanan: Kontrol */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Status aktif (desktop) */}
          <div className="neu-inset hidden items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 md:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>{totalCount} transaksi</span>
          </div>

          {/* Toggle Dark / Light Mode (desktop & mobile) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            className="neu-badge flex h-10 w-10 items-center justify-center rounded-full text-blue-700 transition active:scale-95 dark:text-yellow-400"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Tombol Catat Baru (desktop) */}
          <button
            type="button"
            onClick={onOpenForm}
            className="neu-btn-primary hidden items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-white transition active:scale-95 md:inline-flex"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Catat Baru</span>
          </button>

          {/* Tombol Akun dengan avatar inisial (desktop) */}
          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              title="Profil & Pengaturan Akun"
              className="neu-badge hidden items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-sm font-semibold text-slate-700 transition hover:text-blue-700 active:scale-95 dark:text-slate-200 dark:hover:text-blue-400 md:inline-flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-xs font-bold text-white">
                {initial}
              </span>
              <span>Akun</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}