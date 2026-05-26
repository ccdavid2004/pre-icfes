require('dotenv').config();
const { Client } = require('pg');

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  console.log('Connected to DB...');

  await client.query('ALTER TABLE user_goals ADD COLUMN IF NOT EXISTS baseline_score INT DEFAULT 0');
  await client.query('ALTER TABLE user_goals ADD COLUMN IF NOT EXISTS diagnostic_completed BOOLEAN DEFAULT FALSE');
  await client.query('ALTER TABLE user_goals ADD COLUMN IF NOT EXISTS diagnosed_subjects TEXT[] DEFAULT ARRAY[]::TEXT[]');

  console.log('✅ Sprint 5.2 DB migrations complete!');
  await client.end();
}

run().catch(e => { console.error('❌ Error:', e.message); process.exit(1); });
