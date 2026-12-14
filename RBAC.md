# TASK: IMPLEMENTASI AUTHENTICATION, REGISTRASI BIDAN, SUPER ADMIN, DAN SYSTEM SETTINGS

Bertindaklah sebagai Senior Full-Stack Developer, Backend Engineer, Database Architect, dan Cybersecurity Engineer.

Saya sedang mengembangkan Sistem Informasi Dokumentasi & Asuhan Kebidanan Terintegrasi menggunakan:

- Frontend: React.js
- Backend: Node.js + Express.js
- Database: MySQL
- API: RESTful API

PROYEK SUDAH BERADA DI TENGAH PEMBANGUNAN.

Tugas Anda adalah melanjutkan dan menyempurnakan fitur autentikasi, pengaturan sistem, registrasi bidan, manajemen pengguna, serta Super Admin.

JANGAN membuat ulang project dari awal. Periksa seluruh source code terlebih dahulu dan pertahankan fitur yang sudah berjalan.

==================================================
1. AUTHENTICATION & SESSION MANAGEMENT
==================================================

Sempurnakan sistem autentikasi agar berfungsi secara menyeluruh.

Fitur wajib:

A. Login
- Login menggunakan username atau email.
- Password menggunakan hashing yang aman.
- Validasi kredensial melalui backend.
- Menampilkan pesan error jika login gagal.
- Mengarahkan pengguna berdasarkan role.
- Menyimpan status autentikasi secara aman.

B. Logout
- Tombol logout pada sidebar atau profil pengguna.
- Logout harus benar-benar mengakhiri sesi.
- Menghapus atau mencabut refresh token jika digunakan.
- Menghapus data autentikasi dari client.
- Mengarahkan pengguna ke halaman login.
- Mencegah pengguna kembali ke dashboard melalui tombol Back setelah logout.
- API yang membutuhkan autentikasi harus menolak token atau sesi yang sudah tidak valid.

C. Session Management
- Menampilkan informasi sesi pengguna.
- Mengelola masa berlaku token.
- Mendukung refresh token jika arsitektur menggunakannya.
- Menyediakan mekanisme logout dari semua perangkat.
- Menyimpan riwayat login dan logout.
- Mengelola sesi yang mencurigakan.

D. Forgot Password
- Fitur lupa password.
- Reset password menggunakan token sementara yang aman.
- Token memiliki batas waktu.
- Token hanya dapat digunakan satu kali.
- Jangan menampilkan password pengguna kepada administrator.

E. Change Password
- Pengguna dapat mengubah password sendiri.
- Wajib memasukkan password lama.
- Validasi password baru.
- Konfirmasi password baru.
- Invalidasi sesi lain jika password berubah, sesuai kebijakan keamanan.

==================================================
2. REGISTRASI BIDAN
==================================================

Buat modul khusus untuk registrasi bidan.

Registrasi bidan harus memiliki dua mekanisme:

A. Registrasi oleh Super Admin

Super Admin dapat:
- Menambahkan akun bidan.
- Mengisi biodata bidan.
- Menentukan username.
- Menentukan email.
- Menentukan role.
- Mengaktifkan atau menonaktifkan akun.
- Menentukan fasilitas kesehatan tempat bidan bertugas.
- Melakukan verifikasi data bidan.
- Melihat status akun.

B. Registrasi Mandiri Bidan

Bidan dapat mengajukan pembuatan akun melalui halaman registrasi.

Data registrasi:
- Nama lengkap.
- NIK.
- Email.
- Nomor telepon.
- Alamat.
- Tempat dan tanggal lahir.
- Nomor STR atau identitas profesional yang relevan.
- Nomor SIP jika relevan.
- Fasilitas kesehatan tempat bertugas.
- Username.
- Password.
- Konfirmasi password.

Ketentuan:
- Registrasi mandiri tidak langsung memberikan akses penuh.
- Status awal akun adalah pending_verification.
- Super Admin harus memverifikasi permohonan.
- Akun yang belum diverifikasi tidak dapat mengakses rekam medis.
- NIK, email, username, dan nomor identitas profesional harus divalidasi keunikannya sesuai kebijakan.
- Jangan menganggap dokumen STR/SIP valid hanya karena diunggah.
- Verifikasi dokumen dilakukan oleh pihak yang berwenang.

