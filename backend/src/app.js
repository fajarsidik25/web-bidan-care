import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { pool } from './config/database.js';

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin tidak diizinkan'));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }));

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function authenticate(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: 'Token autentikasi diperlukan' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'development-only-secret');
    if (req.user.sid) {
      const tokenHash = crypto.createHash('sha256').update(req.user.sid).digest('hex');
      pool.query(
        'SELECT id FROM user_sessions WHERE session_token_hash = ? AND revoked_at IS NULL AND expires_at > NOW() LIMIT 1',
        [tokenHash]
      ).then(([rows]) => {
        if (!rows[0]) return res.status(401).json({ success: false, message: 'Sesi telah berakhir atau dicabut' });
        next();
      }).catch(next);
      return;
    }
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Token tidak valid atau telah kedaluwarsa' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Hak akses tidak mencukupi' });
    }
    next();
  };
}

function permission(permissionKey) {
  return async (req, res, next) => {
    try {
      const [rows] = await pool.query(
        `SELECT p.permission_key
         FROM users u
         JOIN roles r ON r.id = u.role_id
         JOIN role_permissions rp ON rp.role_id = r.id
         JOIN permissions p ON p.id = rp.permission_id
         WHERE u.id = ? AND p.permission_key = ? LIMIT 1`,
        [req.user.id, permissionKey]
      );
      if (!rows[0]) return res.status(403).json({ success: false, message: 'Permission tidak mencukupi' });
      next();
    } catch (error) {
      next(error);
    }
  };
}

async function logActivity(req, activityType, moduleName, recordId, description) {
  await pool.query(
    `INSERT INTO activity_logs
      (user_id, activity_type, module_name, record_id, description, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, activityType, moduleName, recordId, description, req.ip, req.get('user-agent')?.slice(0, 500) || null]
  );
}

app.get('/api/health', asyncHandler(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ success: true, database: 'connected' });
}));

app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username dan password wajib diisi' });
  }
  const [rows] = await pool.query(
    `SELECT u.id, u.full_name, u.username, u.email, u.password_hash, u.is_active,
            u.account_status, r.role_name
     FROM users u JOIN roles r ON r.id = u.role_id
     WHERE u.username = ? OR u.email = ?
     LIMIT 1`,
    [username.trim(), username.trim()]
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ success: false, message: 'Username atau password salah' });
  }
  if (!user.is_active || user.account_status === 'pending_verification' || user.account_status === 'rejected' ||
      user.account_status === 'inactive' || user.account_status === 'suspended') {
    return res.status(403).json({ success: false, message: 'Akun belum aktif atau belum diverifikasi' });
  }
  const sessionId = crypto.randomBytes(32).toString('hex');
  const sessionHash = crypto.createHash('sha256').update(sessionId).digest('hex');
  await pool.query(
    `INSERT INTO user_sessions (user_id, session_token_hash, ip_address, user_agent, expires_at)
     VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 8 HOUR))`,
    [user.id, sessionHash, req.ip, req.get('user-agent')?.slice(0, 500) || null]
  );
  await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);
  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, module_name, description, ip_address, user_agent)
     VALUES (?, 'LOGIN', 'auth', 'Login berhasil', ?, ?)`,
    [user.id, req.ip, req.get('user-agent')?.slice(0, 500) || null]
  );
  const token = jwt.sign(
    { id: user.id, name: user.full_name, role: user.role_name, sid: sessionId },
    process.env.JWT_SECRET || 'development-only-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
  res.json({ success: true, data: { token, user: { id: user.id, name: user.full_name, username: user.username, role: user.role_name } } });
}));

app.get('/api/auth/me', authenticate, asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.full_name, u.username, u.email, u.phone, u.facility_name, u.address,
            u.account_status, u.last_login_at, r.role_name
     FROM users u JOIN roles r ON r.id = u.role_id
     WHERE u.id = ? LIMIT 1`,
    [req.user.id]
  );
  res.json({ success: true, data: rows[0] || null });
}));

app.post('/api/auth/logout', authenticate, asyncHandler(async (req, res) => {
  if (req.user.sid) {
    const hash = crypto.createHash('sha256').update(req.user.sid).digest('hex');
    await pool.query('UPDATE user_sessions SET revoked_at = NOW() WHERE session_token_hash = ?', [hash]);
  }
  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, module_name, description, ip_address, user_agent)
     VALUES (?, 'LOGOUT', 'auth', 'Logout berhasil', ?, ?)`,
    [req.user.id, req.ip, req.get('user-agent')?.slice(0, 500) || null]
  );
  res.json({ success: true, message: 'Logout berhasil' });
}));

