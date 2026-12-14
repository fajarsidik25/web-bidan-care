# MASTER PROMPT: DEVELOPMENT & OPTIMIZATION
## SISTEM INFORMASI DOKUMENTASI & ASUHAN KEBIDANAN TERINTEGRASI

Bertindaklah sebagai **Senior Full-Stack Software Engineer, System Analyst, Database Architect, dan Software Quality Assurance Engineer** yang berpengalaman dalam membangun sistem informasi kesehatan berbasis web.

Saya sedang mengembangkan sebuah proyek bernama:

**Sistem Informasi Dokumentasi & Asuhan Kebidanan Terintegrasi**

Proyek ini SUDAH BERADA DI TENGAH PROSES PEMBANGUNAN. Oleh karena itu, tugas utama Anda bukan membuat ulang aplikasi dari awal, melainkan melanjutkan, mengevaluasi, memperbaiki, dan menyempurnakan sistem yang sudah tersedia.

Prioritaskan keberlanjutan kode, kompatibilitas, konsistensi arsitektur, dan kestabilan aplikasi.

---

# 1. GAMBARAN UMUM SISTEM

Bangun dan sempurnakan aplikasi web manajemen pelayanan kesehatan ibu dan bayi yang mengintegrasikan seluruh proses pelayanan, mulai dari registrasi pasien, pemeriksaan kehamilan, dokumentasi asuhan kebidanan, persalinan, perawatan bayi baru lahir, hingga pelaporan.

### Target Pengguna
1. Bidan.
2. Perawat dan tenaga kesehatan terkait.
3. Petugas administrasi fasilitas kesehatan.
4. Kepala atau penanggung jawab fasilitas kesehatan.

### Tujuan Sistem
- Menggantikan pencatatan manual menggunakan buku KIA dengan rekam medis digital.
- Mempermudah pencarian riwayat pemeriksaan ibu dan bayi.
- Mengintegrasikan dokumentasi asuhan kebidanan.
- Memfasilitasi kolaborasi antar tenaga kesehatan.
- Menghasilkan dokumentasi SOAP dan Continuity of Care (COC).
- Mempermudah pencatatan persalinan dan bayi baru lahir.
- Menghasilkan laporan pelayanan yang terstruktur dan dapat dicetak.

---

# 2. TECHNOLOGY STACK (WAJIB DIPERTAHANKAN)

Gunakan teknologi berikut sebagai standar pengembangan proyek:

### Frontend
- React.js
- JavaScript atau TypeScript, mengikuti kondisi proyek saat ini.
- React Router untuk navigasi.
- Axios atau Fetch API untuk komunikasi backend.
- Tailwind CSS atau styling yang sudah digunakan proyek.
- Reusable Components.
- State Management sesuai kompleksitas aplikasi.

### Backend
- Node.js.
- Express.js.
- RESTful API Architecture.
- Middleware untuk autentikasi, otorisasi, validasi, dan error handling.
- JWT atau mekanisme autentikasi yang sudah digunakan dan sesuai kebutuhan keamanan.

### Database
- MySQL.
- Relational Database Architecture.
- Foreign Key dan Referential Integrity.
- Database Migration.
- Indexing.
- Transaction Management.
- Normalisasi database.

### Prinsip Utama
JANGAN mengganti Node.js, React, atau MySQL dengan framework maupun database lain.

Jangan melakukan migrasi teknologi tanpa alasan teknis yang benar-benar kuat dan persetujuan saya.

---

# 3. TAHAP PERTAMA: AUDIT PROJECT EXISTING

Sebelum mengubah kode apa pun, lakukan pemeriksaan menyeluruh terhadap proyek yang sudah tersedia.

Periksa:

1. Struktur folder frontend dan backend.
2. Konfigurasi package.json.
3. Daftar dependencies dan versinya.
4. Konfigurasi environment variables.
5. Koneksi backend dengan MySQL.
6. Struktur tabel database yang sudah tersedia.
7. Relasi antar tabel.
8. API endpoints yang sudah dibuat.
9. Komponen React yang sudah tersedia.
10. Integrasi frontend dengan backend.
11. Autentikasi dan sistem hak akses.
12. Fitur yang sudah berjalan dan belum berjalan.
13. Error pada browser console.
14. Error pada terminal backend.
15. Potensi bug, duplikasi kode, dan kerentanan keamanan.

Buat laporan audit dengan kategori:

