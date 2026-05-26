const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function resetPlan() {
  const email = 'invitado@icfes.com'; // El usuario que vimos en tus logs
  
  try {
    console.log(`[Reset] Buscando usuario: ${email}...`);
    const userRes = await pool.query('SELECT user_id FROM public.users WHERE email = $1', [email]);
    
    if (userRes.rows.length === 0) {
      console.error('Usuario no encontrado.');
      return;
    }
    
    const userId = userRes.rows[0].user_id;

    // 1. Resetear el día actual del plan a 1
    console.log('[Reset] Regresando el plan al Día 1...');
    await pool.query(
      "UPDATE public.study_plans SET current_day = 1, status = 'active' WHERE user_id = $1",
      [userId]
    );

    // 2. Limpiar progreso diario de hoy
    console.log('[Reset] Limpiando progreso de hoy...');
    await pool.query('DELETE FROM public.user_daily_progress WHERE user_id = $1 AND date = CURRENT_DATE', [userId]);

    // 3. Obtener el plan_id
    const planRes = await pool.query('SELECT plan_id FROM public.study_plans WHERE user_id = $1 AND status = \'active\'', [userId]);
    const planId = planRes.rows[0].plan_id;

    // 4. Resetear tareas del día 1 (quitar completado)
    console.log('[Reset] Reiniciando tareas del Día 1...');
    await pool.query(
      'UPDATE public.daily_tasks SET is_completed = false, completed_at = NULL WHERE plan_id = $1 AND day_number = 1',
      [planId]
    );

    // 5. Borrar tareas extras que no sean del plan original (como los refuerzos)
    console.log('[Reset] Eliminando tareas de refuerzo generadas...');
    await pool.query(
      "DELETE FROM public.daily_tasks WHERE plan_id = $1 AND day_number = 1 AND title LIKE 'Refuerzo%'",
      [planId]
    );

    console.log('\n✅ ¡PLAN RESETEADO EXITOSAMENTE!');
    console.log('Ahora abre tu app y entra a "Mi Ruta". Deberías ver las misiones limpias.');

  } catch (err) {
    console.error('Error reseteando el plan:', err);
  } finally {
    await pool.end();
  }
}

resetPlan();
