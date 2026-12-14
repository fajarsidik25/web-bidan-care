import 'dotenv/config';
import fs from 'node:fs/promises';
import { pool } from './config/database.js';

async function migrate() {
  const sql = await fs.readFile(new URL('../../database/rbac_migration.sql', import.meta.url), 'utf8');
  const connection = await pool.getConnection();
  try {
    const [columns] = await connection.query('SHOW COLUMNS FROM users');
    const existing = new Set(columns.map(column => column.Field));
    const definitions = {
      account_status: "ENUM('pending_verification','verified','rejected','active','inactive','suspended') NOT NULL DEFAULT 'active'",
      nik: 'CHAR(16) NULL',
      address: 'TEXT NULL',
      birth_place: 'VARCHAR(100) NULL',
      birth_date: 'DATE NULL',
      professional_id: 'VARCHAR(100) NULL',
      sip_number: 'VARCHAR(100) NULL',
      facility_name: 'VARCHAR(150) NULL',
      password_changed_at: 'DATETIME NULL'
    };
    for (const [name, definition] of Object.entries(definitions)) {
      if (!existing.has(name)) await connection.query(`ALTER TABLE users ADD COLUMN ${name} ${definition}`);
    }
    const [indexes] = await connection.query('SHOW INDEX FROM users');
    const indexNames = new Set(indexes.map(index => index.Key_name));
    if (!indexNames.has('idx_users_nik')) await connection.query('ALTER TABLE users ADD UNIQUE INDEX idx_users_nik (nik)');
    if (!indexNames.has('idx_users_professional_id')) await connection.query('ALTER TABLE users ADD UNIQUE INDEX idx_users_professional_id (professional_id)');
    await connection.query(sql);
    console.log('RBAC migration completed');
  } finally {
    connection.release();
    await pool.end();
  }
}

migrate().catch(error => {
  console.error(error);
  process.exit(1);
});
