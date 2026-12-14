import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from './config/database.js';

async function seed() {
  const password = await bcrypt.hash(process.env.SEED_PASSWORD || 'bidan123', 12);
  const superPassword = await bcrypt.hash(process.env.SUPERADMIN_PASSWORD || 'superadmin123', 12);
  const [roles] = await pool.query('SELECT id, role_name FROM roles');
  const roleMap = Object.fromEntries(roles.map(role => [role.role_name, role.id]));
  await pool.query(
    `INSERT IGNORE INTO users
      (role_id, full_name, username, email, password_hash, phone, is_active)
     VALUES (?, 'Rina Amelia, S.Keb.', 'rina', 'rina@example.local', ?, '081200000001', TRUE)`,
    [roleMap.midwife, password]
  );
  await pool.query(
    `INSERT IGNORE INTO users
      (role_id, full_name, username, email, password_hash, phone, is_active, account_status)
     VALUES (?, 'Super Administrator', 'superadmin', 'superadmin@example.local', ?, '081200000000', TRUE, 'active')`,
    [roleMap.super_admin, superPassword]
  );

  const [permissions] = await pool.query('SELECT id, permission_key FROM permissions');
  const permissionByKey = Object.fromEntries(permissions.map(permission => [permission.permission_key, permission.id]));
  const rolePermissions = {
    super_admin: Object.keys(permissionByKey),
    admin: ['users.view','users.create','users.update','mothers.view','mothers.create','mothers.update','babies.view','visits.view','visits.create','soap.view','soap.create','soap.verify','reports.view','audit_logs.view','settings.view'],
    midwife: ['mothers.view','mothers.create','mothers.update','babies.view','babies.update','visits.view','visits.create','soap.view','soap.create','soap.verify','reports.view'],
    bidan: ['mothers.view','mothers.create','mothers.update','babies.view','babies.update','visits.view','visits.create','soap.view','soap.create','soap.verify','reports.view'],
    nurse: ['mothers.view','babies.view','visits.view','visits.create','soap.view','soap.create','reports.view'],
    perawat: ['mothers.view','babies.view','visits.view','visits.create','soap.view','soap.create','reports.view'],
    staff: ['users.view','mothers.view','mothers.create','mothers.update','babies.view','visits.view','reports.view']
  };
  for (const [roleName, keys] of Object.entries(rolePermissions)) {
    const roleId = roleMap[roleName];
    if (!roleId) continue;
    for (const key of keys) {
      const permissionId = permissionByKey[key];
      if (permissionId) await pool.query('INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)', [roleId, permissionId]);
    }
  }
  console.log('Seed account: rina / ' + (process.env.SEED_PASSWORD || 'bidan123'));
  console.log('Seed account: superadmin / ' + (process.env.SUPERADMIN_PASSWORD || 'superadmin123'));
  await pool.end();
}

seed().catch(error => {
  console.error(error);
  process.exit(1);
});
