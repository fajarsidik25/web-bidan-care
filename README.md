# BidanCare

BidanCare adalah aplikasi web untuk mendukung dokumentasi dan manajemen pelayanan kebidanan, mulai dari registrasi ibu, kunjungan pemeriksaan, SOAP, persalinan, bayi baru lahir, audit aktivitas, hingga pengelolaan pengguna dan pengaturan sistem.

Proyek dikembangkan sebagai tugas mata kuliah Interaksi Manusia dan Komputer, Semester 5.

> Sistem ini merupakan perangkat lunak akademik/prototipe. Sebelum digunakan dalam pelayanan nyata, protokol klinis, regulasi rekam medis, keamanan data, serta keputusan validasi harus ditinjau oleh tenaga kesehatan dan pihak berwenang.

## Status Implementasi

Fitur yang sudah terintegrasi:

- Login menggunakan username atau email.
- Password pengguna disimpan dengan bcrypt.
- JWT, pencatatan sesi, logout, pencabutan seluruh sesi, dan riwayat login/logout.
- Registrasi mandiri bidan dengan status `pending_verification`.
- Verifikasi, aktivasi, dan suspend pengguna oleh Super Admin.
- Super Admin dan RBAC permission granular pada backend.
- Manajemen pengguna dan pengaturan sistem.
- Registrasi pasien ibu dengan nomor rekam medis.
- Pencatatan kunjungan dan SOAP.
- Pencatatan bayi baru lahir yang terhubung dengan ibu.
- Dashboard berdasarkan data MySQL.
- Audit log aktivitas pengguna.
- Ubah password melalui endpoint terautentikasi.
- Antarmuka responsif untuk desktop dan perangkat seluler.

Fitur yang masih memerlukan penyelesaian:

- Pengiriman email reset password.
- Upload dan verifikasi dokumen STR/SIP.
- Endpoint update profil pengguna secara lengkap.
- UI manajemen role dan permission.
- Export PDF/Excel laporan.
- Checklist persalinan berbasis protokol resmi fasilitas.
- Pengujian otomatis backend dan UI.
- Manajemen backup database.

## Teknologi

### Frontend

- React dengan JSX
- Vite
- Lucide React
- CSS responsif
- QR Code generator

### Backend

- Node.js
- Express.js
- JWT
- bcryptjs
- Helmet
- CORS
- express-rate-limit

### Database

- MySQL/MariaDB
- `mysql2/promise`
- Database: `db_asuhan_kebidanan`

## Arsitektur

```text
Browser React
    |
    | HTTP /api/*
    v
Vite Development Proxy
    |
    v
Express REST API
    |
    +-- Authentication middleware
    +-- Permission middleware
    +-- Centralized validation/error handling
    |
    v
MySQL
```

Struktur source code utama:

```text
web-bidan-care/
├── backend/
│   └── src/
│       ├── app.js
│       ├── seed.js
│       ├── migrate.js
│       └── config/
│           └── database.js
├── database/
│   └── rbac_migration.sql
├── src/
│   ├── main.jsx
│   └── styles.css
├── docs/
│   ├── API.md
│   └── DATABASE.md
├── db_asuhan_kebidanan.db
├── .env.example
├── vite.config.js
└── package.json
```

## Persyaratan

- Windows/Linux/macOS
- Node.js 20 atau versi yang lebih baru
- npm
- MySQL atau MariaDB dengan port `3306` aktif
- Database `db_asuhan_kebidanan`

## Konfigurasi Lingkungan

Salin `.env.example` menjadi `.env`, lalu sesuaikan nilainya:

```env
PORT=3001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=db_asuhan_kebidanan
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=8h
CORS_ORIGIN=http://127.0.0.1:5173,http://localhost:5173
SEED_PASSWORD=bidan123
SUPERADMIN_PASSWORD=superadmin123
```

> Jangan menyimpan `.env` produksi pada repository. Gunakan secret acak untuk `JWT_SECRET` dan password seed. Hapus atau ganti akun/credential pengujian sebelum deployment.

## Instalasi dan Menjalankan

### 1. Pasang dependensi

```bash
npm install
```

### 2. Siapkan database

Pastikan MySQL aktif dan database serta tabel dasar tersedia. Jalankan migration RBAC:

```bash
npm run migrate
```

Migration menambahkan tabel autentikasi, permission, session, reset password, fasilitas, dan pengaturan sistem secara aman.

### 3. Buat akun pengujian

```bash
npm run seed
```

### 4. Jalankan backend

```bash
npm run dev:api
```

API tersedia di:

```text
http://127.0.0.1:3001
```

### 5. Jalankan frontend

Pada terminal lain:

```bash
npm run dev
```

Frontend tersedia di:

```text
http://127.0.0.1:5173
```

Vite meneruskan request `/api/*` ke backend pada port `3001`.

### 6. Build produksi

```bash
npm run build
```

Hasil build berada pada folder `dist/`.

### Troubleshooting "Failed to fetch"

Pesan ini muncul ketika frontend tidak dapat terhubung ke API Express.

