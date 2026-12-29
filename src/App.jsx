import { useCallback, useEffect, useState } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import AuthPage from './components/pages/AuthPage'
import SummaryCards from './components/dashboard/SummaryCards'
import ExpenseChart from './components/dashboard/ExpenseChart'
import TransactionForm from './components/transaction/TransactionForm'
import TransactionList from './components/transaction/TransactionList'
import ProfileModal from './components/profile/ProfileModal'
import SplashScreen from './components/SplashScreen'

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
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
          <Header
            totalCount={transactions.length}
            user={user}
            onOpenForm={() => setIsFormOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
          />

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
            {error && (
              <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                Error: {error}
              </div>
            )}

            {loading ? (
              <p className="text-sm text-slate-500">Memuat data...</p>
            ) : (
              <div className="space-y-6">
                <SummaryCards transactions={transactions} />
                <ExpenseChart transactions={transactions} />
                <TransactionList
                  transactions={transactions}
                  onDelete={handleDeleteTransaction}
                />
              </div>
            )}
          </main>

          <Footer />

          {isFormOpen && (
            <div
              onClick={() => setIsFormOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md"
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
