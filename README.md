# BidanCare

BidanCare adalah prototipe aplikasi web untuk mendukung pencatatan dan pengelolaan layanan kebidanan di fasilitas kesehatan. Aplikasi ini memvisualisasikan alur kerja bidan mulai dari registrasi pasien ibu, pencatatan pemeriksaan SOAP, pencatatan persalinan dan bayi baru lahir, hingga penyusunan laporan COC/SOAP.

Proyek ini dikembangkan sebagai tugas mata kuliah **Interaksi Manusia dan Komputer**, Semester 5.

## Fitur Utama

- Dashboard ringkasan pasien, pemeriksaan, persalinan, dan kelengkapan berkas
- Registrasi serta pencarian data ibu dan bayi
- Profil pasien beserta riwayat kunjungan
- Pencatatan pemeriksaan **SOAP** untuk tahap hamil, bersalin, dan nifas
- Checklist tahapan persalinan
- Pencatatan data bayi baru lahir
- Pengaturan dan pratinjau laporan COC/SOAP
- QR Code untuk mencoba aplikasi melalui perangkat seluler pada jaringan yang sama
- Tampilan responsif untuk desktop, tablet, dan perangkat seluler

## Use Case MVP

| Use Case | Deskripsi |
|---|---|
| UC-01 | Registrasi, pengelolaan, dan pemantauan kelengkapan data ibu serta bayi |
| UC-02 | Pencatatan pemeriksaan SOAP lintas nakes |
| UC-03 | Checklist tahapan persalinan dan pencatatan bayi baru lahir |
| UC-04 | Ekspor atau cetak laporan COC dan SOAP |

## Teknologi

- [React](https://react.dev/) dengan JSX
- [Vite](https://vite.dev/)
- [Lucide React](https://lucide.dev/) untuk ikon
- [QRCode](https://github.com/soldair/node-qrcode) untuk akses melalui perangkat seluler
- HTML5 dan CSS3

## Persyaratan

- Node.js 18 atau versi yang lebih baru
- npm

## Cara Menjalankan

1. Masuk ke direktori proyek:

```bash
cd web-bidan-care
```

2. Pasang dependensi:

```bash
npm install
```

3. Jalankan aplikasi dalam mode pengembangan:

```bash
npm run dev
```

4. Buka alamat yang ditampilkan Vite, biasanya:

```text
http://localhost:5173
```

## Build Produksi

```bash
npm run build
```

Hasil build akan tersimpan pada folder `dist/`.

Untuk melihat aplikasi dari ponsel, pastikan komputer dan ponsel terhubung ke Wi-Fi yang sama. Lalu gunakan fitur QR pada aplikasi. Saat ini URL QR pada kode sumber masih menggunakan alamat jaringan statis dan perlu disesuaikan dengan alamat IP komputer.

## Struktur Direktori

```text
web-bidan-care/
├── src/
│   ├── main.jsx       # Komponen dan data tampilan aplikasi
│   └── styles.css     # Styling dan layout responsif
├── index.html         # Entry HTML
├── package.json       # Dependensi dan skrip npm
├── proposal-artifacts.html
├── use-case-mvp.svg
├── wireframe-mvp.svg
└── README.md
```

## Artefak Desain

- `use-case-mvp.svg` berisi diagram use case MVP.
- `wireframe-mvp.svg` berisi wireframe antarmuka aplikasi.
- `proposal-artifacts.html` menampilkan artefak proposal dalam format halaman web.

## Catatan Pengembangan

Versi saat ini merupakan **prototipe frontend**. Data pasien dan pemeriksaan masih berupa data demonstrasi yang dikelola secara lokal dalam React. Belum terdapat autentikasi, penyimpanan database, atau integrasi API backend.

## Tim Pengembang

- Adrian
- Ricky
- Alya
- Fajar

## Lisensi

Proyek ini digunakan untuk keperluan akademik dan pengembangan pembelajaran.
