const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function adaptiveReset() {
  const email = 'invitado@icfes.com';
  
  try {
    const userRes = await pool.query('SELECT user_id FROM public.users WHERE email = $1', [email]);
    if (userRes.rows.length === 0) return console.error('Usuario no encontrado.');
    const userId = userRes.rows[0].user_id;

    console.log('[Adaptive Reset] Limpiando tareas para regeneración adaptativa...');
    
    // 1. Resetear el día y borrar tareas para que getDailyPlan las re-genere con la nueva lógica de 10
    await pool.query("UPDATE public.study_plans SET current_day = 1 WHERE user_id = $1", [userId]);
    await pool.query('DELETE FROM public.user_daily_progress WHERE user_id = $1', [userId]);

    const planRes = await pool.query("SELECT plan_id FROM public.study_plans WHERE user_id = $1 AND status = 'active'", [userId]);
    if (planRes.rows.length > 0) {
      const planId = planRes.rows[0].plan_id;
      await pool.query("DELETE FROM public.daily_tasks WHERE plan_id = $1", [planId]);
    }

    console.log('\n✅ ¡SISTEMA ADAPTATIVO ACTIVADO!');
    console.log('Entra a "Mi Ruta" y verás tus 10 misiones personalizadas según tus puntajes.');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await pool.end();
  }
}
adaptiveReset();
