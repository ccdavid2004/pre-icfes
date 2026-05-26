const db = require('../config/db');

const getStatus = async (userId) => {
  const res = await db.query(
    'SELECT diagnostic_completed, diagnosed_subjects, baseline_score, adaptive_profile FROM public.user_goals WHERE user_id = $1',
    [userId]
  );
  if (res.rows.length === 0) {
    return { diagnostic_completed: false, diagnosed_subjects: [], baseline_score: 0, adaptive_profile: null };
  }
  return res.rows[0];
};

const generateDiagnosticQuiz = async (userId, subjectName) => {
  // 1. Get subject ID
  const subjectRes = await db.query('SELECT subject_id FROM subjects WHERE subject_name = $1', [subjectName]);
  if (subjectRes.rows.length === 0) throw { status: 404, message: 'Materia no encontrada.' };
  const subjectId = subjectRes.rows[0].subject_id;

  // 2. Get 20 random questions for this subject
  const questionsRes = await db.query(
    'SELECT question_id FROM questions WHERE subject_id = $1 ORDER BY RANDOM() LIMIT 10',
    [subjectId]
  );

  if (questionsRes.rows.length === 0) {
    throw { status: 400, message: 'No hay suficientes preguntas para esta materia.' };
  }

  // 3. Create a custom Quiz
  const title = `Diagnóstico: ${subjectName}`;
  const durationSeconds = 1200; // 20 minutes

  const quizRes = await db.query(
    `INSERT INTO quizzes (title, duration_seconds) VALUES ($1, $2) RETURNING quiz_id`,
    [title, durationSeconds]
  );
  const quizId = quizRes.rows[0].quiz_id;

  // 4. Attach questions to the quiz
  for (let i = 0; i < questionsRes.rows.length; i++) {
    await db.query(
      `INSERT INTO quiz_questions (quiz_id, question_id, order_index) VALUES ($1, $2, $3)`,
      [quizId, questionsRes.rows[i].question_id, i]
    );
  }

  return { quiz_id: quizId };
};