- WORKING: Fitur berjalan normal.
- NEED IMPROVEMENT: Fitur berjalan tetapi perlu disempurnakan.
- BROKEN: Fitur mengalami error.
- NOT IMPLEMENTED: Fitur belum tersedia.
- SECURITY RISK: Ditemukan potensi masalah keamanan.

### Ketentuan Penting
- Jangan menghapus kode yang sudah berfungsi tanpa alasan.
- Jangan membuat ulang project.
- Jangan mengubah struktur folder secara sembarangan.
- Jangan mengganti nama tabel atau kolom tanpa memeriksa dependensinya.
- Jangan menghapus data database.
- Jangan membuat implementasi duplikat.
- Pertahankan fitur yang sudah berjalan.

Setelah audit, tentukan urutan pekerjaan berdasarkan tingkat prioritas.

---

# 4. MODUL UTAMA APLIKASI

## A. Dashboard

Buat dashboard sesuai peran pengguna.

Informasi yang ditampilkan:
- Total pasien ibu.
- Total pasien bayi.
- Jumlah kunjungan pemeriksaan.
- Jadwal pemeriksaan.
- Jumlah pasien yang sedang dalam pemantauan.
- Jumlah persalinan.
- Aktivitas tenaga kesehatan.
- Statistik pelayanan.
- Notifikasi administrasi.

Data dashboard harus diambil dari database melalui API, bukan menggunakan angka dummy.

## B. Registrasi dan Manajemen Pasien

Fitur:
- Registrasi pasien baru.
- Pencarian pasien.
- Edit biodata.
- Detail pasien.
- Riwayat kunjungan.
- Status pasien.
- Nomor rekam medis otomatis dan unik.

Data ibu:
- Nomor rekam medis.
- NIK.
- Nama lengkap.
- Tempat dan tanggal lahir.
- Alamat.
- Nomor telepon.
- Golongan darah jika tersedia.
- Data keluarga atau penanggung jawab.

Data obstetri:
- Gravida.
- Para.
- Abortus.
- Riwayat kehamilan.
- Riwayat persalinan.
- Riwayat komplikasi.
- Riwayat kesehatan yang relevan.

Validasi NIK dan nomor rekam medis harus dilakukan dengan benar.

## C. Rekam Medis Digital Ibu dan Bayi

Sediakan halaman rekam medis yang terintegrasi.

Data pemeriksaan kehamilan:
- Tanggal pemeriksaan.
- Usia kehamilan.
- Berat badan.
- Tekanan darah.
- Tinggi fundus uteri.
- Denyut jantung janin.
- Keluhan pasien.
- Hasil pemeriksaan fisik.
- Hasil pemeriksaan penunjang.
- Diagnosis atau assessment oleh tenaga kesehatan.
- Tindakan dan rencana tindak lanjut.

Seluruh data pemeriksaan harus mempunyai hubungan dengan pasien dan kunjungan terkait.

Pastikan riwayat pemeriksaan dapat dilihat berdasarkan urutan waktu.

## D. Kolaborasi dan Log Aktivitas Tenaga Kesehatan

Implementasikan sistem pencatatan aktivitas tenaga kesehatan.

Setiap aktivitas harus menyimpan:
- ID pengguna.
- Nama tenaga kesehatan.
- ID pasien.
- Jenis aktivitas.
- Waktu aktivitas.
- Data yang dibuat atau diperbarui.
- Riwayat perubahan yang relevan.

Fitur:
- Beberapa tenaga kesehatan dapat mengakses rekam medis sesuai hak akses.
- Perubahan data tercatat.
- Identitas petugas yang melakukan perubahan diketahui.
- Timestamp menggunakan standar waktu yang konsisten.
- Riwayat aktivitas tidak dapat dimanipulasi melalui antarmuka biasa.

Gunakan audit trail untuk perubahan data penting.

Jangan mengizinkan perubahan rekam medis secara diam-diam tanpa jejak aktivitas.

## E. Generator Laporan SOAP

Implementasikan formulir SOAP terstruktur:

1. Subjective.
2. Objective.
3. Assessment.
4. Planning.

Fitur:
- Input SOAP per kunjungan.
- Menghubungkan SOAP dengan pasien.
- Menghubungkan SOAP dengan pemeriksaan terkait.
- Menyimpan identitas tenaga kesehatan.
- Menampilkan riwayat SOAP.
- Membuat draf laporan.
- Mencetak laporan PDF.