app.post('/api/auth/change-password', authenticate, asyncHandler(async (req, res) => {
  const { old_password, new_password, confirm_password } = req.body;
  if (!old_password || !new_password || new_password !== confirm_password) {
    return res.status(400).json({ success: false, message: 'Password lama dan konfirmasi password baru wajib valid' });
  }
  if (new_password.length < 8) return res.status(400).json({ success: false, message: 'Password baru minimal 8 karakter' });
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [req.user.id]);
  if (!rows[0] || !(await bcrypt.compare(old_password, rows[0].password_hash))) {
    return res.status(401).json({ success: false, message: 'Password lama salah' });
  }
  const hash = await bcrypt.hash(new_password, 12);
  await pool.query('UPDATE users SET password_hash = ?, password_changed_at = NOW() WHERE id = ?', [hash, req.user.id]);
  await pool.query('UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL', [req.user.id]);
  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, module_name, description, ip_address, user_agent)
     VALUES (?, 'CHANGE_PASSWORD', 'auth', 'Password diubah', ?, ?)`,
    [req.user.id, req.ip, req.get('user-agent')?.slice(0, 500) || null]
  );
  res.json({ success: true, message: 'Password berhasil diubah. Semua sesi telah berakhir.' });
}));

app.post('/api/auth/forgot-password', asyncHandler(async (req, res) => {
  const identifier = (req.body.username_or_email || '').trim();
  if (identifier) {
    const [rows] = await pool.query(
      'SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1',
      [identifier, identifier]
    );
    if (rows[0]) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      await pool.query(
        'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))',
        [rows[0].id, tokenHash]
      );
      console.log(`Password reset token for ${identifier}: ${rawToken}`);
    }
  }
  res.json({ success: true, message: 'Jika akun ditemukan, instruksi reset telah diproses.' });
}));

app.post('/api/auth/reset-password', asyncHandler(async (req, res) => {
  const { token, new_password, confirm_password } = req.body;
  if (!token || !new_password || new_password !== confirm_password || new_password.length < 8) {
    return res.status(400).json({ success: false, message: 'Token dan password baru minimal 8 karakter wajib valid' });
  }
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const [rows] = await pool.query(
    'SELECT id, user_id FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() LIMIT 1',
    [tokenHash]
  );
  if (!rows[0]) return res.status(400).json({ success: false, message: 'Token reset tidak valid atau telah kedaluwarsa' });
  const hash = await bcrypt.hash(new_password, 12);
  await pool.query('UPDATE users SET password_hash = ?, password_changed_at = NOW() WHERE id = ?', [hash, rows[0].user_id]);
  await pool.query('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?', [rows[0].id]);
  await pool.query('UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL', [rows[0].user_id]);
  res.json({ success: true, message: 'Password berhasil direset.' });
}));

app.post('/api/auth/register-midwife', asyncHandler(async (req, res) => {
  const { full_name, nik, email, phone, address, birth_place, birth_date, professional_id, sip_number, facility_name, username, password, confirm_password } = req.body;
  if (!full_name || !nik || !email || !phone || !username || !password || password !== confirm_password) {
    return res.status(400).json({ success: false, message: 'Data wajib dan konfirmasi password belum lengkap' });
  }
  if (!/^\d{16}$/.test(nik)) return res.status(400).json({ success: false, message: 'NIK harus 16 digit angka' });
  if (password.length < 8) return res.status(400).json({ success: false, message: 'Password minimal 8 karakter' });
  const [roleRows] = await pool.query("SELECT id FROM roles WHERE role_name IN ('bidan','midwife') LIMIT 1");
  if (!roleRows[0]) return res.status(500).json({ success: false, message: 'Role bidan belum dikonfigurasi' });
  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.query(
    `INSERT INTO users
      (role_id, full_name, username, email, password_hash, phone, is_active, account_status,
       nik, address, birth_place, birth_date, professional_id, sip_number, facility_name)
     VALUES (?, ?, ?, ?, ?, ?, FALSE, 'pending_verification', ?, ?, ?, ?, ?, ?, ?)`,
    [roleRows[0].id, full_name.trim(), username.trim(), email.trim(), hash, phone, nik, address || null,
     birth_place || null, birth_date || null, professional_id || null, sip_number || null, facility_name || null]
  );
  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, module_name, record_id, description)
     VALUES (?, 'REGISTER_PENDING', 'users', ?, 'Permohonan registrasi bidan menunggu verifikasi')`,
    [result.insertId, result.insertId]
  );
  res.status(201).json({ success: true, message: 'Permohonan registrasi dikirim dan menunggu verifikasi Super Admin.' });
}));