Status akun:
- pending_verification
- verified
- rejected
- active
- inactive
- suspended

Sediakan halaman khusus untuk melihat dan memproses permohonan registrasi bidan.

==================================================
3. SUPER ADMIN / SYSTEM OWNER
==================================================

Buat role khusus SUPER ADMIN.

Super Admin merupakan administrator tertinggi yang mempunyai kewenangan mengelola sistem.

Pastikan Super Admin berbeda dari Admin biasa.

Hak akses Super Admin:

A. User Management
- Melihat seluruh akun pengguna.
- Menambahkan pengguna.
- Mengubah data pengguna.
- Menghapus atau menonaktifkan akun sesuai kebijakan retensi.
- Mengubah role.
- Mereset status akun.
- Memverifikasi registrasi bidan.
- Melihat aktivitas pengguna.
- Mengelola akun yang terkunci.
- Melakukan suspend atau aktivasi akun.

B. Midwife Management
- Melihat seluruh data bidan.
- Mengubah biodata bidan.
- Melihat identitas profesional bidan.
- Mengelola status STR/SIP dan dokumen terkait.
- Mengubah fasilitas kesehatan tempat bertugas.
- Mengelola status kepegawaian.
- Melihat riwayat aktivitas bidan.
- Menonaktifkan akun bidan jika diperlukan.

C. Sensitive Data Management

Super Admin dapat mengakses data sensitif yang diperlukan untuk administrasi dan pengelolaan sistem, dengan kontrol akses khusus.

Contoh:
- Data identitas pengguna.
- NIK.
- Email.
- Nomor telepon.
- Data profesional bidan.
- Riwayat perubahan akun.
- Data administrasi fasilitas kesehatan.
- Metadata rekam medis.
- Riwayat aktivitas pengguna.

Untuk data rekam medis ibu dan bayi:
- Akses harus dibatasi berdasarkan tujuan dan kewenangan.
- Jangan memberikan akses klinis otomatis hanya karena seseorang memiliki role Super Admin.
- Pisahkan kewenangan administrasi sistem dan kewenangan pelayanan klinis.
- Terapkan akses khusus yang tercatat apabila Super Admin benar-benar perlu mengakses data klinis.

D. System Control
- Mengelola seluruh pengguna.
- Mengelola role dan permission.
- Mengatur konfigurasi sistem.
- Mengelola fasilitas kesehatan.
- Mengelola parameter aplikasi.
- Melihat system logs.
- Melihat security logs.
- Mengelola backup database.
- Melihat statistik penggunaan aplikasi.

==================================================
4. ROLE & PERMISSION MANAGEMENT
==================================================

Implementasikan RBAC secara terpusat.

Role yang diperlukan:

1. SUPER ADMIN
   - Pengendali administrasi sistem.
   - Manajemen akun dan konfigurasi.
   - Pengelolaan role dan permission.
   - Pengelolaan data administrasi sensitif.

2. ADMIN
   - Mengelola administrasi fasilitas kesehatan.
   - Registrasi pasien.
   - Mengelola data administratif.
   - Melihat laporan sesuai kewenangan.

3. BIDAN
   - Mengakses rekam medis sesuai penugasan.
   - Mengisi pemeriksaan.
   - Membuat SOAP.
   - Mengisi dokumentasi persalinan.
   - Mengisi dokumentasi bayi baru lahir.
   - Membuat laporan COC.

4. PERAWAT
   - Mengakses data pasien sesuai penugasan.
   - Mengisi dokumentasi sesuai kewenangan.

5. STAFF
   - Mengelola registrasi dan administrasi pasien.
   - Mengelola data nonklinis sesuai permission.

Jangan hanya menyembunyikan tombol di frontend.

Setiap permission wajib diperiksa oleh backend melalui middleware authorization.

Buat permission granular seperti:
- users.view
- users.create
- users.update
- users.deactivate
- users.verify
- roles.manage
- settings.view
- settings.update
- mothers.view
- mothers.create
- mothers.update
- babies.view
- babies.update
- visits.view
- visits.create
- soap.view
- soap.create
- soap.verify
- reports.view
- audit_logs.view
- sensitive_data.view

Sediakan sistem agar Super Admin dapat mengatur permission sesuai kebutuhan.

Jangan memberikan seluruh permission klinis kepada Super Admin secara otomatis.

==================================================
5. SYSTEM SETTINGS / PENGATURAN
==================================================

