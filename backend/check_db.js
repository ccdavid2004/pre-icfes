const path = require('path');
require('dotenv').config({path: path.join(__dirname, '../backend/.env')});
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function checkDB() {
  try {
    const tables = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    console.log('Tablas:', tables.rows.map(r => r.table_name).join(', '));
    
    const users = await pool.query("SELECT * FROM users WHERE email = 'invitado@icfes.com'");
    console.log('Invitado:', users.rows.length > 0 ? 'Sí' : 'No');
  } catch (e) {
    console.log('Error DB:', e.message);
  } finally {
    process.exit(0);
  }
}
checkDB();
