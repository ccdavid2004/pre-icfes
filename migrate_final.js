const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'backend/.env') });
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function migrate() {
  try {
    console.log('⏳ Intentando crear columna adaptive_profile...');
    console.log('🔗 Conectando a Supabase...');
    await pool.query('ALTER TABLE user_goals ADD COLUMN IF NOT EXISTS adaptive_profile JSONB;');
    console.log('✅ Columna adaptive_profile creada o ya existente.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error en migración:', err);
    process.exit(1);
  }
}

migrate();