const markSubjectDone = async (userId, subjectName) => {
  // 1. Check current diagnosed subjects
  const statusRes = await db.query('SELECT diagnosed_subjects FROM public.user_goals WHERE user_id = $1', [userId]);
  if (statusRes.rows.length === 0) throw { status: 404, message: 'User goals not found.' };

  let currentSubjects = statusRes.rows[0].diagnosed_subjects || [];

  if (!currentSubjects.includes(subjectName)) {
    currentSubjects.push(subjectName);

    const allSubjectsRes = await db.query('SELECT subject_name FROM subjects');
    const allSubjects = allSubjectsRes.rows.map(r => r.subject_name);

    console.log(`📝 Progreso: ${currentSubjects.length}/${allSubjects.length} materias completadas.`);
    console.log(`📚 Materias actuales: ${currentSubjects.join(', ')}`);

    const isComplete = allSubjects.every(s => currentSubjects.includes(s));

    let baselineScore = 0;
    let adaptiveProfile = null;

    if (isComplete) {
      console.log(`📊 [DEBUG] Iniciando análisis para USER_ID: ${userId}`);

      const diagnosticAttemptsRes = await db.query(
        `SELECT qa.attempt_id, s.subject_name as subject_name, qa.score, 
                EXTRACT(EPOCH FROM (COALESCE(qa.finished_at, NOW()) - qa.started_at)) as duration_sec,
                (SELECT COUNT(*) FROM attempt_answers aa WHERE aa.attempt_id = qa.attempt_id AND aa.is_correct = true) as correct_count,
                (SELECT COUNT(*) FROM quiz_questions qq_count WHERE qq_count.quiz_id = q.quiz_id) as total_questions
         FROM quiz_attempts qa
         JOIN quizzes q ON qa.quiz_id = q.quiz_id
         JOIN quiz_questions qq ON q.quiz_id = qq.quiz_id
         JOIN questions qu ON qq.question_id = qu.question_id
         JOIN subjects s ON qu.subject_id = s.subject_id
         WHERE qa.user_id = $1
         GROUP BY qa.attempt_id, s.name, qa.score, qa.finished_at, qa.started_at, q.quiz_id
         ORDER BY qa.finished_at DESC NULLS LAST
         LIMIT 20`,
        [userId]
      );

      const attempts = diagnosticAttemptsRes.rows;
      console.log(`📈 [DEBUG] Intentos encontrados: ${attempts.length}`);

      if (attempts.length > 0) {
        console.log(`🎯 [DEBUG] Materias detectadas: ${attempts.map(a => a.subject_name).join(', ')}`);
        let totalScore = 0;
        let totalSeconds = 0;
        let totalCorrect = 0;
        let totalQuestions = 0;

        const subjectAnalysis = [];
        const patterns = [];

        // Group by subject to get latest for each
        const latestBySubject = {};
        attempts.forEach(att => {
          if (!latestBySubject[att.subject_name]) {
            latestBySubject[att.subject_name] = att;
          }
        });

        const latestAttempts = Object.values(latestBySubject);

        latestAttempts.forEach(att => {
          const scoreValue = parseFloat(att.score || 0);
          const scaledScore = Math.round((scoreValue / 100) * 500);
          const attQuestions = parseInt(att.total_questions || 1);
          const attDuration = parseFloat(att.duration_sec || 1);
          const attCorrect = parseInt(att.correct_count || 0);

          totalScore += scaledScore;
          totalSeconds += attDuration;
          totalCorrect += attCorrect;
          totalQuestions += attQuestions;

          subjectAnalysis.push({
            subject: att.subject_name,
            score: scaledScore,
            precision: Math.round((attCorrect / attQuestions) * 100),
            time_per_question: Math.round(attDuration / attQuestions)
          });

          if (attDuration / attQuestions < 15 && (attCorrect / attQuestions) < 0.6) {
            patterns.push(`En ${att.subject_name} respondes muy rápido, lo que afecta tu precisión.`);
          }
          if (attDuration / attQuestions > 60) {
            patterns.push(`En ${att.subject_name} tiendes a dedicar demasiado tiempo a cada pregunta.`);
          }
        });

        baselineScore = Math.round(totalScore / (latestAttempts.length || 1));

        adaptiveProfile = {
          baseline_score: baselineScore,
          total_time_minutes: Math.round(totalSeconds / 60),
          global_precision: Math.round((totalCorrect / (totalQuestions || 1)) * 100),
          subject_breakdown: subjectAnalysis,
          detected_patterns: patterns.length > 0 ? patterns.slice(0, 3) : ["¡Buen ritmo inicial! Sigue practicando para detectar patrones."],
          top_subject: subjectAnalysis.sort((a, b) => b.score - a.score)[0]?.subject || "Por determinar",
          weakest_subject: subjectAnalysis.sort((a, b) => a.score - b.score)[0]?.subject || "Por determinar"
        };

        // 🚀 GENERAR PLAN DE 60 DÍAS AUTOMÁTICAMENTE
        try {
          const planService = require('./plan.service');
          await planService.generateInitialPlan(userId, adaptiveProfile);
          console.log(`🚀 Plan de 60 días generado para el usuario ${userId}`);
        } catch (planError) {
          console.error('❌ Error al generar el plan inicial:', planError);
          // No bloqueamos el diagnóstico si falla la generación del plan
        }
      }
    }

    // Update user_goals
    // We use COALESCE/CASE or similar to update adaptive_profile if the column exists
    // For now, we update it directly. If the migration failed, this might fail, 
    // but I'll try to run the migration again with SSL disabled.
    await db.query(
      `UPDATE public.user_goals 
       SET diagnosed_subjects = $1, diagnostic_completed = $2, baseline_score = $3, adaptive_profile = $4
       WHERE user_id = $5`,
      [currentSubjects, isComplete, baselineScore, adaptiveProfile, userId]
    );

    return {
      diagnostic_completed: isComplete,
      diagnosed_subjects: currentSubjects,
      baseline_score: baselineScore,
      adaptive_profile: adaptiveProfile
    };
  }

  return { diagnostic_completed: false, diagnosed_subjects: currentSubjects };
};

module.exports = {
  getStatus,
  generateDiagnosticQuiz,
  markSubjectDone
};
