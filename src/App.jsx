import { useCallback, useEffect, useState } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import MobileBottomNav from './components/layout/MobileBottomNav'
import AuthPage from './pages/AuthPage'
import SummaryCards from './components/dashboard/SummaryCards'
import ExpenseChart from './components/dashboard/ExpenseChart'
import TransactionForm from './components/transaction/TransactionForm'
import TransactionList from './components/transaction/TransactionList'
import ProfileModal from './components/profile/ProfileModal'
import SplashScreen from './components/ui/SplashScreen'

const TOKEN_KEY = 'dompetku_token'
const USER_KEY = 'dompetku_user'

function normalizeTx(tx) {
  return {
    ...tx,
    amount: Number(tx.amount),
    date: String(tx.date).slice(0, 10),
  }
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY)
    return saved ? JSON.parse(saved) : null
  })
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  // Tab aktif khusus tampilan mobile ('home' | 'chart' | 'history')
  const [mobileTab, setMobileTab] = useState('home')

  // State untuk SplashScreen
  const [showSplash, setShowSplash] = useState(true)
  const [minTimeDone, setMinTimeDone] = useState(false)

  // Timer minimal 2 detik agar animasi splash sempat terlihat
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeDone(true)
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    setTransactions([])
    setIsFormOpen(false)
    setIsProfileOpen(false)
    setError(null)
  }, [])

  function handleAuthSuccess({ token: newToken, user: newUser }) {
    localStorage.setItem(TOKEN_KEY, newToken)
    localStorage.setItem(USER_KEY, JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
    setError(null)
  }

  const fetchTransactions = useCallback(
    async ({ silent = false } = {}) => {
      if (!token) return
      if (!silent) setLoading(true)
      try {
        const res = await fetch('/api/transactions', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.status === 401) {
          handleLogout()
          return
        }
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Gagal memuat data')
        setTransactions(data.map(normalizeTx))
        setError(null)
      } catch (err) {
        if (!silent) setError(err.message)
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [token, handleLogout]
  )

  // Ambil data & auto-sync saat sudah login
  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    fetchTransactions()

    const interval = setInterval(() => {
      fetchTransactions({ silent: true })
    }, 5000)

    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        fetchTransactions({ silent: true })
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [token, fetchTransactions])

  // Tutup popup dengan Escape & kunci scroll belakang
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') setIsFormOpen(false)
    }
    if (isFormOpen) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isFormOpen])

  async function handleAddTransaction(newTx) {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newTx),
      })
      if (res.status === 401) {
        handleLogout()
        return false
      }
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan transaksi')
      setTransactions((prev) => [normalizeTx(data), ...prev])
      setError(null)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function handleDeleteTransaction(id) {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.status === 401) {
        handleLogout()
        return
      }
      if (!res.ok) throw new Error('Gagal menghapus transaksi')
      setTransactions((prev) => prev.filter((t) => t.id !== id))
      setError(null)
    } catch (err) {
      setError(err.message)
    }
  }

  // Splash siap ditutup jika timer minimal 2 detik selesai DAN data sudah beres dimuat
  const isSplashReady = minTimeDone && !loading

  return (
    <>
      {showSplash && (
        <SplashScreen
          isReady={isSplashReady}
          onFinish={() => setShowSplash(false)}
        />
      )}

      {!token || !user ? (
        <AuthPage onAuthSuccess={handleAuthSuccess} />
      ) : (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
          <Header
            totalCount={transactions.length}
            user={user}
            onOpenForm={() => setIsFormOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
          />

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-24 md:py-8 md:pb-8">
            {error && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300">
                Error: {error}
              </div>
            )}

            {loading ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Memuat data...
              </p>
            ) : (
              <>
                {/* Desktop: tampilan web lengkap (semua section tampil bersamaan) */}
                <div className="hidden space-y-6 md:block">
                  <SummaryCards transactions={transactions} />
                  <ExpenseChart transactions={transactions} />
                  <TransactionList
                    transactions={transactions}
                    onDelete={handleDeleteTransaction}
                  />
                </div>

                {/* Mobile: tampilan per tab dengan bottom navigation bar */}
                <div className="space-y-4 md:hidden">
                  {mobileTab === 'home' && (
                    <>
                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Ringkasan Keuangan
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {transactions.length} transaksi
                        </span>
                      </div>
                      <SummaryCards transactions={transactions} />
                      <TransactionList
                        transactions={transactions.slice(0, 5)}
                        onDelete={handleDeleteTransaction}
                      />
                    </>
                  )}

                  {mobileTab === 'chart' && (
                    <ExpenseChart transactions={transactions} />
                  )}

                  {mobileTab === 'history' && (
                    <TransactionList
                      transactions={transactions}
                      onDelete={handleDeleteTransaction}
                    />
                  )}
                </div>
              </>
            )}
          </main>

          <Footer />

          {/* Bottom navigation bar khusus mobile */}
          <MobileBottomNav
            activeTab={mobileTab}
            onSelectTab={(tab) => {
              setMobileTab(tab)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onOpenForm={() => setIsFormOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
          />

          {isFormOpen && (
            <div
              onClick={() => setIsFormOpen(false)}
              className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4 dark:bg-black/65"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md overscroll-contain"
              >
                <TransactionForm
                  onAdd={handleAddTransaction}
                  onClose={() => setIsFormOpen(false)}
                />
              </div>
            </div>
          )}

          {isProfileOpen && (
            <ProfileModal
              user={user}
              token={token}
              onClose={() => setIsProfileOpen(false)}
              onProfileUpdated={handleAuthSuccess}
              onLogout={handleLogout}
            />
          )}
        </div>
      )}
    </>
  )
}
