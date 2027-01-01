import { Moon, PlusCircle, Sun, User, Wallet } from 'lucide-react'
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

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:py-3.5">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-tight tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
              DompetKu
            </h1>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user ? `Halo, ${user.name}` : today}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Status chip hanya di desktop */}
          <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900/80 dark:bg-emerald-950/60 dark:text-emerald-300 md:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Neon Aktif · {totalCount} transaksi</span>
          </div>

          {/* Toggle Dark / Light Mode — tampil di desktop & mobile */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700 sm:h-10 sm:w-10"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Tombol Catat Baru & Akun tampil di desktop; di mobile ada di bottom bar */}
          <button
            type="button"
            onClick={onOpenForm}
            className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 md:inline-flex"
          >
            <span>Catat Baru</span>
            <PlusCircle className="h-4 w-4" />
          </button>

          {onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              title="Pengaturan Akun"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 md:inline-flex"
            >
              <User className="h-4 w-4" />
              <span>Akun</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