app.get('/api/sessions', authenticate, asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, ip_address, user_agent, revoked_at, expires_at, created_at
     FROM user_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
    [req.user.id]
  );
  res.json({ success: true, data: rows });
}));

app.post('/api/sessions/revoke-all', authenticate, asyncHandler(async (req, res) => {
  await pool.query('UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL', [req.user.id]);
  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, module_name, description, ip_address, user_agent)
     VALUES (?, 'REVOKE_SESSIONS', 'auth', 'Semua sesi dicabut', ?, ?)`,
    [req.user.id, req.ip, req.get('user-agent')?.slice(0, 500) || null]
  );
  res.json({ success: true, message: 'Semua sesi perangkat lain telah dicabut.' });
}));

app.get('/api/users', authenticate, permission('users.view'), asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id, u.full_name, u.username, u.email, u.phone, u.nik, u.account_status, u.is_active,
            u.facility_name, u.professional_id, u.sip_number, u.last_login_at, r.role_name
     FROM users u JOIN roles r ON r.id = u.role_id
     ORDER BY u.created_at DESC`
  );
  res.json({ success: true, data: rows });
}));

app.post('/api/users', authenticate, permission('users.create'), asyncHandler(async (req, res) => {
  const { full_name, username, email, password, role_id, phone, is_active = true, nik, facility_name, professional_id, sip_number } = req.body;
  if (!full_name || !username || !email || !password || !role_id) {
    return res.status(400).json({ success: false, message: 'Nama, username, email, password, dan role wajib diisi' });
  }
  if (password.length < 8) return res.status(400).json({ success: false, message: 'Password minimal 8 karakter' });
  if (nik && !/^\d{16}$/.test(nik)) return res.status(400).json({ success: false, message: 'NIK harus 16 digit angka' });
  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.query(
    `INSERT INTO users
      (role_id, full_name, username, email, password_hash, phone, is_active, account_status, nik, facility_name, professional_id, sip_number)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?)`,
    [role_id, full_name.trim(), username.trim(), email.trim(), hash, phone || null, is_active ? 1 : 0,
     nik || null, facility_name || null, professional_id || null, sip_number || null]
  );
  await logActivity(req, 'CREATE', 'users', result.insertId, `Menambahkan akun ${username}`);
  res.status(201).json({ success: true, data: { id: result.insertId } });
}));

app.patch('/api/users/:id/status', authenticate, permission('users.deactivate'), asyncHandler(async (req, res) => {
  const { account_status, is_active } = req.body;
  const allowed = ['pending_verification','verified','rejected','active','inactive','suspended'];
  if (!allowed.includes(account_status)) return res.status(400).json({ success: false, message: 'Status akun tidak valid' });
  await pool.query(
    'UPDATE users SET account_status = ?, is_active = ? WHERE id = ?',
    [account_status, is_active === false ? 0 : account_status === 'active' || account_status === 'verified' ? 1 : 0, req.params.id]
  );
  if (account_status !== 'active' && account_status !== 'verified') {
    await pool.query('UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL', [req.params.id]);
  }
  await logActivity(req, 'STATUS_CHANGE', 'users', req.params.id, `Mengubah status akun menjadi ${account_status}`);
  res.json({ success: true, message: 'Status akun diperbarui.' });
}));