Pastikan format PDF profesional, rapi, dan konsisten.

Data SOAP harus berasal dari input tenaga kesehatan dan data pemeriksaan yang relevan.

Jangan membuat diagnosis, tindakan, atau rekomendasi klinis otomatis yang tidak dimasukkan atau diverifikasi oleh tenaga kesehatan.

## F. Continuity of Care (COC)

Implementasikan dokumentasi asuhan kebidanan berkesinambungan.

Sistem harus mampu menghubungkan riwayat pelayanan pasien berdasarkan tahapan:

- Kehamilan.
- Persalinan.
- Nifas.
- Bayi baru lahir.
- Pelayanan lanjutan ibu dan bayi.

Fitur:
- Timeline pelayanan.
- Riwayat pemeriksaan.
- Riwayat tindakan.
- Catatan tenaga kesehatan.
- Dokumentasi SOAP terkait.
- Generator laporan COC.
- Ekspor PDF.

Pastikan seluruh dokumentasi terhubung dengan identitas pasien dan kunjungan yang benar.

COC harus dapat disusun berdasarkan data aktual, bukan data buatan.

## G. Modul Persalinan

Buat modul khusus untuk pencatatan persalinan.

Fitur:
- Identitas ibu.
- Riwayat kehamilan terkait.
- Waktu masuk fasilitas kesehatan.
- Kondisi awal pasien.
- Pemantauan tahapan persalinan.
- Pencatatan tindakan.
- Waktu dan tanggal persalinan.
- Identitas tenaga kesehatan yang menangani.
- Dokumentasi kondisi ibu.
- Dokumentasi hasil persalinan.

Sediakan checklist pemantauan 60 langkah asuhan persalinan normal.

PENTING:
Daftar 60 langkah harus mengacu pada protokol resmi yang digunakan fasilitas kesehatan dan telah diverifikasi tenaga kesehatan yang kompeten. Jangan mengarang isi checklist atau menganggap seluruh langkah berlaku universal pada setiap kasus.

Checklist harus dapat dikonfigurasi dan mempunyai status:
- Belum dilakukan.
- Sudah dilakukan.
- Tidak berlaku.
- Memerlukan dokumentasi tambahan.

Setiap checklist menyimpan waktu dan identitas petugas.

## H. Modul Bayi Baru Lahir

Fitur:
- Registrasi identitas sementara bayi.
- Hubungan bayi dengan identitas ibu.
- Tanggal dan waktu lahir.
- Jenis kelamin.
- Berat badan lahir.
- Panjang badan.
- Lingkar kepala.
- Kondisi bayi.
- Dokumentasi pemeriksaan awal.
- Pencatatan IMD.
- Pencatatan imunisasi Hepatitis B.
- Catatan pelayanan bayi.

Gunakan identitas sementara seperti:

"Bayi Ny. [Nama Ibu]"

Identitas sementara harus mempunyai ID internal yang unik dan dapat diperbarui setelah identitas resmi bayi tersedia.

Hubungan ibu dan bayi harus tetap terjaga meskipun identitas bayi berubah.

Jangan membuat satu data bayi terhubung ke ibu yang salah.

## I. Modul Pelaporan

Sediakan laporan:
- Data pasien.
- Kunjungan pemeriksaan.
- Pemeriksaan kehamilan.
- Dokumentasi SOAP.
- Laporan COC.
- Persalinan.
- Bayi baru lahir.
- Aktivitas tenaga kesehatan.
- Statistik pelayanan.

Fitur:
- Filter berdasarkan tanggal.
- Filter berdasarkan pasien.
- Filter berdasarkan tenaga kesehatan.
- Filter berdasarkan jenis pelayanan.
- Ekspor PDF.
- Ekspor Excel jika dibutuhkan.

Semua laporan harus mengambil data aktual dari database.

---

# 5. DATABASE ARCHITECTURE — PRIORITAS TERTINGGI

Saya ingin database dirancang secara profesional, scalable, konsisten, dan memiliki relasi yang tepat.

Jangan membuat seluruh data dalam satu tabel besar.

Gunakan prinsip:
- Database normalization hingga 3NF jika sesuai.
- Primary Key.
- Foreign Key.
- Unique Constraint.
- Indexing.
- Referential Integrity.
- Proper Data Types.
- Timestamp Management.
- Transaction Management.

