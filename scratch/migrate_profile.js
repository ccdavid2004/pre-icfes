const { Pool } = require('pg');
require('dotenv').config({ path: './backend/.env' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false
});

async function migrate() {
  try {
    await pool.query('ALTER TABLE user_goals ADD COLUMN IF NOT EXISTS adaptive_profile JSONB;');
    console.log('✅ Column adaptive_profile added successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
}

migrate();
