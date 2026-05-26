const db = require('../config/db');

/**
 * Obtiene datos completos del dashboard incluyendo:
 * - Progreso general
 * - Estadísticas por materia
 * - Histórico reciente de intentos
 * - Recomendaciones personalizadas
 */
const getDashboardData = async (userId) => {
  try {
    // 1. Obtener plan activo del usuario
    const planRes = await db.query(
      'SELECT * FROM public.study_plans WHERE user_id = $1 AND status = \'active\' ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    const plan = planRes.rows[0] || null;

    // 2. Obtener progreso diario del usuario (xp y level pueden no existir)
    const userProgressRes = await db.query(`
      SELECT 
        COALESCE(xp, 0) as xp,
        COALESCE(level, 1) as level
      FROM public.users 
      WHERE user_id = $1
    `, [userId]);
    const userProgress = userProgressRes.rows[0] || { xp: 0, level: 1 };

    // 3. Obtener estadísticas por materia
const subjectStatsRes = await db.query(`
  SELECT 
    s.subject_id,
    s.subject_name,
    s.color_hex,
    COALESCE(sss.total_attempts, 0) as total_attempts,
    COALESCE(sss.total_questions, 0) as total_questions,
    COALESCE(sss.correct_answers, 0) as correct_answers,
    COALESCE(sss.average_score, 0) as average_score,
    COALESCE(sss.best_score, 0) as best_score,
    COALESCE(sss.last_attempt_at, NULL) as last_attempt_at,
    ROUND(
      (
        CASE 
          WHEN COALESCE(sss.total_questions, 0) > 0 
          THEN (
            COALESCE(sss.correct_answers, 0)::FLOAT 
            / COALESCE(sss.total_questions, 0)
          ) * 100
          ELSE 0
        END
      )::numeric,
      2
    ) as accuracy_percent
  FROM public.subjects s
  LEFT JOIN public.student_subject_stats sss 
    ON s.subject_id = sss.subject_id 
    AND sss.user_id = $1
  ORDER BY sss.average_score DESC NULLS LAST
`, [userId]);

const subjectStats = subjectStatsRes.rows;

    // 4. Obtener histórico de intentos recientes (últimos 5)
    const recentAttemptsRes = await db.query(`
      SELECT 
        qa.attempt_id,
        qa.quiz_id,
        qz.title as quiz_title,
        s.subject_name,
        s.color_hex,
        qa.score,
        qa.correct_count,
        qa.incorrect_count,
        qa.started_at,
        qa.finished_at,
        d.level_name as difficulty
      FROM public.quiz_attempts qa
      JOIN public.quizzes qz ON qa.quiz_id = qz.quiz_id
      JOIN public.subjects s ON qz.subject_id = s.subject_id
      JOIN public.difficulty_levels d ON qz.difficulty_id = d.difficulty_id
      WHERE qa.user_id = $1 AND qa.status = 'completed'
      ORDER BY qa.finished_at DESC
      LIMIT 5
    `, [userId]);

    const recentAttempts = recentAttemptsRes.rows;

    // 5. Calcular streak actual
    const streakRes = await db.query(
      'SELECT streak_count FROM public.user_daily_progress WHERE user_id = $1 AND date = CURRENT_DATE',
      [userId]
    );
    const streakCount = streakRes.rows.length > 0 ? streakRes.rows[0].streak_count : 0;

    // 6. Generar recomendaciones personalizadas
    const recommendations = generateRecommendations(subjectStats, plan, userProgress);

    return {
      user: {
        xp: userProgress.xp,
        level: userProgress.level,
        streak_count: streakCount
      },
      plan: plan ? {
        plan_id: plan.plan_id,
        current_day: plan.current_day,
        target_score: plan.target_score,
        end_date: plan.end_date,
        progress_percent: Math.round((plan.current_day / 60) * 100)
      } : null,
      subjectStats,
      recentAttempts,
      recommendations
    };
  } catch (error) {
    console.error('[DashboardService] Error en getDashboardData:', error);
    throw error;
  }
};

/**
 * Genera recomendaciones basadas en el desempeño del usuario
 */
const generateRecommendations = (subjectStats, plan, userProgress) => {
  const recommendations = [];

  if (!subjectStats || subjectStats.length === 0) {
    return [{
      id: 'start',
      type: 'info',
      title: '¡Bienvenido!',
      message: 'Completa tu diagnóstico para recibir recomendaciones personalizadas.',
      action: 'Ir a diagnóstico',
      icon: '🎯'
    }];
  }

  // Ordenar por precisión
  const sorted = [...subjectStats].sort((a, b) => (b.accuracy_percent || 0) - (a.accuracy_percent || 0));

  // 1. Si hay materia muy débil
  const weakest = sorted[sorted.length - 1];
  if (weakest && (weakest.accuracy_percent || 0) < 50) {
    recommendations.push({
      id: 'weak_subject',
      type: 'warning',
      title: `⚠️ Refuerza: ${weakest.subject_name}`,
      message: `Solo tienes ${weakest.accuracy_percent || 0}% de precisión. Haz más ejercicios.`,
      action: 'Practicar ahora',
      icon: '📚'
    });
  }

  // 2. Si hay materia fuerte
  const strongest = sorted[0];
  if (strongest && (strongest.accuracy_percent || 0) >= 80) {
    recommendations.push({
      id: 'strong_subject',
      type: 'success',
      title: `🌟 ¡Excelente en ${strongest.subject_name}!`,
      message: `Vas muy bien. Mantén el ritmo con desafíos más difíciles.`,
      action: 'Desafío Pro',
      icon: '⭐'
    });
  }

  // 3. Si el usuario está en un buen streak
  if (plan && plan.current_day > 1) {
    recommendations.push({
      id: 'consistency',
      type: 'info',
      title: `🔥 Llevas ${Math.round((plan.current_day / 60) * 100)}% del plan`,
      message: `Día ${plan.current_day} de 60. ¡Sigue así!`,
      action: 'Ver plan',
      icon: '📈'
    });
  }

  // 4. Si hay intentos recientes
  if (plan && plan.current_day <= 5) {
    recommendations.push({
      id: 'start_plan',
      type: 'info',
      title: '🚀 Inicia tu plan de 60 días',
      message: 'Sigue las misiones diarias para prepararte mejor.',
      action: 'Comenzar',
      icon: '✨'
    });
  }

  return recommendations;
};

module.exports = {
  getDashboardData
};
