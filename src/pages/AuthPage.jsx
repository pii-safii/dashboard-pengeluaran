import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, Moon, Sun, User, Wallet } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function AuthPage({ onAuthSuccess }) {
  const { isDark, toggleTheme } = useTheme()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const endpoint =
        mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body =
        mode === 'login' ? { email, password } : { name, email, password }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan')

      onAuthSuccess(data) // { token, user }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setError(null)
  }

  return (
    <div className="neu-screen relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12 pt-[calc(env(safe-area-inset-top)+2rem)] text-slate-900 transition-colors dark:text-slate-100">
      {/* Glow halus biru selaras SplashScreen */}
      <div className="pointer-events-none absolute -top-28 -left-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl dark:bg-blue-600/20" />
      <div className="pointer-events-none absolute -right-24 -bottom-28 h-72 w-72 rounded-full bg-yellow-400/10 blur-3xl dark:bg-blue-900/30" />

      {/* Toggle tema pojok kanan atas */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
        title={isDark ? 'Light Mode' : 'Dark Mode'}
        className="neu-badge absolute top-[calc(env(safe-area-inset-top)+1.25rem)] right-5 flex h-10 w-10 items-center justify-center rounded-full text-blue-700 transition active:scale-95 dark:text-yellow-400"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Kartu Utama Neumorphism */}
      <div className="neu-card relative z-10 w-full max-w-[360px] rounded-[34px] px-7 py-9 sm:px-8 sm:py-10">
        {/* Logo Bulat Timbul */}
        <div className="flex flex-col items-center text-center">
          <div className="neu-badge relative mb-5 flex h-[86px] w-[86px] items-center justify-center rounded-full p-1.5">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white shadow-inner">
              <Wallet className="h-9 w-9" strokeWidth={2} />
            </div>
            <span className="absolute right-1.5 bottom-1.5 h-3.5 w-3.5 rounded-full bg-yellow-400 ring-2 ring-[#e7eef6] dark:ring-[#0c172b]" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            DompetKu
          </h1>
          <p className="mt-1 text-xs font-medium tracking-wide text-blue-700/80 dark:text-blue-200/80">
            {mode === 'login'
              ? 'Catat keuanganmu dengan mudah!'
              : 'Buat akun baru untuk mulai mencatat.'}
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-center text-xs font-medium text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {mode === 'register' && (
            <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 transition focus-within:ring-2 focus-within:ring-blue-500/40">
              <User className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
              <input
                type="text"
                required
                placeholder="Nama lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          )}

          <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 transition focus-within:ring-2 focus-within:ring-blue-500/40">
            <Mail className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 transition focus-within:ring-2 focus-within:ring-blue-500/40">
            <Lock className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? 'Sembunyikan password' : 'Lihat password'
              }
              className="shrink-0 text-slate-400 transition hover:text-blue-700 dark:text-slate-500 dark:hover:text-blue-300"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="neu-btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold tracking-wide text-white transition active:scale-[0.98] disabled:opacity-65"
          >
            {submitting && (
              <span className="h-2 w-2 animate-bounce rounded-full bg-yellow-400" />
            )}
            <span>
              {submitting
                ? 'Memproses...'
                : mode === 'login'
                  ? 'Login'
                  : 'Daftar Akun'}
            </span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          {mode === 'login' ? (
            <>
              Belum punya akun?{' '}
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="font-semibold text-blue-700 transition hover:underline dark:text-blue-400"
              >
                Daftar
              </button>
            </>
          ) : (
            <>
              Sudah punya akun?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-semibold text-blue-700 transition hover:underline dark:text-blue-400"
              >
                Login
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}