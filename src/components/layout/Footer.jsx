import { ArrowUp, Wallet } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row">
        {/* Kiri: Brand & Copyright */}
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Wallet className="h-3.5 w-3.5" />
          </div>
          <p className="text-xs text-slate-500">
            © {year} <span className="font-semibold text-slate-700">DompetKu</span> — Powered by safii. All rights reserved.
          </p>
        </div>

        {/* Tengah: Tech Stack */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
          <p>Built With:</p>
          {['React', 'Tailwind', 'Neon'].map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-slate-600"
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
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span>Ke atas</span>
        </button>
      </div>
    </footer>
  )
}