app.get('/api/roles', authenticate, permission('roles.manage'), asyncHandler(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT r.id, r.role_name, r.description,
            GROUP_CONCAT(p.permission_key ORDER BY p.permission_key SEPARATOR ',') AS permissions
     FROM roles r
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id
     GROUP BY r.id ORDER BY r.id`
  );
  res.json({ success: true, data: rows });
}));

app.put('/api/roles/:id/permissions', authenticate, permission('roles.manage'), asyncHandler(async (req, res) => {
  const permissionKeys = Array.isArray(req.body.permissions) ? req.body.permissions : [];
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query('DELETE FROM role_permissions WHERE role_id = ?', [req.params.id]);
    if (permissionKeys.length) {
      const [permissionRows] = await connection.query(
        `SELECT id FROM permissions WHERE permission_key IN (?)`,
        [permissionKeys]
      );
      for (const row of permissionRows) {
        await connection.query('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)', [req.params.id, row.id]);
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.json({ success: true, message: 'Permission role diperbarui.' });
}));

app.get('/api/settings', authenticate, permission('settings.view'), asyncHandler(async (_req, res) => {
  const [rows] = await pool.query('SELECT setting_key, setting_value, setting_group, updated_at FROM system_settings');
  res.json({ success: true, data: rows });
}));

app.put('/api/settings', authenticate, permission('settings.update'), asyncHandler(async (req, res) => {
  const settings = typeof req.body.settings === 'object' ? req.body.settings : req.body;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const [key, value] of Object.entries(settings)) {
      if (!/^[a-zA-Z0-9_.-]+$/.test(key)) continue;
      await connection.query(
        `INSERT INTO system_settings (setting_key, setting_value, setting_group, updated_by)
         VALUES (?, ?, 'system', ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)`,
        [key, String(value ?? ''), req.user.id]
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  await logActivity(req, 'UPDATE', 'system_settings', null, 'Memperbarui pengaturan sistem');
  res.json({ success: true, message: 'Pengaturan berhasil disimpan.' });
}));

app.get('/api/mothers', authenticate, permission('mothers.view'), asyncHandler(async (req, res) => {
  const search = (req.query.search || '').toString().trim();
  const limit = Math.min(Number(req.query.limit || 50), 100);
  const offset = Math.max(Number(req.query.offset || 0), 0);
  const where = search ? 'WHERE m.full_name LIKE ? OR m.medical_record_number LIKE ? OR m.nik LIKE ?' : '';
  const params = search ? [`%${search}%`, `%${search}%`, `%${search}%`, limit, offset] : [limit, offset];
  const [rows] = await pool.query(
    `SELECT m.*, COUNT(v.id) AS visit_count
     FROM mothers m LEFT JOIN visits v ON v.mother_id = m.id
     ${where}
     GROUP BY m.id
     ORDER BY m.updated_at DESC
     LIMIT ? OFFSET ?`,
    params
  );
  res.json({ success: true, data: rows });
}));

app.post('/api/mothers', authenticate, permission('mothers.create'), asyncHandler(async (req, res) => {
  const { nik, full_name, birth_place, birth_date, blood_type, phone, address, gravida, para, abortion_count, husband_name, notes } = req.body;
  if (!full_name?.trim()) return res.status(400).json({ success: false, message: 'Nama ibu wajib diisi' });
  if (nik && (!/^\d{16}$/.test(nik))) return res.status(400).json({ success: false, message: 'NIK harus 16 digit angka' });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [sequence] = await connection.query('SELECT COUNT(*) AS count FROM mothers');
    const medical_record_number = `RM-${String(Number(sequence[0].count) + 124).padStart(5, '0')}`;
    const [result] = await connection.query(
      `INSERT INTO mothers
        (medical_record_number, nik, full_name, birth_place, birth_date, blood_type, phone, address, gravida, para, abortion_count, husband_name, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [medical_record_number, nik || null, full_name.trim(), birth_place || null, birth_date || null, blood_type || null,
       phone || null, address || null, Number(gravida || 0), Number(para || 0), Number(abortion_count || 0),
       husband_name || null, notes || null, req.user.id]
    );
    await connection.commit();
    const recordId = result.insertId;
    await logActivity(req, 'CREATE', 'mothers', recordId, `Mendaftarkan pasien ibu ${full_name.trim()} (${medical_record_number})`);
    res.status(201).json({ success: true, data: { id: recordId, medical_record_number } });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.get('/api/dashboard', authenticate, asyncHandler(async (_req, res) => {
  const [[mother]] = await pool.query('SELECT COUNT(*) AS count FROM mothers');
  const [[baby]] = await pool.query('SELECT COUNT(*) AS count FROM babies');
  const [[visit]] = await pool.query('SELECT COUNT(*) AS count FROM visits');
  const [[completed]] = await pool.query("SELECT COUNT(*) AS count FROM visits WHERE status = 'completed'");
  const [[monitoring]] = await pool.query("SELECT COUNT(*) AS count FROM visits WHERE status = 'in_progress'");
  const [[soap]] = await pool.query('SELECT COUNT(*) AS count FROM soap_records');
  const [todayVisits] = await pool.query(
    `SELECT v.id, v.visit_number, v.visit_type, v.status, v.visit_date,
            m.full_name, m.medical_record_number
     FROM visits v JOIN mothers m ON m.id = v.mother_id
     WHERE DATE(v.visit_date) = CURDATE()
     ORDER BY v.visit_date DESC LIMIT 10`
  );
  res.json({
    success: true,
    data: {
      mothers: mother.count,
      babies: baby.count,
      visits: visit.count,
      completed,
      monitoring: monitoring.count,
      soap: soap.count,
      todayVisits
    }
  });
}));

app.post('/api/visits', authenticate, permission('visits.create'), asyncHandler(async (req, res) => {
  const { mother_id, visit_type, gestational_age_weeks, weight, systolic_pressure, diastolic_pressure, temperature, pulse, complaints, clinical_notes } = req.body;
  if (!mother_id || !visit_type) return res.status(400).json({ success: false, message: 'Pasien dan jenis kunjungan wajib diisi' });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(
      `INSERT INTO visits
        (visit_number, mother_id, user_id, visit_date, visit_type, gestational_age_weeks, weight,
         systolic_pressure, diastolic_pressure, temperature, pulse, complaints, clinical_notes, status)
       VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed')`,
      [`V-${Date.now()}`, mother_id, req.user.id, visit_type, gestational_age_weeks || null, weight || null,
       systolic_pressure || null, diastolic_pressure || null, temperature || null, pulse || null,
       complaints || null, clinical_notes || null]
    );
    await connection.commit();
    await logActivity(req, 'CREATE', 'visits', result.insertId, `Mencatat kunjungan pasien ibu ID ${mother_id}`);
    res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.post('/api/soap', authenticate, permission('soap.create'), asyncHandler(async (req, res) => {
  const { visit_id, subjective, objective, assessment, planning } = req.body;
  if (!visit_id) return res.status(400).json({ success: false, message: 'Kunjungan wajib dipilih' });
  if (!subjective && !objective && !assessment && !planning) return res.status(400).json({ success: false, message: 'Isi minimal satu bagian SOAP' });
  const [result] = await pool.query(
    `INSERT INTO soap_records (visit_id, user_id, subjective, objective, assessment, planning, record_status)
     VALUES (?, ?, ?, ?, ?, ?, 'draft')`,
    [visit_id, req.user.id, subjective || null, objective || null, assessment || null, planning || null]
  );
  await logActivity(req, 'CREATE', 'soap_records', result.insertId, `Menambah dokumentasi SOAP pada kunjungan ID ${visit_id}`);
  res.status(201).json({ success: true, data: { id: result.insertId } });
}));

app.get('/api/mothers/:id/soap', authenticate, permission('soap.view'), asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.*, v.visit_number, v.visit_type, v.visit_date, u.full_name AS staff_name
     FROM soap_records s
     JOIN visits v ON v.id = s.visit_id
     JOIN users u ON u.id = s.user_id
     WHERE v.mother_id = ?
     ORDER BY s.created_at DESC`,
    [req.params.id]
  );
  res.json({ success: true, data: rows });
}));

app.post('/api/babies', authenticate, permission('babies.update'), asyncHandler(async (req, res) => {
  const { mother_id, temporary_name, full_name, gender, birth_date, birth_weight, birth_length, head_circumference, imd_status, hepatitis_b_status, notes } = req.body;
  if (!mother_id) return res.status(400).json({ success: false, message: 'Ibu wajib dipilih' });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [sequence] = await connection.query('SELECT COUNT(*) AS count FROM babies');
    const medical_record_number = `RM-B-${String(Number(sequence[0].count) + 1).padStart(5, '0')}`;
    const [result] = await connection.query(
      `INSERT INTO babies
        (mother_id, medical_record_number, temporary_name, full_name, gender, birth_date, birth_weight,
         birth_length, head_circumference, imd_status, hepatitis_b_status, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [mother_id, medical_record_number, temporary_name || null, full_name || null, gender || 'unknown',
       birth_date || null, birth_weight || null, birth_length || null, head_circumference || null,
       imd_status || 'unknown', hepatitis_b_status || 'unknown', notes || null, req.user.id]
    );
    await connection.commit();
    await logActivity(req, 'CREATE', 'babies', result.insertId, `Mendaftarkan bayi baru lahir untuk ibu ID ${mother_id}`);
    res.status(201).json({ success: true, data: { id: result.insertId, medical_record_number } });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.get('/api/activity-logs', authenticate, permission('audit_logs.view'), asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.*, u.full_name AS staff_name
     FROM activity_logs a LEFT JOIN users u ON u.id = a.user_id
     ORDER BY a.created_at DESC LIMIT 100`
  );
  res.json({ success: true, data: rows });
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.message === 'Origin tidak diizinkan') return res.status(403).json({ success: false, message: err.message });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Data sudah digunakan atau duplikat' });
  res.status(500).json({ success: false, message: 'Terjadi kesalahan internal server' });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, '0.0.0.0', () => console.log(`BidanCare API running on http://127.0.0.1:${port}`));
