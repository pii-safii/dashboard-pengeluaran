import { memo, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatRupiah, toLocalDateStr } from '../../utils/format'
import { useTheme } from '../../context/ThemeContext'

const PIE_COLORS = [
  '#2563eb', // blue (SplashScreen)
  '#f43f5e', // rose
  '#10b981', // emerald
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#f97316', // orange
]

const RANGE_OPTIONS = [
  { value: '7d', label: '7H', days: 7 },
  { value: '30d', label: '30H', days: 30 },
  { value: '1y', label: '1Th', days: 365 },
]

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]

function filterByRange(transactions, rangeKey) {
  const days = RANGE_OPTIONS.find((r) => r.value === rangeKey)?.days ?? 30
  const cutoff = new Date()
  cutoff.setHours(0, 0, 0, 0)
  cutoff.setDate(cutoff.getDate() - (days - 1))
  const cutoffStr = toLocalDateStr(cutoff)
  return transactions.filter((t) => String(t.date).slice(0, 10) >= cutoffStr)
}

function buildTimeSeries(transactions, rangeKey) {
  const filtered = filterByRange(transactions, rangeKey)
  const isYearly = rangeKey === '1y'
  const buckets = new Map()

  for (const t of filtered) {
    const dateStr = String(t.date).slice(0, 10)
    const key = isYearly ? dateStr.slice(0, 7) : dateStr
    if (!buckets.has(key)) {
      let label = key
      if (isYearly) {
        const [, m] = key.split('-')
        label = MONTH_SHORT[Number(m) - 1] || key
      } else {
        const [, m, d] = key.split('-')
        label = `${Number(d)}/${Number(m)}`
      }
      buckets.set(key, { key, label, income: 0, expense: 0 })
    }
    const entry = buckets.get(key)
    const amt = Number(t.amount)
    if (t.type === 'income') entry.income += amt
    else entry.expense += amt
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key))
  let runningBalance = 0
  return sorted.map((row) => {
    const net = row.income - row.expense
    runningBalance += net
    return { ...row, net, balance: runningBalance }
  })
}

