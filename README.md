# DompetKu — Dashboard Pengeluaran

Aplikasi pencatat keuangan pribadi berbasis **React + Vite + Tailwind CSS v4 + Recharts**, backend **Express + Neon PostgreSQL**, dideploy di **Vercel**, dan dibungkus menjadi APK Android melalui **Capacitor**.

## Fitur Utama Layout & Tema
- **Dark & Light Mode** (`src/context/ThemeContext.jsx` + token warna CSS variable di `src/index.css`), tersimpan otomatis di `localStorage` dan mendeteksi preferensi sistem.
- **Desktop (Web Layout)**: menampilkan seluruh bagian (*SummaryCards*, *ExpenseChart*, *TransactionList*) secara penuh dalam satu dashboard.
- **Mobile (Bottom Navigation Bar)**: menampilkan navigasi bawah (`MobileBottomNav.jsx`) dengan tab **Beranda**, **Grafik**, tombol melayang **+ Catat**, **Riwayat**, dan **Akun**.

## Struktur Folder

```text
dashboard-pengeluaran/
├── .github/workflows/build-apk.yml   # Build APK manual via GitHub Actions
├── android/                          # Proyek native Android (Capacitor) — jangan dipindah
├── api/index.js                      # Backend Express (serverless function Vercel)
├── assets/icon.png                   # Sumber ikon untuk @capacitor/assets
├── public/Dompet.svg                 # Favicon aktif (dirujuk index.html)
├── src/
│   ├── assets/splash.gif             # Animasi splash screen di dalam app
│   ├── context/
│   │   └── ThemeContext.jsx          # Pengatur tema Dark / Light mode
│   ├── components/
│   │   ├── dashboard/                # ExpenseChart.jsx, SummaryCards.jsx
│   │   ├── layout/                   # Header.jsx, Footer.jsx, MobileBottomNav.jsx
│   │   ├── profile/                  # ProfileModal.jsx
│   │   ├── transaction/              # TransactionForm.jsx, TransactionList.jsx
│   │   └── ui/                       # DatePicker.jsx, SplashScreen.jsx
│   ├── pages/                        # AuthPage.jsx
│   ├── utils/                        # date.js, format.js
│   ├── App.jsx
│   ├── index.css                     # Token warna tema (Tailwind v4 + CSS variables)
│   └── main.jsx
├── .env.example                      # Template environment variable
├── capacitor.config.json             # Konfigurasi Capacitor (mengarah ke URL Vercel)
├── neon.ts                           # Konfigurasi Neon CLI
├── server.js                         # Entry point backend lokal (port 3001)
├── vercel.json                       # Routing SPA & API Vercel
└── vite.config.js                    # Konfigurasi Vite + Tailwind + proxy /api
```

## Menjalankan Lokal

1. Salin `.env.example` menjadi `.env.local` lalu isi `DATABASE_URL` dan `JWT_SECRET`.
2. Install dependensi: `npm install`
3. Jalankan frontend & backend bersamaan: `npm run dev:all`

## Apakah Perlu Rebuild APK?

File `capacitor.config.json` menggunakan `server.url` yang mengarah langsung ke deployment Vercel (`https://dashboard-pengeluaran-beta.vercel.app`). Artinya perubahan di `src/`, `api/`, `public/`, atau `README.md` **cukup push & redeploy ke Vercel** — tidak perlu rebuild APK.