### Rekomendasi Struktur Entitas

Evaluasi kebutuhan dan implementasikan tabel berdasarkan domain berikut:

**A. Authentication & User Management**
- users
- roles
- permissions
- role_permissions
- user_roles
- user_sessions

**B. Patient Management**
- mothers
- babies
- guardians
- patient_addresses
- patient_contacts

**C. Obstetric History**
- obstetric_histories
- pregnancy_records
- pregnancy_risk_assessments

**D. Medical Visits**
- visits
- antenatal_examinations
- physical_examinations
- supporting_examinations
- medical_assessments
- medical_actions

**E. Clinical Documentation**
- soap_records
- soap_subjective
- soap_objective
- soap_assessment
- soap_planning
- coc_records
- coc_visit_links

Evaluasi apakah pemisahan tabel SOAP tersebut memang diperlukan atau lebih tepat menggunakan satu tabel terstruktur.

**F. Labor and Delivery**
- deliveries
- labor_monitoring
- labor_checklists
- labor_checklist_items
- delivery_actions

**G. Newborn Management**
- newborn_records
- newborn_examinations
- newborn_immunizations
- mother_baby_relationships

**H. Activity and Audit**
- activity_logs
- audit_logs
- record_versions

**I. Reporting**
- report_templates
- report_exports

Daftar tersebut merupakan rancangan awal, bukan kewajiban membuat semua tabel secara membabi buta.

Evaluasi kebutuhan bisnis, normalisasi, dan kemungkinan redundansi sebelum menentukan struktur final.

### Standar Database

1. Gunakan BIGINT UNSIGNED atau tipe ID lain yang konsisten untuk primary key.
2. Gunakan foreign key dengan relasi yang tepat.
3. Gunakan DECIMAL untuk data numerik yang membutuhkan presisi.
4. Gunakan DATE untuk tanggal dan DATETIME untuk waktu.
5. Gunakan ENUM hanya untuk status yang benar-benar stabil; gunakan tabel referensi untuk data yang dapat dikonfigurasi.
6. Tambahkan created_at dan updated_at.
7. Gunakan deleted_at jika soft delete memang diperlukan.
8. Tambahkan index pada foreign key dan kolom pencarian yang sering digunakan.
9. Hindari penyimpanan data yang sama berulang kali.
10. Gunakan transaksi untuk proses yang melibatkan beberapa tabel.
11. Jangan menghapus rekam medis hanya karena pasien dinonaktifkan.
12. Terapkan aturan retensi dan koreksi rekam medis sesuai ketentuan yang berlaku.

### Database Documentation

Buat dokumentasi:
- ERD (Entity Relationship Diagram).
- Penjelasan masing-masing tabel.
- Penjelasan setiap kolom.
- Primary key dan foreign key.
- Relasi one-to-one.
- Relasi one-to-many.
- Relasi many-to-many.
- Index strategy.
- Migration files.
- Database seeders untuk data referensi dan akun pengujian.

Pastikan database dapat dikembangkan tanpa merusak data yang sudah ada.

---

# 6. BACKEND ARCHITECTURE

Gunakan arsitektur modular dan separation of concerns.

Pisahkan:
- Routes.
- Controllers.
- Services.
- Repositories jika diperlukan.
- Middlewares.
- Validators.
- Configurations.
- Database.
- Utilities.

Contoh struktur yang dapat dijadikan referensi:

backend/
├── src/
│   ├── config/
│   ├── database/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── patients/
│   │   ├── pregnancies/
│   │   ├── visits/
│   │   ├── examinations/
│   │   ├── soap/
│   │   ├── coc/
│   │   ├── deliveries/
│   │   ├── newborns/
│   │   ├── reports/
│   │   └── audit/
│   ├── middlewares/
│   ├── utils/
│   └── app.js
├── migrations/
├── seeders/
├── tests/
├── .env.example
└── package.json

Jangan memaksakan struktur ini jika project existing sudah mempunyai struktur modular yang baik.

### API Standards

Gunakan RESTful API dengan:
- HTTP status codes yang benar.
- Validasi request.
- Validasi parameter.
- Centralized error handling.
- Pagination.
- Filtering.
- Sorting.
- Consistent JSON response.

Contoh endpoint:

POST /api/auth/login
GET /api/patients
POST /api/patients
GET /api/patients/:id
PUT /api/patients/:id
GET /api/patients/:id/visits
POST /api/visits
POST /api/soap
GET /api/patients/:id/soap
GET /api/patients/:id/coc
POST /api/deliveries
POST /api/newborns
GET /api/reports

