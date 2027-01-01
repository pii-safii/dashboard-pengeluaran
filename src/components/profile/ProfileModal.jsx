import { useState } from 'react'
import {
    ArrowLeft,
    ChevronRight,
    KeyRound,
    LogOut,
    Mail,
    Save,
    User,
    X,
} from 'lucide-react'

const MENU_TITLES = {
    menu: 'Pengaturan Akun',
    name: 'Ubah Nama',
    email: 'Ubah Email',
    password: 'Ubah Password',
}

export default function ProfileModal({
    user,
    token,
    onClose,
    onProfileUpdated,
    onLogout,
}) {
    const [view, setView] = useState('menu') // 'menu' | 'name' | 'email' | 'password'

    const [name, setName] = useState(user.name || '')
    const [email, setEmail] = useState(user.email || '')
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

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

            onProfileUpdated(data) // { token, user }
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
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-lg sm:p-6"
            >
                {/* Header Modal */}
                <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        {view !== 'menu' && (
                            <button
                                type="button"
                                onClick={() => openView('menu')}
                                title="Kembali"
                                className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </button>
                        )}
                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            {MENU_TITLES[view]}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        title="Tutup"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {error && (
                    <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                        {success}
                    </div>
                )}

                {/* Tampilan Menu Utama */}
                {view === 'menu' && (
                    <div className="space-y-4">
                        {/* Info User */}
                        <div className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-base font-bold text-white">
                                {initial}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                            </div>
                        </div>

                        {/* Daftar Pilihan Edit */}
                        <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                            {[
                                {
                                    id: 'name',
                                    label: 'Ubah Nama',
                                    desc: user.name,
                                    icon: User,
                                },
                                {
                                    id: 'email',
                                    label: 'Ubah Email',
                                    desc: user.email,
                                    icon: Mail,
                                },
                                {
                                    id: 'password',
                                    label: 'Ubah Password',
                                    desc: 'Perbarui kata sandi akun',
                                    icon: KeyRound,
                                },
                            ].map((item) => {
                                const Icon = item.icon
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => openView(item.id)}
                                        className="flex w-full items-center justify-between gap-3 bg-white dark:bg-slate-900 px-3.5 py-3 text-left transition hover:bg-slate-50"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                                <Icon className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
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

                        {/* Tombol Logout dengan Konfirmasi */}
                        {confirmLogout ? (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                                <p className="mb-2.5 text-center text-xs font-medium text-rose-700">
                                    Yakin ingin keluar dari akun?
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setConfirmLogout(false)}
                                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="button"
                                        onClick={onLogout}
                                        className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-rose-700"
                                    >
                                        Ya, Keluar
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(true)}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-100"
                            >
                                <LogOut className="h-4 w-4" />
                                Keluar dari Akun
                            </button>
                        )}
                    </div>
                )}

                {/* Form Ubah Nama */}
                {view === 'name' && (
                    <form onSubmit={handleSaveName} className="space-y-3">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                                Nama Baru
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
                        >
                            <Save className="h-4 w-4" />
                            {submitting ? 'Menyimpan...' : 'Simpan Nama'}
                        </button>
                    </form>
                )}

                {/* Form Ubah Email */}
                {view === 'email' && (
                    <form onSubmit={handleSaveEmail} className="space-y-3">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                                Email Baru
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
                        >
                            <Save className="h-4 w-4" />
                            {submitting ? 'Menyimpan...' : 'Simpan Email'}
                        </button>
                    </form>
                )}

                {/* Form Ubah Password */}
                {view === 'password' && (
                    <form onSubmit={handleSavePassword} className="space-y-3">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                                Password Lama
                            </label>
                            <input
                                type="password"
                                required
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                                Password Baru
                            </label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                placeholder="Minimal 6 karakter"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                                Ulangi Password Baru
                            </label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
                        >
                            <KeyRound className="h-4 w-4" />
                            {submitting ? 'Menyimpan...' : 'Simpan Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}