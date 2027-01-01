import { ArrowUp, Wallet } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-12 hidden border-t border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900 md:block">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row">
        {/* Kiri: Brand & Copyright */}
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Wallet className="h-3.5 w-3.5" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {year}{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              DompetKu
            </span>{' '}
            — Powered by safii. All rights reserved.
          </p>
        </div>

        {/* Tengah: Tech Stack */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <p>Built With:</p>
          {['React', 'Tailwind', 'Neon'].map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-slate-600 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {tech}
            </span>
          ))}
        </div>

        {/* Kanan: Kembali ke atas */}
        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span>Ke atas</span>
        </button>
      </div>
    </footer>
  )
}