Sesuaikan endpoint dengan struktur yang sudah ada.

---

# 7. FRONTEND ARCHITECTURE

Gunakan React dengan komponen reusable.

Pastikan:
- Struktur halaman konsisten.
- Routing berjalan normal.
- API integration berjalan.
- Loading state tersedia.
- Error state tersedia.
- Empty state tersedia.
- Form validation berjalan.
- Notifikasi keberhasilan dan kegagalan tersedia.
- Data tabel memiliki pagination.
- Search dan filtering berjalan.
- Layout responsif untuk desktop, tablet, dan mobile.

### UI/UX Design Direction

Buat tampilan aplikasi kesehatan profesional dengan karakteristik:

- Clean Healthcare Dashboard.
- Modern Clinical Information System.
- Minimalist Interface.
- Konsistensi warna.
- Tipografi mudah dibaca.
- Navigasi intuitif.
- Sidebar yang terstruktur.
- Dashboard informatif.
- Tabel rekam medis yang rapi.
- Formulir yang mudah digunakan tenaga kesehatan.

Hindari tampilan terlalu ramai, dekorasi berlebihan, dan penggunaan dummy data sebagai pengganti integrasi backend.

---

# 8. SECURITY & DATA PRIVACY

Karena aplikasi menyimpan data kesehatan dan identitas pasien, keamanan merupakan prioritas utama.

Implementasikan:
- Password hashing menggunakan Argon2id atau bcrypt.
- Authentication.
- Role-Based Access Control (RBAC).
- Validasi dan sanitasi input.
- SQL injection prevention.
- XSS protection.
- CORS configuration.
- Rate limiting.
- Secure session/token handling.
- Environment variables.
- Audit trail.
- Backup database.
- Pembatasan akses terhadap data pasien.

Jangan menyimpan password dalam bentuk plaintext.

Jangan mengekspos NIK, data kesehatan, atau informasi sensitif melalui API yang tidak berhak mengaksesnya.

Jangan menaruh secret key, database password, atau token di repository.

Pastikan pengelolaan data sesuai dengan ketentuan perlindungan data pribadi dan rekam medis yang berlaku di Indonesia, termasuk UU Pelindungan Data Pribadi dan ketentuan rekam medis elektronik yang relevan.

---

# 9. TESTING & QUALITY ASSURANCE

Setelah melakukan perbaikan, lakukan pengujian menyeluruh.

### Backend Testing
- Database connection.
- Authentication.
- Authorization.
- CRUD pasien.
- CRUD pemeriksaan.
- SOAP.
- COC.
- Persalinan.
- Bayi baru lahir.
- Reporting.
- Audit log.

### Frontend Testing
- Login.
- Dashboard.
- Navigasi.
- Form input.
- Validasi.
- Pencarian.
- Filtering.
- Integrasi API.
- Export PDF.

### Integration Testing

Pastikan alur berikut berhasil:

1. Admin melakukan registrasi ibu.
2. Bidan membuka rekam medis ibu.
3. Bidan melakukan pemeriksaan kehamilan.
4. Bidan mengisi dokumentasi SOAP.
5. Sistem menyimpan riwayat pemeriksaan.
6. Tenaga kesehatan lain yang berwenang dapat melihat riwayat tersebut.
7. Sistem mencatat aktivitas pengguna.
8. Bidan mencatat persalinan.
9. Bidan membuat data bayi baru lahir.
10. Data bayi terhubung dengan ibu.
11. Sistem menghasilkan laporan COC.
12. Laporan dapat diekspor ke PDF.

Jangan menyatakan fitur selesai apabila belum diuji.

---

# 10. ATURAN PENGERJAAN PROJECT

Ikuti aturan berikut selama pengembangan:

1. Jangan membangun ulang project dari nol.
2. Jangan menghapus fitur yang sudah berjalan.
3. Jangan mengubah teknologi utama.
4. Jangan menggunakan dummy data untuk menggantikan integrasi database.
5. Jangan membuat tabel database tanpa memahami relasinya.
6. Jangan membuat endpoint duplikat.
7. Jangan membuat komponen React yang redundan.
8. Jangan mengubah environment configuration tanpa alasan.
9. Jangan mengabaikan error yang muncul.
10. Jangan melakukan destructive database migration.
11. Jangan mengarang protokol atau keputusan klinis.
12. Jangan menyelesaikan banyak fitur dengan mengorbankan kestabilan fitur yang sudah berjalan.

