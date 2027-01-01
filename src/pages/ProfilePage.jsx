import { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  Moon,
  Save,
  Sun,
  User,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const MENU_TITLES = {
  menu: 'Profil & Pengaturan',
  name: 'Ubah Nama',
  email: 'Ubah Email',
  password: 'Ubah Password',
}

export default function ProfilePage({
  user,
  token,
  totalCount = 0,
  onBack,
  onProfileUpdated,
  onLogout,
}) {
  const { isDark, toggleTheme } = useTheme()
  const [view, setView] = useState('menu') // 'menu' | 'name' | 'email' | 'password'

  const [name, setName] = useState(user.name || '')
  const [email, setEmail] = useState(user.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [confirmLogout, setConfirmLogout] = useState(false)

  function openView(nextView) {
    setView(nextView)
    setError(null)
    setSuccess(null)
    setName(user.name || '')
    setEmail(user.email || '')
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setShowPass(false)
  }

  async function saveProfile(payload, message) {
    setError(null)
    setSuccess(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (res.status === 401) {
        onLogout?.()
        return
      }

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui profil')

      onProfileUpdated(data)
      setSuccess(message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function handleSaveName(e) {
    e.preventDefault()
    saveProfile({ name, email: user.email }, 'Nama berhasil diperbarui.')
  }

  function handleSaveEmail(e) {
    e.preventDefault()
    saveProfile({ name: user.name, email }, 'Email berhasil diperbarui.')
  }

  async function handleSavePassword(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal mengganti password')

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSuccess('Password berhasil diperbarui.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const initial = (user.name || 'U').trim().charAt(0).toUpperCase()

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      {/* Top Bar Navigasi */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (view === 'menu' ? onBack?.() : openView('menu'))}
          aria-label="Kembali"
          className="neu-badge flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition active:scale-95 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {MENU_TITLES[view]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {view === 'menu'
              ? 'Kelola identitas akun dan preferensi tampilanmu'
              : 'Pastikan data yang dimasukkan sudah benar'}
          </p>
        </div>
      </div>

      {/* Notifikasi Status */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300">
          {success}
        </div>
      )}

      {/* Tampilan Utama Profil */}
      {view === 'menu' && (
        <>
          {/* Hero Kartu Identitas (Gradasi biru SplashScreen) */}
          <div className="neu-btn-primary relative overflow-hidden rounded-[30px] p-6 text-white">
            <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-yellow-400/20 blur-xl" />

            <div className="relative z-10 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/20 text-3xl font-bold text-white ring-4 ring-white/25 backdrop-blur-sm">
                {initial}
                <span className="absolute right-1 bottom-1 h-4 w-4 rounded-full bg-yellow-400 ring-2 ring-blue-700" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-xl font-bold tracking-tight">
                  {user.name}
                </h3>
                <p className="mt-0.5 truncate text-xs text-blue-100/90">
                  {user.email}
                </p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-blue-50 backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-yellow-400" />
                  <span>{totalCount} transaksi tercatat</span>
                </div>
              </div>
            </div>
          </div>

          {/* Kartu Preferensi Tampilan */}
          <div className="neu-card rounded-[28px] p-5">
            <p className="mb-3 px-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              Tampilan
            </p>
            <button
              type="button"
              onClick={toggleTheme}
              className="neu-inset flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="neu-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-blue-700 dark:text-yellow-400">
                  {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Mode {isDark ? 'Gelap (Dark)' : 'Terang (Light)'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ketuk untuk beralih tema aplikasi
                  </p>
                </div>
              </div>
              <span
                className={`flex h-7 w-12 items-center rounded-full p-1 transition ${
                  isDark ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    isDark ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          </div>

          {/* Kartu Pengaturan Akun */}
          <div className="neu-card rounded-[28px] p-5">
            <p className="mb-3 px-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
              Akun & Keamanan
            </p>
            <div className="space-y-2.5">
              {[
                { id: 'name', label: 'Ubah Nama', desc: user.name, icon: User },
                { id: 'email', label: 'Ubah Email', desc: user.email, icon: Mail },
                {
                  id: 'password',
                  label: 'Ubah Password',
                  desc: 'Perbarui kata sandi keamanan akun',
                  icon: KeyRound,
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openView(item.id)}
                    className="neu-inset flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition active:scale-[0.99]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="neu-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-blue-700 dark:text-blue-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Kartu Keluar Akun */}
          <div className="neu-card rounded-[28px] p-5">
            {confirmLogout ? (
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                  Yakin ingin keluar dari akun?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmLogout(false)}
                    className="neu-badge rounded-full px-4 py-2 text-xs font-semibold text-slate-600 transition active:scale-95 dark:text-slate-300"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-rose-600/30 transition hover:bg-rose-700 active:scale-95"
                  >
                    Ya, Keluar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-rose-50 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-[0.99] dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-950/80"
              >
                <LogOut className="h-4 w-4" />
                Keluar dari Akun
              </button>
            )}
          </div>
        </>
      )}

      {/* Form Ubah Nama */}
      {view === 'name' && (
        <form onSubmit={handleSaveName} className="neu-card space-y-4 rounded-[28px] p-6">
          <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 focus-within:ring-2 focus-within:ring-blue-500/40">
            <User className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
            <input
              type="text"
              required
              placeholder="Nama baru"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 focus:outline-none dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="neu-btn-primary flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-65"
          >
            <Save className="h-4 w-4" />
            {submitting ? 'Menyimpan...' : 'Simpan Nama'}
          </button>
        </form>
      )}

      {/* Form Ubah Email */}
      {view === 'email' && (
        <form onSubmit={handleSaveEmail} className="neu-card space-y-4 rounded-[28px] p-6">
          <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 focus-within:ring-2 focus-within:ring-blue-500/40">
            <Mail className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
            <input
              type="email"
              required
              placeholder="Email baru"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 focus:outline-none dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="neu-btn-primary flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-65"
          >
            <Save className="h-4 w-4" />
            {submitting ? 'Menyimpan...' : 'Simpan Email'}
          </button>
        </form>
      )}

      {/* Form Ubah Password */}
      {view === 'password' && (
        <form onSubmit={handleSavePassword} className="neu-card space-y-4 rounded-[28px] p-6">
          <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 focus-within:ring-2 focus-within:ring-blue-500/40">
            <KeyRound className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
            <input
              type={showPass ? 'text' : 'password'}
              required
              placeholder="Password lama"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 focus:outline-none dark:text-slate-100"
            />
          </div>
          <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 focus-within:ring-2 focus-within:ring-blue-500/40">
            <KeyRound className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="Password baru (min. 6 karakter)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 focus:outline-none dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => setShowPass((p) => !p)}
              className="text-slate-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="neu-inset flex items-center gap-3 rounded-full px-5 py-3.5 focus-within:ring-2 focus-within:ring-blue-500/40">
            <KeyRound className="h-4 w-4 shrink-0 text-blue-700/70 dark:text-blue-300/70" />
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="Ulangi password baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-800 focus:outline-none dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="neu-btn-primary flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-65"
          >
            <KeyRound className="h-4 w-4" />
            {submitting ? 'Menyimpan...' : 'Simpan Password'}
          </button>
        </form>
      )}
    </div>
  )
}