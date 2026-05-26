const db = require('../config/db');
// Sprint 5.5 - Gamificación Activa


/**
 * Genera misiones adaptativas para un día específico
 */
const createDailyTasks = async (planId, dayNumber, userId) => {
  // 1. Calcular dificultad progresiva
  let mode = 'easy';
  let extraQty = 0;

  if (dayNumber > 40) {
    mode = 'hard';
    extraQty = 10;
  } else if (dayNumber > 15) {
    mode = 'medium';
    extraQty = 5;
  }

  // 2. Obtener estadísticas del usuario
  const statsRes = await db.query(`
    SELECT s.subject_name as subject_name, 
           COALESCE(AVG(qa.score), 0) as avg_score
    FROM public.subjects s
    LEFT JOIN public.questions q ON s.subject_id = q.subject_id
    LEFT JOIN public.quiz_attempts qa ON qa.user_id = $1
    GROUP BY s.name
    ORDER BY avg_score ASC
  `, [userId]);

  const subjectsSorted = statsRes.rows;
  const weakest = subjectsSorted[0]?.subject_name || 'Matemáticas';
  const secondWeakest = subjectsSorted[1]?.subject_name || 'Lectura Crítica';

  // 3. Definir 10 Misiones con escalabilidad
  const tasks = [
    { title: `🔥 Supervivencia: ${weakest}`, desc: `[MODO: ${mode.toUpperCase()}] Bloque máximo adaptativo.`, qty: 40 + extraQty, subj: weakest },
    { title: `🛡️ Refuerzo: ${weakest}`, desc: `[MODO: ${mode.toUpperCase()}] Consolidación de conceptos.`, qty: 30 + extraQty, subj: weakest },
    { title: `⚔️ Desafío: ${secondWeakest}`, desc: `[MODO: ${mode.toUpperCase()}] Entrenamiento intensivo debilidad 2.`, qty: 30 + extraQty, subj: secondWeakest },
    { title: `📖 Práctica: ${secondWeakest}`, desc: `[MODO: ${mode.toUpperCase()}] Rapidez en análisis.`, qty: 20 + extraQty, subj: secondWeakest },
    { title: '🇬🇧 English Mastery', desc: `[MODO: ${mode.toUpperCase()}] Textos complejos en inglés.`, qty: 25 + extraQty, subj: 'Inglés' },
    { title: '📐 Poder Matemático', desc: `[MODO: ${mode.toUpperCase()}] Lógica y resolución.`, qty: 25 + extraQty, subj: 'Matemáticas' },
    { title: '🧪 Pensamiento Científico', desc: `[MODO: ${mode.toUpperCase()}] Análisis de gráficas.`, qty: 20 + extraQty, subj: 'Ciencias Naturales' },
    { title: '⚖️ Ciudadanía Activa', desc: `[MODO: ${mode.toUpperCase()}] Competencias sociales.`, qty: 20 + extraQty, subj: 'Sociales y Ciudadanas' },
    { title: '⚡ Simulacro Rápido Mixto', desc: `[MODO: ${mode.toUpperCase()}] 20 preguntas / 10 minutos. ¡Vuela!`, qty: 20, subj: 'Matemáticas' }, // Fijo 20 preguntas
    { title: '🧠 Misión de Conceptos', desc: 'Repaso teórico final del día.', qty: 1, type: 'review', subj: weakest }
  ];

  const subjRes = await db.query('SELECT subject_id, subject_name FROM public.subjects');
  const subjMap = {};
  subjRes.rows.forEach(s => subjMap[s.subject_name] = s.subject_id);

  for (const t of tasks) {
    await db.query(
      `INSERT INTO public.daily_tasks (plan_id, day_number, title, description, type, subject_id, quantity)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [planId, dayNumber, t.title, t.desc, t.type || 'quiz', subjMap[t.subj] || subjMap['Matemáticas'], t.qty]
    );
  }
};

const generateInitialPlan = async (userId, adaptiveProfile) => {
  try {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 60);

    const planRes = await db.query(
      `INSERT INTO public.study_plans (user_id, target_score, end_date) 
       VALUES ($1, $2, $3) RETURNING plan_id`,
      [userId, 400, endDate]
    );
    const planId = planRes.rows[0].plan_id;

    // Crear las 10 tareas del Día 1
    await createDailyTasks(planId, 1, userId);

    return { planId, day: 1 };
  } catch (error) {
    console.error('[PlanService] Error generating plan:', error);
    throw error;
  }
};

const getDailyPlan = async (userId) => {
  const planRes = await db.query(
    'SELECT * FROM public.study_plans WHERE user_id = $1 AND status = \'active\' ORDER BY created_at DESC LIMIT 1',
    [userId]
  );
  
if (planRes.rows.length === 0) {
  return {
    plan: {
      current_day: 0
    },
    tasks: [],
    user: {
      xp: 0,
      level: 1,
      achievements: [],
      inventory: []
    },
    progress: {
      completed: 0,
      total: 0,
      required: 6,
      can_advance: false,
      streak_count: 0
    },
    empty: true
  };
}
  if (parseInt(tasksCheck.rows[0].count) === 0) {
    await createDailyTasks(plan.plan_id, plan.current_day, userId);
  }

  const tasksRes = await db.query(
    'SELECT * FROM public.daily_tasks WHERE plan_id = $1 AND day_number = $2 ORDER BY created_at ASC',
    [plan.plan_id, plan.current_day]
  );

  const completedCount = tasksRes.rows.filter(t => t.is_completed).length;

  // STREAK REAL: Consultar progreso de hoy o ayer
  const todayProgressRes = await db.query(
    'SELECT streak_count FROM public.user_daily_progress WHERE user_id = $1 AND date = CURRENT_DATE',
    [userId]
  );
  let streakCount = 0;
  if (todayProgressRes.rows.length > 0) {
    streakCount = todayProgressRes.rows[0].streak_count;
  } else {
    const yesterdayRes = await db.query(
      "SELECT streak_count FROM public.user_daily_progress WHERE user_id = $1 AND date = CURRENT_DATE - INTERVAL '1 day'",
      [userId]
    );
    if (yesterdayRes.rows.length > 0) {
      streakCount = yesterdayRes.rows[0].streak_count;
    }
  }

  // Obtener Logros/Medallas (Sprint 5.5)
  const achievementsRes = await db.query(
    'SELECT * FROM public.user_achievements WHERE user_id = $1 ORDER BY earned_at DESC',
    [userId]
  );

  // Obtener Recompensas/Inventario (Sprint 5.5)
  const rewardsRes = await db.query(
    `SELECT r.*, ur.is_equipped 
     FROM public.rewards r
     JOIN public.user_rewards ur ON r.reward_id = ur.reward_id
     WHERE ur.user_id = $1`,
    [userId]
  );

  return {
    plan,
    tasks: tasksRes.rows,
    user: {
      xp: userProgress.xp,
      level: userProgress.level,
      achievements: achievementsRes.rows,
      inventory: rewardsRes.rows || []
    },
    progress: {
      completed: completedCount,
      total: tasksRes.rows.length,
      required: requiredCount,
      can_advance: completedCount >= requiredCount,
      streak_count: streakCount
    }
  };
};

const completeTask = async (userId, taskId, score = 100, maxScore = 100) => {
  const taskRes = await db.query(
    'SELECT plan_id, day_number, subject_id, title FROM public.daily_tasks WHERE task_id = $1', 
    [taskId]
  );
  if (taskRes.rows.length === 0) throw new Error("Tarea no encontrada");
  const task = taskRes.rows[0];

  const planRes = await db.query('SELECT user_id FROM public.study_plans WHERE plan_id = $1', [task.plan_id]);
  const planUserId = planRes.rows[0].user_id;

  // Calcular meta dinámica
  let requiredCount = 6;
  if (task.day_number > 40) requiredCount = 8;
  else if (task.day_number > 15) requiredCount = 7;

  const requiredScore = maxScore * 0.5;
  const passed = score >= requiredScore;

  if (!passed) {
    await db.query(
      `INSERT INTO public.daily_tasks (plan_id, day_number, title, description, type, subject_id, quantity)
       VALUES ($1, $2, $3, $4, 'quiz', $5, 15)`,
      [task.plan_id, task.day_number, `Refuerzo: ${task.title}`, 'Repaso obligatorio por no superar el 50%.', task.subject_id]
    );
    return { success: true, passed: false, dayCompleted: false, message: 'No superaste el 50%. Se ha añadido un refuerzo.' };
  }

  // 1. Marcar como completada
  await db.query('UPDATE public.daily_tasks SET is_completed = true, completed_at = NOW() WHERE task_id = $1', [taskId]);

  // 2. Premiar con XP (Sprint 5.5)
  const XP_PER_TASK = 50;
  const XP_PER_DAY = 500;
  await db.query('UPDATE public.users SET xp = xp + $1 WHERE user_id = $2', [XP_PER_TASK, planUserId]);

  // 3. Revisar progreso del día
  const stats = await db.query(
    'SELECT COUNT(*) as count FROM public.daily_tasks WHERE plan_id = $1 AND day_number = $2 AND is_completed = true',
    [task.plan_id, task.day_number]
  );

  const completed = parseInt(stats.rows[0].count);
  let dayCompleted = false;

  const yesterdayRes = await db.query(
    "SELECT streak_count FROM public.user_daily_progress WHERE user_id = $1 AND date = CURRENT_DATE - INTERVAL '1 day'",
    [planUserId]
  );
  const yesterdayStreak = yesterdayRes.rows.length > 0 ? yesterdayRes.rows[0].streak_count : 0;

  if (completed >= requiredCount) {
    // Premiar con XP de día completo
    await db.query('UPDATE public.users SET xp = xp + $1 WHERE user_id = $2', [XP_PER_DAY, planUserId]);
    
    // Avanzar día
    await db.query('UPDATE public.study_plans SET current_day = current_day + 1 WHERE plan_id = $1', [task.plan_id]);
    dayCompleted = true;
  }

  // Actualizar Progreso Diario y STREAK REAL
  const currentStreak = dayCompleted ? yesterdayStreak + 1 : yesterdayStreak;
  await db.query(`
    INSERT INTO public.user_daily_progress (user_id, date, tasks_completed, total_tasks, streak_count)
    VALUES ($1, CURRENT_DATE, $2, $3, $4)
    ON CONFLICT (user_id, date) DO UPDATE 
    SET tasks_completed = EXCLUDED.tasks_completed, streak_count = EXCLUDED.streak_count
  `, [planUserId, completed, requiredCount, currentStreak]);

  // 4. Actualizar Nivel basado en XP
  const levelRes = await db.query('UPDATE public.users SET level = 1 + FLOOR(xp / 1000) WHERE user_id = $1 RETURNING level', [planUserId]);
  const newLevel = levelRes.rows[0].level;

  // 5. Desbloquear Recompensas Automáticamente (Sprint 5.5)
  const newRewards = await db.query(
    'SELECT reward_id FROM public.rewards WHERE required_level <= $1',
    [newLevel]
  );

  for (const r of newRewards.rows) {
    await db.query(
      'INSERT INTO public.user_rewards (user_id, reward_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [planUserId, r.reward_id]
    );
  }

  return { 
    success: true, 
    passed: true, 
    dayCompleted, 
    xpEarned: XP_PER_TASK + (dayCompleted ? XP_PER_DAY : 0),
    newLevel,
    completedCount: completed,
    requiredCount,
    message: dayCompleted ? `¡Día completado! +${XP_PER_DAY} XP extra.` : 'Reto superado. +50 XP.' 
  };
};

const equipReward = async (userId, rewardId, equip = true) => {
  // Si es un aura, desequipar otras auras primero (solo una a la vez)
  const reward = await db.query('SELECT type FROM public.rewards WHERE reward_id = $1', [rewardId]);
  if (reward.rows.length > 0 && reward.rows[0].type === 'aura' && equip) {
    await db.query(
      'UPDATE public.user_rewards SET is_equipped = false WHERE user_id = $1 AND reward_id IN (SELECT reward_id FROM public.rewards WHERE type = \'aura\')',
      [userId]
    );
  }

  await db.query(
    'UPDATE public.user_rewards SET is_equipped = $1 WHERE user_id = $2 AND reward_id = $3',
    [equip, userId, rewardId]
  );
  return { success: true };
};

module.exports = {
  generateInitialPlan,
  getDailyPlan,
  completeTask,
  equipReward
};