Pastikan:

1. Backend aktif pada port `3001`:

```bash
npm run dev:api
```

2. Frontend aktif pada port `5173`:

```bash
npm run dev
```

3. Database MySQL aktif dan kredensial pada `.env` benar.

4. Hasil berikut harus dapat dibuka:

```text
http://127.0.0.1:3001/api/health
http://127.0.0.1:5173
```

Jika membuka frontend melalui alamat lain seperti IP jaringan, gunakan port dan origin yang diset pada `CORS_ORIGIN`.

## Akun Pengujian

| Role | Username | Password | Keterangan |
|---|---|---|---|
| Bidan | `rina` | `bidan123` | Akun bidan pengujian |
| Super Admin | `superadmin` | `superadmin123` | Manajemen pengguna dan pengaturan |

Credential di atas hanya untuk lingkungan development. Ganti sebelum deployment.

## Role dan Permission

Role tersedia:

- `super_admin`
- `admin`
- `bidan`
- `midwife`
- `nurse`
- `perawat`
- `staff`
- `supervisor`

Contoh permission granular:

- `users.view`, `users.create`, `users.update`
- `users.deactivate`, `users.verify`
- `roles.manage`
- `settings.view`, `settings.update`
- `mothers.view`, `mothers.create`, `mothers.update`
- `babies.view`, `babies.update`
- `visits.view`, `visits.create`
- `soap.view`, `soap.create`, `soap.verify`
- `reports.view`
- `audit_logs.view`
- `sensitive_data.view`

Super Admin tidak memperoleh seluruh permission klinis secara otomatis. Setiap endpoint backend memverifikasi permission, bukan hanya menyembunyikan tombol frontend.

## Status Akun

Registrasi mandiri bidan menggunakan status:

- `pending_verification`
- `verified`
- `rejected`
- `active`
- `inactive`
- `suspended`

Akun dengan status selain aktif/verified tidak dapat login.

## Modul Utama

### Dashboard

Mengambil jumlah ibu, bayi, kunjungan, SOAP, kunjungan hari ini, dan status pemantauan dari MySQL.

### Registrasi Ibu

- Validasi nama wajib.
- Validasi NIK 16 digit.
- Nomor rekam medis unik.
- Data tersimpan pada tabel `mothers`.
- Aktivitas dicatat pada `activity_logs`.

### Visit dan SOAP

- Visit terhubung ke pasien ibu dan pengguna.
- SOAP terhubung ke visit dan pengguna pencatat.
- Riwayat dapat dipulihkan berdasarkan urutan waktu.

### Bayi Baru Lahir

- Bayi terhubung ke `mother_id`.
- Memiliki nomor rekam medis sementara internal.
- Mendukung identitas sementara, berat, panjang, IMD, dan Hepatitis B.

### Audit dan Session

- Login/logout dicatat.
- Perubahan status dan data penting dicatat.
- Session disimpan dengan hash token.
- Session dapat dicabut saat password diubah atau logout semua perangkat.

## Dokumentasi Tambahan

- [Dokumentasi API](docs/API.md)
- [Dokumentasi Database](docs/DATABASE.md)
- [Instruksi Pengembangan](INSTRUKSI.md)
- [Spesifikasi RBAC](RBAC.md)

## Pengujian

Pengujian saat ini belum memiliki test runner. Verifikasi yang diperlukan:

```bash
npm run build
npm run migrate
npm run seed
npm run dev:api
npm run dev
```

Daftar pengujian yang direkomendasikan:

- Login username dan email.
- Akun pending ditolak.
- Permission backend untuk setiap role.
- Logout dan pencabutan session.
- Ubah password.
- CRUD pasien.
- Visit dan SOAP.
- Registrasi bayi.
- Update dan verifikasi akun.
- Status akun suspend/inactive.
- Pengaturan sistem Super Admin.

## Keamanan

- Password disimpan menggunakan bcrypt.
- Password tidak dikembalikan oleh API.
- JWT diperlukan pada endpoint privat.
- Session di database dapat dicabut.
- Password reset menggunakan token acak yang di-hash.
- Helmet, CORS, dan rate limiting login diterapkan.
- SQL menggunakan parameterized query.
- Secret dan credential tidak boleh disimpan pada source code produksi.

## Akses dari Perangkat Seluler

Jalankan frontend dan backend agar dapat diakses dari jaringan lokal. Sesuaikan URL QR pada aplikasi dengan alamat IP aktual komputer.

```text
http://<alamat-ip-komputer>:5173
```

Pastikan firewall mengizinkan port `5173` dan `3001`.

## Artefak Desain

- `use-case-mvp.svg` berisi diagram use case MVP.
- `wireframe-mvp.svg` berisi wireframe aplikasi.
- `proposal-artifacts.html` menampilkan artefak proposal.

## Tim Pengembang

- Adrian
- Ricky
- Alya
- Fajar

## Lisensi

Proyek digunakan untuk keperluan akademik dan pengembangan pembelajaran.