Saat ini fitur pengaturan belum berjalan dengan baik.

Audit seluruh halaman Settings yang sudah tersedia.

Periksa:
- Tombol yang tidak berfungsi.
- Form yang tidak tersimpan.
- API yang belum terhubung.
- Data pengaturan yang masih dummy.
- Validasi form.
- Integrasi dengan database.
- Hak akses halaman pengaturan.

Implementasikan pengaturan berikut:

A. Profile Settings
- Nama pengguna.
- Foto profil.
- Email.
- Nomor telepon.
- Jabatan.
- Fasilitas kesehatan.
- Ubah informasi profil.

B. Account Settings
- Ubah password.
- Pengaturan sesi.
- Riwayat login.
- Logout dari perangkat lain.

C. System Settings (Super Admin)
- Nama aplikasi.
- Logo aplikasi.
- Nama fasilitas kesehatan.
- Alamat fasilitas kesehatan.
- Nomor telepon fasilitas kesehatan.
- Email fasilitas kesehatan.
- Zona waktu.
- Format tanggal.
- Konfigurasi notifikasi.
- Pengaturan keamanan.

D. User Settings
- Manajemen akun.
- Manajemen role.
- Manajemen permission.
- Registrasi pengguna.
- Verifikasi bidan.

E. Notification Settings
- Notifikasi registrasi baru.
- Notifikasi akun diverifikasi.
- Notifikasi perubahan akun.
- Notifikasi aktivitas mencurigakan.

Semua pengaturan harus tersimpan di database dan dapat dimuat kembali setelah pengguna login ulang.

==================================================
6. ACTIVITY LOGS & SECURITY AUDIT
==================================================

Sempurnakan tabel activity_logs yang sudah tersedia.

Catat aktivitas:
- Login.
- Logout.
- Login gagal.
- Registrasi.
- Verifikasi akun.
- Perubahan profil.
- Perubahan password.
- Perubahan role.
- Perubahan permission.
- Aktivasi akun.
- Penonaktifan akun.
- Akses data sensitif.
- Perubahan konfigurasi sistem.
- Ekspor laporan.
- Aktivitas administrasi lainnya.

Setiap log harus menyimpan:
- User ID.
- Jenis aktivitas.
- Modul.
- Record ID jika tersedia.
- Timestamp.
- IP address.
- User agent.
- Deskripsi aktivitas.

Untuk perubahan data penting, gunakan audit log yang menyimpan nilai sebelum dan sesudah perubahan dengan perlindungan terhadap kebocoran data.

Jangan menyimpan password, access token, refresh token, atau secret dalam log.

Audit log harus bersifat append-only bagi aplikasi biasa dan tidak dapat dihapus atau dimodifikasi melalui dashboard pengguna.

==================================================
7. DATABASE OPTIMIZATION
==================================================

Periksa database existing sebelum membuat perubahan.

Evaluasi tabel berikut:
- users
- roles
- mothers
- babies
- visits
- soap_records
- activity_logs

Tambahkan tabel pendukung jika diperlukan:

- permissions
- role_permissions
- user_roles jika mendukung multi-role
- midwife_profiles
- midwife_registrations
- facilities
- user_sessions
- password_reset_tokens
- system_settings
- login_histories
- audit_logs
- notifications

Pastikan:
- Foreign key benar.
- Tidak ada relasi yang ambigu.
- Unique constraint diterapkan.
- Index sesuai kebutuhan.
- Migration aman.
- Data existing tetap dipertahankan.

Jangan menghapus database atau membuat ulang tabel existing.

Gunakan migration untuk setiap perubahan skema.

==================================================
8. FRONTEND UI/UX
==================================================

Sempurnakan tampilan React.

Sidebar:
- Dashboard
- Pasien Ibu
- Pasien Bayi
- Kunjungan
- Rekam Medis
- SOAP
- COC
- Persalinan
- Laporan
- Manajemen Pengguna (sesuai permission)
- Registrasi Bidan (sesuai permission)
- Pengaturan
- Logout

Header:
- Nama pengguna.
- Role pengguna.
- Foto profil.
- Notifikasi.
- Dropdown profil.
- Tombol logout.

Super Admin Dashboard:
- Total pengguna.
- Total bidan.
- Registrasi menunggu verifikasi.
- Pengguna aktif.
- Pengguna nonaktif.
- Aktivitas terbaru.
- Security alerts.
- Statistik penggunaan sistem.