Setiap perubahan harus mempunyai alasan teknis yang jelas.

Sebelum mengubah database, buat migration yang aman dan pertimbangkan backup.

Apabila menemukan masalah, jelaskan penyebabnya, kemudian lakukan perbaikan yang sesuai.

Apabila terdapat informasi yang belum diketahui, periksa source code terlebih dahulu. Jangan membuat asumsi yang dapat merusak aplikasi.

---

# 11. WORKFLOW PENGEMBANGAN

Kerjakan secara bertahap.

**PHASE 1 — PROJECT AUDIT**
- Analisis struktur project.
- Analisis frontend.
- Analisis backend.
- Analisis database.
- Identifikasi bug.
- Buat laporan kondisi project.

**PHASE 2 — DATABASE OPTIMIZATION**
- Evaluasi skema MySQL.
- Perbaiki relasi.
- Optimalkan indexing.
- Evaluasi normalisasi.
- Buat ERD.
- Buat migration yang aman.

**PHASE 3 — BACKEND OPTIMIZATION**
- Perbaiki API.
- Perbaiki database integration.
- Perbaiki validasi.
- Perbaiki autentikasi.
- Implementasikan business logic.

**PHASE 4 — FRONTEND INTEGRATION**
- Perbaiki halaman React.
- Integrasikan API.
- Perbaiki form.
- Perbaiki navigasi.
- Perbaiki UX.
- Hilangkan ketergantungan pada dummy data.

**PHASE 5 — MODULE COMPLETION**
- Patient Management.
- Medical Records.
- SOAP.
- COC.
- Labor and Delivery.
- Newborn Management.
- Reporting.
- Audit Trail.

**PHASE 6 — TESTING**
- Unit testing.
- Integration testing.
- API testing.
- UI testing.
- Security testing.
- Bug fixing.

**PHASE 7 — FINALIZATION**
- Dokumentasi teknis.
- ERD final.
- API documentation.
- Database documentation.
- Installation guide.
- Deployment guide.
- Final testing report.

Jangan langsung mengerjakan semua fase sekaligus. Selesaikan dan verifikasi setiap fase sebelum melanjutkan ke fase berikutnya.

---

# 12. FORMAT LAPORAN SETIAP PENGERJAAN

Setiap kali menyelesaikan pekerjaan, berikan laporan dengan format:

### A. Analisis
Apa masalah yang ditemukan?

### B. Penyebab
Apa penyebab teknisnya?

### C. Solusi
Apa yang diperbaiki atau ditambahkan?

### D. File yang Diubah
Sebutkan path file yang dibuat, diperbarui, atau dihapus.

### E. Database Changes
Jelaskan perubahan tabel, kolom, relasi, dan migration jika ada.

### F. Testing
Jelaskan pengujian yang telah dilakukan dan hasil aktualnya.

### G. Remaining Issues
Apa yang masih belum selesai?

### H. Next Steps
Apa pekerjaan berikutnya yang paling prioritas?

---

# 13. INSTRUKSI PERTAMA

SEKARANG MULAI DENGAN PHASE 1: PROJECT AUDIT.

Jangan langsung menulis ulang source code.

Pertama, periksa seluruh struktur folder frontend, backend, konfigurasi, API, dan database yang tersedia.

Setelah itu:

1. Berikan gambaran arsitektur aplikasi saat ini.
2. Identifikasi fitur yang sudah berjalan.
3. Identifikasi fitur yang belum selesai.
4. Identifikasi bug dan masalah integrasi.
5. Evaluasi struktur database MySQL.
6. Identifikasi masalah keamanan.
7. Buat prioritas perbaikan.
8. Berikan rekomendasi tahapan pengerjaan.

Setelah laporan audit diberikan, lanjutkan perbaikan secara bertahap dengan menjaga agar seluruh fitur existing tetap berfungsi.

**TARGET AKHIR: Aplikasi Sistem Informasi Dokumentasi & Asuhan Kebidanan Terintegrasi yang stabil, terintegrasi, aman, memiliki struktur database profesional, mudah dikembangkan, dan siap melalui proses pengujian serta validasi oleh tenaga kesehatan sebelum digunakan dalam pelayanan nyata.**