function formatCompact(val) {
  const abs = Math.abs(val)
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}jt`
  if (abs >= 1_000) return `${Math.round(val / 1_000)}rb`
  return String(val)
}

function RangePills({ value, onChange }) {
  return (
    <div className="neu-inset inline-flex rounded-full p-0.5">
      {RANGE_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`min-h-[36px] min-w-[40px] rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-150 sm:min-h-0 sm:min-w-0 sm:px-2.5 sm:py-1 sm:text-[11px] ${
            value === opt.value
              ? 'neu-btn-primary !text-white'
              : 'text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function CashflowTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const row = payload[0]?.payload || {}
  const net = (row.income || 0) - (row.expense || 0)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
      <p className="mb-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">{label}</p>
      <div className="space-y-1 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Masuk
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {formatRupiah(row.income || 0)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Keluar
          </span>
          <span className="font-semibold text-rose-600 dark:text-rose-400">
            {formatRupiah(row.expense || 0)}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">Selisih</span>
          <span
            className={`font-bold ${
              net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {net >= 0 ? '+' : ''}
            {formatRupiah(net)}
          </span>
        </div>
      </div>
    </div>
  )
}

function SimpleTooltip({ active, payload, label, colorClass = 'text-blue-700 dark:text-blue-400' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 px-3 py-2 shadow-xl backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
        {label || payload[0]?.name}
      </p>
      <p className={`mt-0.5 text-xs font-bold ${colorClass}`}>
        {formatRupiah(Number(payload[0]?.value || 0))}
      </p>
    </div>
  )
}

function EmptyChart() {
  return (
    <div className="neu-inset flex h-56 items-center justify-center rounded-2xl text-xs text-slate-500 dark:text-slate-400">
      Belum ada data pada rentang waktu ini.
    </div>
  )
}

// 1. Donut 100% sinkron: irisan terpilih melebar, lainnya samar halus
const DonutChartCard = memo(function DonutChartCard({ transactions }) {
  const [donutRange, setDonutRange] = useState('30d')
  const [donutType, setDonutType] = useState('expense')
  const [activeSlice, setActiveSlice] = useState(null)

  const canHover = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    []
  )

  const donutData = useMemo(() => {
    const filtered = filterByRange(transactions, donutRange).filter((t) => t.type === donutType)
    const map = {}
    for (const t of filtered) {
      map[t.category] = (map[t.category] || 0) + Number(t.amount)
    }
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [transactions, donutRange, donutType])

  const donutTotal = useMemo(() => donutData.reduce((s, i) => s + i.value, 0), [donutData])
  const safeActive = activeSlice !== null && donutData[activeSlice] ? activeSlice : null
  const focusedSlice = safeActive !== null ? donutData[safeActive] : null

  return (
    <div className="neu-card rounded-[28px] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Distribusi Kategori
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {canHover
              ? 'Hover atau ketuk irisan untuk melihat detail'
              : 'Ketuk irisan atau kategori untuk melihat detail'}
          </p>
        </div>
        <RangePills
          value={donutRange}
          onChange={(val) => {
            setDonutRange(val)
            setActiveSlice(null)
          }}
        />
      </div>

      <div className="mb-3 flex justify-start">
        <div className="neu-inset inline-flex rounded-full p-0.5">
          {[
            { value: 'expense', label: 'Keluar' },
            { value: 'income', label: 'Masuk' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setDonutType(opt.value)
                setActiveSlice(null)
              }}
              className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 sm:min-h-0 sm:px-3 sm:py-1 sm:text-[11px] ${
                donutType === opt.value
                  ? 'neu-btn-primary !text-white'
                  : 'text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {donutData.length === 0 ? (
        <EmptyChart />
      ) : (
        <>
          <div className="relative h-60 select-none">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <PieChart>
                {/* Lapisan utama: irisan lain samar saat ada yang dipilih */}
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={76}
                  paddingAngle={3}
                  stroke="none"
                  animationBegin={80}
                  animationDuration={850}
                  animationEasing="ease-out"
                  onMouseEnter={canHover ? (_, idx) => setActiveSlice(idx) : undefined}
                  onMouseLeave={canHover ? () => setActiveSlice(null) : undefined}
                  onClick={(_, idx) => setActiveSlice((prev) => (prev === idx ? null : idx))}
                >
                  {donutData.map((item, idx) => {
                    const isDimmed = safeActive !== null && safeActive !== idx
                    return (
                      <Cell
                        key={item.name}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        opacity={isDimmed ? 0.3 : 1}
                        style={{ transition: 'opacity 220ms ease-out' }}
                        className="cursor-pointer focus:outline-none"
                      />
                    )
                  })}
                </Pie>

                {/* Lapisan pop-out: irisan aktif melebar halus keluar & kedalam */}
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={51}
                  outerRadius={86}
                  paddingAngle={3}
                  stroke="none"
                  isAnimationActive={false}
                  style={{ pointerEvents: 'none' }}
                >
                  {donutData.map((item, idx) => {
                    const isAct = safeActive === idx
                    return (
                      <Cell
                        key={`expand-${item.name}`}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        opacity={isAct ? 1 : 0}
                        style={{ transition: 'opacity 220ms ease-out' }}
                      />
                    )
                  })}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="max-w-[92px] truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {focusedSlice
                  ? focusedSlice.name
                  : donutType === 'expense'
                    ? 'Total Keluar'
                    : 'Total Masuk'}
              </span>
              <span className="tabular-nums text-xs font-bold text-slate-900 dark:text-slate-100">
                {formatRupiah(focusedSlice ? focusedSlice.value : donutTotal)}
              </span>
              {focusedSlice && donutTotal > 0 && (
                <span
                  className="mt-0.5 text-[10px] font-semibold"
                  style={{ color: PIE_COLORS[safeActive % PIE_COLORS.length] }}
                >
                  {Math.round((focusedSlice.value / donutTotal) * 100)}%
                </span>
              )}
            </div>
          </div>

          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {donutData.map((item, idx) => {
              const isAct = safeActive === idx
              const isDimmed = safeActive !== null && !isAct
              const color = PIE_COLORS[idx % PIE_COLORS.length]
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setActiveSlice((prev) => (prev === idx ? null : idx))}
                  style={isAct ? { backgroundColor: color, color: '#ffffff' } : undefined}
                  className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[11px] ${
                    isAct
                      ? 'shadow-md !text-white'
                      : 'neu-inset text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: isAct ? '#ffffff' : color }}
                  />
                  {item.name}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
})

// 2. Bar Chart Arus Kas
const BarChartCard = memo(function BarChartCard({ transactions, gridColor, tickColor }) {
  const [barRange, setBarRange] = useState('30d')
  const [barMode, setBarMode] = useState('all')

  const barData = useMemo(() => buildTimeSeries(transactions, barRange), [transactions, barRange])

  return (
    <div className="neu-card rounded-[28px] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Arus Kas {barRange === '1y' ? 'Bulanan' : 'Harian'}
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Perbandingan pemasukan & pengeluaran
          </p>
        </div>
        <RangePills value={barRange} onChange={setBarRange} />
      </div>

      <div className="mb-3 flex justify-start">
        <div className="neu-inset inline-flex rounded-full p-0.5">
          {[
            { value: 'all', label: 'Semua' },
            { value: 'income', label: 'Masuk' },
            { value: 'expense', label: 'Keluar' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setBarMode(opt.value)}
              className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 sm:min-h-0 sm:px-3 sm:py-1 sm:text-[11px] ${
                barMode === opt.value
                  ? 'neu-btn-primary !text-white'
                  : 'text-slate-600 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {barData.length === 0 ? (
        <EmptyChart />
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height={256} minWidth={0}>
            <BarChart data={barData} margin={{ top: 8, right: 6, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGradNeu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="expenseGradNeu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatCompact}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CashflowTooltip />} cursor={false} />
              {(barMode === 'all' || barMode === 'income') && (
                <Bar
                  dataKey="income"
                  name="Pemasukan"
                  fill="url(#incomeGradNeu)"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={26}
                  animationBegin={150}
                  animationDuration={750}
                  animationEasing="ease-out"
                />
              )}
              {(barMode === 'all' || barMode === 'expense') && (
                <Bar
                  dataKey="expense"
                  name="Pengeluaran"
                  fill="url(#expenseGradNeu)"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={26}
                  animationBegin={150}
                  animationDuration={750}
                  animationEasing="ease-out"
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
})

// 3. Area Chart Tren Saldo Kumulatif
const AreaChartCard = memo(function AreaChartCard({ transactions, gridColor, tickColor }) {
  const [areaRange, setAreaRange] = useState('30d')
  const areaData = useMemo(() => buildTimeSeries(transactions, areaRange), [transactions, areaRange])

  return (
    <div className="neu-card rounded-[28px] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Tren Saldo
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pergerakan saldo bersih {areaRange === '1y' ? 'per bulan' : 'harian'}
          </p>
        </div>
        <RangePills value={areaRange} onChange={setAreaRange} />
      </div>

      {areaData.length === 0 ? (
        <EmptyChart />
      ) : (
        <div className="h-60">
          <ResponsiveContainer width="100%" height={240} minWidth={0}>
            <AreaChart data={areaData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="balanceGradNeu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatCompact}
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<SimpleTooltip />} />
              <Area
                type="monotone"
                dataKey="balance"
                name="Saldo"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#balanceGradNeu)"
                animationBegin={220}
                animationDuration={900}
                animationEasing="ease-out"
                activeDot={{ r: 5, fill: '#facc15', stroke: '#1d4ed8', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
})

// 4. Horizontal Bar Top Kategori Pengeluaran
const TopExpenseCard = memo(function TopExpenseCard({ transactions }) {
  const [topRange, setTopRange] = useState('30d')

  const topData = useMemo(() => {
    const filtered = filterByRange(transactions, topRange).filter((t) => t.type === 'expense')
    const map = {}
    for (const t of filtered) {
      map[t.category] = (map[t.category] || 0) + Number(t.amount)
    }
    const sorted = Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
    const total = sorted.reduce((s, i) => s + i.value, 0) || 1
    return sorted.map((item) => ({ ...item, pct: Math.round((item.value / total) * 100) }))
  }, [transactions, topRange])

  return (
    <div className="neu-card rounded-[28px] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Top Pengeluaran
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Kategori terbesar pada periode pilihan
          </p>
        </div>
        <RangePills value={topRange} onChange={setTopRange} />
      </div>

      {topData.length === 0 ? (
        <EmptyChart />
      ) : (
        <div className="space-y-3.5 pt-1">
          {topData.map((item, idx) => (
            <div key={item.name} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
                  {item.name}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                    {formatRupiah(item.value)}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {item.pct}%
                  </span>
                </div>
              </div>
              <div className="neu-inset h-2.5 w-full overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${item.pct}%`,
                    backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
})

export default function ExpenseChart({ transactions }) {
  const { isDark } = useTheme()
  const gridColor = isDark ? '#2a4063' : '#d6e0ec'
  const tickColor = isDark ? '#94a3b8' : '#475569'

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <DonutChartCard transactions={transactions} />
      <BarChartCard transactions={transactions} gridColor={gridColor} tickColor={tickColor} />
      <AreaChartCard transactions={transactions} gridColor={gridColor} tickColor={tickColor} />
      <TopExpenseCard transactions={transactions} />
    </div>
  )
}