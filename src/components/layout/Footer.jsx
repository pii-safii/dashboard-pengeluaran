import { ArrowUp, ShieldCheck, Wallet } from 'lucide-react'

const TECH_STACK = [
  { name: 'React', dot: 'bg-blue-500' },
  { name: 'Tailwind', dot: 'bg-sky-500' },
  { name: 'Neon', dot: 'bg-emerald-500' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-8 hidden pb-8 md:block">
      <div className="mx-auto max-w-5xl px-4">
        <div className="neu-card rounded-[28px] px-6 py-5 transition-colors duration-200">
          {/* Baris atas: Brand, Tech Stack, Tombol Ke atas */}
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            {/* Kiri: Brand Identik dengan Header */}
            <div className="flex items-center gap-3.5">
              <div className="neu-badge relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl p-1">
                <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white">
                  <Wallet className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full bg-yellow-400 ring-2 ring-[#e7eef6] transition-colors duration-200 dark:ring-[#0c172b]" />
              </div>

              <div>
                <p className="text-sm font-bold leading-tight tracking-tight text-slate-900 transition-colors duration-200 dark:text-white">
                  DompetKu
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 transition-colors duration-200 dark:text-slate-400">
                  Catat arus kas harian lebih rapi & tenang
                </p>
              </div>
            </div>

            {/* Tengah: Pill Tech Stack bernuansa Neumorphism */}
            <div className="neu-inset inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full px-3 py-1.5">
              {TECH_STACK.map((tech) => (
                <span
                  key={tech.name}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 transition-colors duration-200 dark:text-slate-300"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${tech.dot}`} />
                  {tech.name}
                </span>
              ))}
            </div>

            {/* Kanan: Tombol Kembali ke Atas */}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Kembali ke atas"
              className="neu-badge inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition-colors duration-200 hover:text-blue-700 active:scale-95 dark:text-slate-200 dark:hover:text-yellow-400"
            >
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.3} />
              <span>Ke atas</span>
            </button>
          </div>

          {/* Baris bawah: Copyright & status sinkron */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-300/45 pt-3.5 text-[11px] text-slate-500 transition-colors duration-200 dark:border-slate-700/60 dark:text-slate-400">
            <p>
              © {year}{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                DompetKu
              </span>{' '}
              · Dibuat oleh{' '}
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                Safii
              </span>
            </p>

            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Data tersimpan aman di cloud
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}