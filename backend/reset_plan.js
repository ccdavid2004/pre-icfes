const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'icfes_prep',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

async function resetPlan() {
  try {
    // 1. Desmarcar todas las tareas
    await pool.query('UPDATE public.daily_tasks SET is_completed = false, completed_at = NULL');
    
    // 2. Eliminar las tareas de castigo/refuerzo inyectadas en pruebas
    await pool.query(`DELETE FROM public.daily_tasks WHERE title LIKE 'Refuerzo:%' AND description LIKE '%Repaso obligatorio%'`);
    
    // 3. Limpiar progreso diario
    await pool.query('DELETE FROM public.user_daily_progress');

    // 4. Reiniciar plan al día 1
    await pool.query('UPDATE public.study_plans SET current_day = 1');

    console.log('✅ Misiones reseteadas. ¡Todo limpio y listo para probar!');
  } catch (error) {
    console.error('❌ Error reseteando misiones:', error);
  } finally {
    pool.end();
  }
}

resetPlan();