Seluruh menu harus menyesuaikan permission pengguna.

Gunakan desain profesional, modern, responsif, dan konsisten dengan tema aplikasi kesehatan.

==================================================
9. SECURITY REQUIREMENTS
==================================================

Prioritaskan keamanan data kesehatan.

Wajib:
- Password hashing Argon2id atau bcrypt.
- Validasi backend.
- Authorization middleware.
- Proteksi SQL injection.
- Rate limiting.
- Proteksi brute force.
- Secure cookies jika menggunakan cookie-based authentication.
- CSRF protection jika diperlukan oleh arsitektur.
- XSS protection.
- Audit logging.
- Data masking.
- HTTPS pada deployment.
- Backup dan recovery.

Untuk akses data sensitif:
- Terapkan prinsip least privilege.
- Terapkan just-in-time access jika diperlukan.
- Catat alasan akses khusus.
- Catat identitas pengguna yang mengakses.
- Batasi durasi akses.
- Masking NIK dan informasi pribadi pada tampilan umum.
- Jangan memberikan akses tanpa batas hanya karena pengguna adalah Super Admin.

==================================================
10. TESTING & ACCEPTANCE CRITERIA
==================================================

Lakukan pengujian berikut:

1. Super Admin berhasil login.
2. Super Admin berhasil logout.
3. Session tidak dapat digunakan setelah logout.
4. Bidan dapat mengajukan registrasi.
5. Registrasi bidan berstatus pending.
6. Super Admin dapat memverifikasi bidan.
7. Bidan yang belum diverifikasi tidak dapat mengakses sistem klinis.
8. Bidan yang telah diverifikasi dapat login setelah akun diaktifkan.
9. Admin tidak dapat membuka fitur khusus Super Admin.
10. Bidan tidak dapat mengubah role sendiri.
11. Permission diperiksa oleh backend.
12. Pengaturan profil tersimpan di database.
13. Pengaturan sistem dapat disimpan dan dimuat kembali.
14. Perubahan akun tercatat di activity_logs.
15. Akses data sensitif tercatat.
16. Password tidak dapat dibaca oleh administrator.
17. Logout dari semua perangkat berfungsi.
18. Halaman yang tidak memiliki permission ditolak oleh backend.

Jangan menyatakan fitur berhasil sebelum benar-benar diuji.

==================================================
11. WORKFLOW PENGERJAAN
==================================================

PHASE 1: AUDIT AUTHENTICATION EXISTING

PHASE 2: IMPLEMENT LOGOUT & SESSION MANAGEMENT

PHASE 3: IMPLEMENT REGISTRASI BIDAN

PHASE 4: IMPLEMENT SUPER ADMIN

PHASE 5: IMPLEMENT ROLE & PERMISSION MANAGEMENT

PHASE 6: FIX SYSTEM SETTINGS

PHASE 7: IMPLEMENT ACTIVITY LOGS & SECURITY AUDIT

PHASE 8: DATABASE MIGRATION & OPTIMIZATION

PHASE 9: FRONTEND-BACKEND INTEGRATION

PHASE 10: TESTING & BUG FIXING

Kerjakan secara bertahap. Jangan langsung mengubah seluruh aplikasi dalam satu kali pengerjaan.

==================================================
12. INSTRUKSI PERTAMA
==================================================

Mulai dengan melakukan audit terhadap authentication, halaman pengaturan, struktur role, registrasi pengguna, dan tabel database existing.

Identifikasi fitur yang belum berjalan.

Setelah itu buat daftar perubahan yang diperlukan.

Kemudian implementasikan secara bertahap.

Jangan mengarang struktur project.
Jangan menghapus data existing.
Jangan membuat dummy integration.
Jangan mengubah teknologi utama.
Jangan melewati proses testing.

TARGET AKHIR:

Sistem memiliki autentikasi yang stabil, logout yang benar-benar berfungsi, registrasi bidan yang terverifikasi, Super Admin dengan kontrol administratif menyeluruh, pengaturan yang benar-benar terhubung dengan database, serta keamanan data pasien dan tenaga kesehatan yang terjaga.

Pastikan seluruh implementasi tetap kompatibel dengan project React + Node.js + MySQL yang sudah berjalan.