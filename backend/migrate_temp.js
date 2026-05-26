const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function reset() {
  try {
    console.log('⏳ Reseteando progreso de diagnóstico para pruebas...');
    
    await pool.query(`
      UPDATE public.user_goals 
      SET diagnostic_completed = false, 
          diagnosed_subjects = '{}', 
          adaptive_profile = NULL,
          baseline_score = 0
      WHERE user_id = (SELECT user_id FROM public.users LIMIT 1)
    `);

    console.log('✅ ¡Diagnóstico reseteado con éxito!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error al resetear:', err);
    process.exit(1);
  }
}

reset();
