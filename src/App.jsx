import { useCallback, useEffect, useState } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import MobileBottomNav from './components/layout/MobileBottomNav'
import AuthPage from './pages/AuthPage'
import SummaryCards from './components/dashboard/SummaryCards'
import ExpenseChart from './components/dashboard/ExpenseChart'
import TransactionForm from './components/transaction/TransactionForm'
import TransactionList from './components/transaction/TransactionList'
import ProfilePage from './pages/ProfilePage'
import SplashScreen from './components/ui/SplashScreen'
import HomeOverview from './components/dashboard/HomeOverview'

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
  const [editingTx, setEditingTx] = useState(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  // Tab aktif khusus tampilan mobile ('home' | 'chart' | 'history' | 'profile')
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

  const openAddForm = useCallback(() => {
    setEditingTx(null)
    setIsFormOpen(true)
  }, [])

  const openEditForm = useCallback((tx) => {
    setEditingTx(tx)
    setIsFormOpen(true)
  }, [])
  const openQuickForm = useCallback((preset) => {
    setEditingTx(preset)
    setIsFormOpen(true)
  }, [])
  const closeForm = useCallback(() => {
    setIsFormOpen(false)
    setEditingTx(null)
  }, [])

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
    setTransactions([])
    setIsFormOpen(false)
    setEditingTx(null)
    setIsProfileOpen(false)
    setMobileTab('home')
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
      if (e.key === 'Escape') closeForm()
    }
    if (isFormOpen) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isFormOpen, closeForm])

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
      setTransactions((prev) =>
        [normalizeTx(data), ...prev].sort(
          (a, b) => b.date.localeCompare(a.date) || Number(b.id) - Number(a.id)
        )
      )
      setError(null)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function handleUpdateTransaction(id, updatedTx) {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedTx),
      })
      if (res.status === 401) {
        handleLogout()
        return false
      }
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui transaksi')
      const normalized = normalizeTx(data)
      setTransactions((prev) =>
        prev
          .map((t) => (t.id === id ? normalized : t))
          .sort((a, b) => b.date.localeCompare(a.date) || Number(b.id) - Number(a.id))
      )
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
        <div className="neu-screen flex min-h-screen flex-col text-slate-900 transition-colors dark:text-slate-100">
          <Header
            totalCount={transactions.length}
            user={user}
            onOpenForm={openAddForm}
            onOpenProfile={() => {
              setIsProfileOpen(true)
              setMobileTab('profile')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 pb-28 md:py-8 md:pb-8">
            {error && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300">
                Error: {error}
              </div>
            )}

            {isProfileOpen ? (
              <ProfilePage
                user={user}
                token={token}
                totalCount={transactions.length}
                onBack={() => {
                  setIsProfileOpen(false)
                  setMobileTab('home')
                }}
                onProfileUpdated={handleAuthSuccess}
                onLogout={handleLogout}
              />
            ) : loading ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Memuat data...
              </p>
            ) : (
              <>
                {/* Desktop: tampilan web lengkap (semua section tampil bersamaan) */}
                <div className="hidden space-y-6 md:block">
                  <SummaryCards transactions={transactions} />
                  <div
                    className={`transition-opacity duration-500 ease-out ${showSplash ? 'opacity-0' : 'opacity-100'
                      }`}
                  >
                    <ExpenseChart
                      key={showSplash ? 'charts-waiting' : 'charts-ready'}
                      transactions={transactions}
                    />
                  </div>
                  <TransactionList
                    transactions={transactions}
                    onDelete={handleDeleteTransaction}
                    onEdit={openEditForm}
                  />
                </div>

                {/* Mobile: tampilan per tab dengan bottom navigation bar */}
                <div className="space-y-4 md:hidden">
                  {mobileTab === 'home' && (
                    <>
                      <SummaryCards transactions={transactions} />
                      <HomeOverview
                        transactions={transactions}
                        onQuickAdd={openQuickForm}
                        onGoChart={() => {
                          setMobileTab('chart')
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                        onGoHistory={() => {
                          setMobileTab('history')
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                        onEdit={openEditForm}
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
                      onEdit={openEditForm}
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
              setIsProfileOpen(tab === 'profile')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onOpenForm={openAddForm}
          />

          {isFormOpen && (
            <div
              onClick={closeForm}
              className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-slate-950/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-4 dark:bg-black/60"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md overscroll-contain"
              >
                <TransactionForm
                  key={editingTx?.id ? `edit-${editingTx.id}` : `create-${editingTx?.category || 'tx'}`}
                  initialData={editingTx}
                  onAdd={
                    editingTx?.id
                      ? (payload) => handleUpdateTransaction(editingTx.id, payload)
                      : handleAddTransaction
                  }
                  onClose={closeForm}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}