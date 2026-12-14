# Dokumentasi Database BidanCare

Database utama: `db_asuhan_kebidanan`

Database menggunakan MySQL/MariaDB dengan engine InnoDB, karakter `utf8mb4`, dan relational integrity melalui foreign key.

## Tabel Inti

### roles

Menentukan role pengguna:

- `super_admin`
- `admin`
- `midwife`
- `nurse`
- `staff`
- `supervisor`
- `bidan`
- `perawat`

### users

Menyimpan identitas, role, kredensial, status akun, dan data administrasi pengguna.

Kolom penting:

- `role_id`
- `full_name`
- `username`
- `email`
- `password_hash`
- `account_status`
- `is_active`
- `nik`
- `facility_name`
- `professional_id`
- `sip_number`
- `password_changed_at`

Password disimpan dalam bentuk bcrypt hash.

### mothers

Menyimpan data ibu dan informasi obstetri inti.

Kolom penting:

- `medical_record_number`
- `nik`
- `full_name`
- `birth_place`
- `birth_date`
- `gravida`
- `para`
- `abortion_count`
- `created_by`

### babies

Menyimpan bayi baru lahir dan relasinya dengan ibu.

Kolom penting:

- `mother_id`
- `medical_record_number`
- `temporary_name`
- `full_name`
- `gender`
- `birth_date`
- `birth_weight`
- `birth_length`
- `head_circumference`
- `imd_status`
- `hepatitis_b_status`

### visits

Menyimpan kunjungan klinis atau administratif pasien ibu.

Kolom penting:

- `mother_id`
- `user_id`
- `visit_type`
- `visit_date`
- `status`
- Data pemeriksaan fisik dan keluhan.

### soap_records

Menyimpan dokumentasi SOAP berdasarkan `visit_id`.

Kolom:

- `subjective`
- `objective`
- `assessment`
- `planning`
- `record_status`
- `verified_at`
- `verified_by`

## RBAC

### permissions

Daftar permission granular seperti `users.view`, `mothers.create`, dan `soap.create`.

### role_permissions

Relasi many-to-many antara role dan permission.

## Session dan Keamanan

### user_sessions

Menyimpan session pengguna dengan hash token, waktu kedaluwarsa, IP, user agent, dan status pencabutan.

Session mentah tidak disimpan.

### password_reset_tokens

Menyimpan hash reset token, masa berlaku, dan status penggunaan.

### activity_logs

Menyimpan audit login, logout, registrasi, perubahan status, dan aktivitas lain.

Kolom penting:

- `user_id`
- `activity_type`
- `module_name`
- `record_id`
- `description`
- `ip_address`
- `user_agent`
- `created_at`

## Pengaturan

### facilities

Menyimpan identitas fasilitas kesehatan.

### system_settings

Menyimpan konfigurasi berbasis key/value.

Kolom:

- `setting_key`
- `setting_value`
- `setting_group`
- `updated_by`
- `updated_at`

## Relasi Utama

```text
roles 1 --- * users
users 1 --- * mothers.created_by
mothers 1 --- * babies
mothers 1 --- * visits
users 1 --- * visits
visits 1 --- * soap_records
users 1 --- * soap_records
roles * --- * permissions melalui role_permissions
users 1 --- * user_sessions
users 1 --- * password_reset_tokens
users 1 --- * activity_logs
```

## Index dan Batasan

- Primary key BIGINT UNSIGNED dengan auto increment.
- Unique username, email, medical record number, session hash, dan reset token hash.
- Foreign key untuk memelihara referential integrity.
- Index pada foreign key, nama pasien, tanggal kunjungan, status, dan audit.
- Data sensitif tidak boleh diekspos melalui endpoint tanpa permission.

## Migration

Migration tersedia pada:

```text
database/rbac_migration.sql
```

Jalankan:

```bash
npm run migrate
```

Migration dirancang dapat dijalankan berulang untuk penambahan kolom dan tabel RBAC.
