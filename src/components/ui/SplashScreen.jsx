import { useEffect, useState } from 'react'
import splashGif from '../../assets/splash.gif' // <-- import dari folder assets

export default function SplashScreen({ isReady, onFinish }) {
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    if (!isReady) return

    setFadeOut(true)
    const timer = setTimeout(() => {
      onFinish()
    }, 500)

    return () => clearTimeout(timer)
  }, [isReady, onFinish])

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 transition-opacity duration-500 ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute h-36 w-36 rounded-full bg-blue-400/30 blur-2xl animate-pulse" />
        <img
          src={splashGif} // <-- panggil variabel hasil import
          alt="DompetKu"
          className="relative h-32 w-32 rounded-3xl object-cover shadow-2xl"
        />
      </div>

      <h1 className="mt-6 text-3xl font-bold tracking-tight text-white">
        DompetKu
      </h1>
      <p className="mt-2 text-sm text-blue-100/90 animate-pulse">
        Menyiapkan data keuanganmu...
      </p>

      <div className="mt-8 flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-yellow-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="h-2 w-2 rounded-full bg-yellow-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="h-2 w-2 rounded-full bg-yellow-400 animate-bounce" />
      </div>
    </div>
  )
}
