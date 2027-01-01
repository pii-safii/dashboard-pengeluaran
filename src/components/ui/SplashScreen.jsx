import { useEffect, useState } from 'react'
import splashGif from '../../assets/splash.gif'

export default function SplashScreen({ isReady, onFinish }) {
  const [progress, setProgress] = useState(18)
  const [fadeOut, setFadeOut] = useState(false)

  // Animasi progress bar halus selama menunggu isReady
  useEffect(() => {
    if (isReady) {
      setProgress(100)
      return
    }

    const t1 = setTimeout(() => setProgress(52), 250)
    const t2 = setTimeout(() => setProgress(78), 850)
    const t3 = setTimeout(() => setProgress(88), 1400)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [isReady])

  // Tahan sebentar saat 100%, lalu fade-out + scale halus
  useEffect(() => {
    if (!isReady) return

    const startFade = setTimeout(() => setFadeOut(true), 140)
    const finishTimer = setTimeout(() => {
      onFinish()
    }, 640)

    return () => {
      clearTimeout(startFade)
      clearTimeout(finishTimer)
    }
  }, [isReady, onFinish])

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 px-6 transition-all duration-500 ease-out ${
        fadeOut ? 'pointer-events-none scale-[1.03] opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      {/* Cahaya ambient selaras dengan kartu hero Sisa Saldo */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-yellow-400/20 blur-3xl" />

      {/* Konten utama */}
      <div className="relative z-10 flex w-full max-w-xs flex-col items-center text-center">
        {/* Bingkai logo squircle kaca + titik kuning khas DompetKu */}
        <div className="relative flex items-center justify-center">
          <div className="absolute h-40 w-40 rounded-full bg-blue-300/25 blur-2xl animate-pulse" />
          <div className="relative rounded-[34px] border border-white/20 bg-white/12 p-3 shadow-[0_20px_50px_rgba(15,23,42,0.35)] backdrop-blur-md">
            <img
              src={splashGif}
              alt="DompetKu"
              className="h-28 w-28 rounded-[24px] object-cover shadow-lg sm:h-32 sm:w-32"
            />
            <span className="absolute -right-1 -bottom-1 h-5 w-5 rounded-full bg-yellow-400 ring-4 ring-blue-800/80 shadow-md" />
          </div>
        </div>

        {/* Judul & Tagline */}
        <h1 className="mt-7 text-3xl font-bold tracking-tight text-white">
          DompetKu
        </h1>
        <p className="mt-1.5 text-xs font-medium tracking-wide text-blue-100/90">
          Catatan keuangan harian lebih rapi
        </p>

        {/* Progress bar halus */}
        <div className="mt-7 w-48">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.65)] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 text-[11px] font-medium text-blue-100/85">
            {isReady ? 'Siap digunakan' : 'Menyiapkan data keuanganmu...'}
          </p>
        </div>
      </div>

      {/* Footer kecil di dasar splash */}
      <p className="absolute bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] text-[11px] font-medium tracking-wide text-blue-200/70">
        Powered by <span className="font-semibold text-white/90">Safii</span>
      </p>
    </div>
  )
}