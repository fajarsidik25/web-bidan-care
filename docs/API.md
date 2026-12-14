# Dokumentasi API BidanCare

## Base URL

Development:

```text
http://127.0.0.1:3001
```

Frontend Vite menyediakan proxy `/api` ke port backend.

## Autentikasi

Endpoint privat memerlukan header:

```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

## Health

### GET /api/health

Memeriksa konektivitas backend dan database.

```json
{
  "success": true,
  "database": "connected"
}
```

## Autentikasi

### POST /api/auth/login

Body:

```json
{
  "username": "rina",
  "password": "bidan123"
}
```

`username` dapat berupa username atau email.

### GET /api/auth/me

Mengembalikan profil pengguna aktif.

### POST /api/auth/logout

Mencabut session JWT saat ini.

### POST /api/auth/change-password

Body:

```json
{
  "old_password": "password-lama",
  "new_password": "password-baru",
  "confirm_password": "password-baru"
}
```

Password baru minimal 8 karakter. Semua session lain dicabut.

### POST /api/auth/forgot-password

Body:

```json
{
  "username_or_email": "rina"
}
```

Token reset dibuat untuk akun yang ditemukan. Saat ini token tercatat pada log backend dan belum dikirim melalui email.

### POST /api/auth/reset-password

Body:

```json
{
  "token": "<reset-token>",
  "new_password": "password-baru",
  "confirm_password": "password-baru"
}
```

Token reset hanya dapat digunakan sekali dan memiliki masa berlaku.

### POST /api/auth/register-midwife

Membuat permohonan registrasi bidan dengan status `pending_verification`.

## Session

### GET /api/sessions

Melihat session aktif dan riwayat session pengguna.

### POST /api/sessions/revoke-all

Mencabut seluruh session pengguna.

## Pengguna dan RBAC

### GET /api/users

Permission: `users.view`

### POST /api/users

Permission: `users.create`

### PATCH /api/users/:id/status

Permission: `users.deactivate`

Body:

```json
{
  "account_status": "active"
}
```

Status valid:

- `pending_verification`
- `verified`
- `rejected`
- `active`
- `inactive`
- `suspended`

### GET /api/roles

Permission: `roles.manage`

### PUT /api/roles/:id/permissions

Permission: `roles.manage`

Body:

```json
{
  "permissions": [
    "mothers.view",
    "mothers.create",
    "soap.create"
  ]
}
```

## Pengaturan Sistem

### GET /api/settings

Permission: `settings.view`

### PUT /api/settings

Permission: `settings.update`

Body:

```json
{
  "settings": {
    "app_name": "BidanCare",
    "facility_name": "Puskesmas Sukamaju",
    "timezone": "Asia/Jakarta"
  }
}
```

## Ibu dan Dashboard

### GET /api/mothers

Permission: `mothers.view`

Query optional:

```text
search=<nama/no-rm/nik>
limit=<jumlah>
offset=<offset>
```

### POST /api/mothers

Permission: `mothers.create`

Body utama:

```json
{
  "full_name": "Nama Ibu",
  "nik": "3273010101900001",
  "birth_place": "Bandung",
  "birth_date": "1990-01-01",
  "phone": "081200000001",
  "address": "Alamat",
  "gravida": 1,
  "para": 0,
  "abortion_count": 0,
  "notes": "Riwayat obstetri"
}
```

### GET /api/dashboard

Mengembalikan ringkasan dashboard berdasarkan database.

## Visit

### POST /api/visits

Permission: `visits.create`

Body:

```json
{
  "mother_id": 1,
  "visit_type": "antenatal",
  "gestational_age_weeks": 20,
  "weight": 60,
  "systolic_pressure": 120,
  "diastolic_pressure": 80,
  "complaints": "Keluhan pasien",
  "clinical_notes": "Catatan klinis"
}
```

Jenis kunjungan:

- `antenatal`
- `labor`
- `postpartum`
- `family_planning`
- `other`

## SOAP

### POST /api/soap

Permission: `soap.create`

Body:

```json
{
  "visit_id": 1,
  "subjective": "Keluhan subjektif",
  "objective": "Temuan objektif",
  "assessment": "Penilaian",
  "planning": "Rencana tindak lanjut"
}
```

### GET /api/mothers/:id/soap

Permission: `soap.view`

Mengembalikan seluruh SOAP ibu berdasarkan kunjungan.

## Bayi

### POST /api/babies

Permission: `babies.update`

Body:

```json
{
  "mother_id": 1,
  "temporary_name": "Bayi Ny. Nama Ibu",
  "birth_date": "2026-12-14T08:30",
  "birth_weight": 3200,
  "birth_length": 49,
  "head_circumference": 34,
  "imd_status": "done",
  "hepatitis_b_status": "done"
}
```

## Audit Log

### GET /api/activity-logs

Permission: `audit_logs.view`

Mengembalikan maksimal 100 aktivitas terbaru.

## Status Error

- `400`: Request atau data tidak valid.
- `401`: Token tidak ada, tidak valid, atau kedaluwarsa.
- `403`: Sesi tidak aktif atau permission/role tidak mencukupi.
- `409`: Duplikasi data.
- `500`: Kesalahan server atau database.
