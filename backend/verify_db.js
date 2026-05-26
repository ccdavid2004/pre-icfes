const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function check() {
  try {
    console.log('⏳ Forzando creación de columna...');
    await pool.query('ALTER TABLE user_goals ADD COLUMN IF NOT EXISTS adaptive_profile JSONB;');
    
    const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'user_goals'");
    console.log('✅ Columnas encontradas:', res.rows.map(r => r.column_name).join(', '));
    
    if (res.rows.map(r => r.column_name).includes('adaptive_profile')) {
      console.log('🚀 ¡LA COLUMNA YA ESTÁ AHÍ!');
    } else {
      console.log('❌ LA COLUMNA NO SE CREÓ.');
    }
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

check();
