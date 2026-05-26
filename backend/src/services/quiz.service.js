const db = require('../config/db');

/**
 * Inicia un nuevo intento de simulacro para un usuario.
 */
const startAttempt = async (userId, quizId) => {
  // 1. Verificar si el quiz existe
  const quizRes = await db.query('SELECT time_limit_min FROM quizzes WHERE quiz_id = $1', [quizId]);
  if (quizRes.rows.length === 0) {
    throw { status: 404, message: 'Simulacro no encontrado.' };
  }

  const { time_limit_min } = quizRes.rows[0];
  const durationSeconds = time_limit_min ? time_limit_min * 60 : 3600;

  // 2. Crear el intento
  const attemptRes = await db.query(
    `INSERT INTO quiz_attempts (user_id, quiz_id, status, time_remaining_sec)
     VALUES ($1, $2, 'in_progress', $3)
     RETURNING attempt_id, started_at, status`,
    [userId, quizId, durationSeconds]
  );

  return attemptRes.rows[0];
};

/**
 * Guarda la respuesta a una pregunta específica.
 */
const saveAnswer = async (attemptId, questionId, selectedOptionId) => {
  // 1. Verificar si la opción es correcta
  const optionRes = await db.query(
    'SELECT is_correct FROM answer_options WHERE option_id = $1 AND question_id = $2',
    [selectedOptionId, questionId]
  );

  if (optionRes.rows.length === 0) {
    throw { status: 400, message: 'La opción seleccionada no pertenece a la pregunta.' };
  }

  const isCorrect = optionRes.rows[0].is_correct;

  // 2. Guardar o actualizar la respuesta
  await db.query(
    `INSERT INTO attempt_answers (attempt_id, question_id, selected_option_id, is_correct)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (attempt_id, question_id) 
     DO UPDATE SET selected_option_id = $3, is_correct = $4, answered_at = NOW()`,
    [attemptId, questionId, selectedOptionId, isCorrect]
  );

  return { success: true, isCorrect };
};

/**
 * Finaliza un intento y calcula el puntaje.
 */
const finishAttempt = async (attemptId) => {
  // 1. Obtener todas las respuestas del intento
  const answersRes = await db.query(
    'SELECT is_correct FROM attempt_answers WHERE attempt_id = $1',
    [attemptId]
  );

  const totalQuestions = answersRes.rows.length;
  const correctAnswers = answersRes.rows.filter(a => a.is_correct).length;
  const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

  // 2. Actualizar el intento
  const resultRes = await db.query(
    `UPDATE quiz_attempts 
     SET status = 'completed', finished_at = NOW(), score = $1
     WHERE attempt_id = $2
     RETURNING attempt_id, score, status, finished_at`,
    [score, attemptId]
  );

  return resultRes.rows[0];
};

/**
 * Obtiene los resultados detallados de un intento.
 */
const getAttemptResults = async (attemptId) => {
  const res = await db.query(
    `SELECT qa.attempt_id, qa.score, qa.status, qa.started_at, qa.finished_at,
            COALESCE(q.title, 'Práctica Personalizada') as quiz_title,
            EXTRACT(EPOCH FROM (qa.finished_at - qa.started_at))::INT as duration_seconds,
            COALESCE(
              (SELECT s.subject_name FROM subjects s 
               JOIN questions qu ON s.subject_id = qu.subject_id 
               JOIN quiz_questions qq ON qu.question_id = qq.question_id 
               WHERE qq.quiz_id = q.quiz_id LIMIT 1),
               (SELECT s.subject_name FROM subjects s 
               JOIN questions qu ON s.subject_id = qu.subject_id
               JOIN attempt_answers aa ON aa.question_id = qu.question_id
               WHERE aa.attempt_id = qa.attempt_id LIMIT 1)
            ) as subject_name,
            (SELECT COUNT(*) FROM attempt_answers WHERE attempt_id = $1 AND is_correct = true) as correct_count,
            (SELECT COUNT(*) FROM attempt_answers WHERE attempt_id = $1 AND is_correct = false) as incorrect_count
     FROM quiz_attempts qa
     LEFT JOIN quizzes q ON qa.quiz_id = q.quiz_id
     WHERE qa.attempt_id = $1`,
    [attemptId]
  );

  if (res.rows.length === 0) throw { status: 404, message: 'Intento no encontrado.' };

  const attempt = res.rows[0];
  return {
    ...attempt,
    duration_seconds: attempt.duration_seconds || 0,
    correct_count: parseInt(attempt.correct_count),
    incorrect_count: parseInt(attempt.incorrect_count)
  };
};

/**
 * Obtiene todos los simulacros publicados.
 */
const getAllQuizzes = async () => {
  const res = await db.query(
    `SELECT quiz_id, title, time_limit_min FROM quizzes ORDER BY created_at DESC`
  );
  return res.rows;
};

/**
 * Obtiene el detalle de un simulacro.
 */
const getQuizById = async (quizId) => {
  const res = await db.query(
    `SELECT * FROM quizzes WHERE quiz_id = $1`,
    [quizId]
  );
  if (res.rows.length === 0) throw { status: 404, message: 'Simulacro no encontrado.' };
  return res.rows[0];
};

/**
 * Obtiene las preguntas y opciones de un simulacro.
 */
const getQuizQuestions = async (quizId) => {
  const res = await db.query(
    `SELECT q.question_id, q.question_text, q.difficulty,
            ao.option_id, ao.text as option_text, ao.option_label
     FROM quiz_questions qq
     JOIN questions q ON qq.question_id = q.question_id
     JOIN answer_options ao ON q.question_id = ao.question_id
     WHERE qq.quiz_id = $1
     ORDER BY qq.id, ao.option_label`,
    [quizId]
  );

  // Agrupar por pregunta
  const questionsMap = new Map();
  res.rows.forEach((row) => {
    if (!questionsMap.has(row.question_id)) {
      questionsMap.set(row.question_id, {
        question_id: row.question_id,
        question_text: row.question_text,
        difficulty: row.difficulty,
        options: [],
      });
    }
    questionsMap.get(row.question_id).options.push({
      option_id: row.option_id,
      option_text: row.option_text,
      option_label: row.option_label,
    });
  });

  return Array.from(questionsMap.values());
};

/**
 * Obtiene todos los intentos de un usuario.
 */
const getUserAttempts = async (userId) => {
  const res = await db.query(
    `SELECT qa.attempt_id, qa.score, qa.status, qa.started_at, qa.finished_at,
            COALESCE(q.title, 'Práctica Personalizada') as quiz_title
     FROM quiz_attempts qa
     LEFT JOIN quizzes q ON qa.quiz_id = q.quiz_id
     WHERE qa.user_id = $1
     ORDER BY qa.started_at DESC`,
    [userId]
  );
  return res.rows;
};

/**
 * Obtiene el desglose detallado de respuestas de un intento.
 */
const getAttemptAnswersDetailed = async (attemptId) => {
  const res = await db.query(
    `SELECT q.question_id, q.question_text, q.difficulty, q.explanation,
            aa.selected_option_id, aa.is_correct,
            ao.option_label as selected_label, ao.text as selected_text,
            (SELECT option_label FROM answer_options WHERE question_id = q.question_id AND is_correct = true LIMIT 1) as correct_label
     FROM attempt_answers aa
     JOIN questions q ON aa.question_id = q.question_id
     JOIN answer_options ao ON aa.selected_option_id = ao.option_id
     WHERE aa.attempt_id = $1
     ORDER BY q.question_id`,
    [attemptId]
  );
  return res.rows;
};

/**
 * Obtiene estadísticas de desempeño agrupadas por materia para un usuario.
 */
const getUserSubjectStats = async (userId) => {
  const res = await db.query(
    `SELECT s.subject_id, s.subject_name as subject_name, s.color_hex,
            COALESCE((COUNT(CASE WHEN aa.is_correct = true THEN 1 END)::FLOAT / NULLIF(COUNT(aa.answer_id), 0)) * 100, 0) as average_score,
            COUNT(DISTINCT aa.attempt_id) as total_attempts,
            (SELECT qa2.score FROM quiz_attempts qa2 
             JOIN attempt_answers aa2 ON qa2.attempt_id = aa2.attempt_id
             JOIN questions q2 ON aa2.question_id = q2.question_id
             WHERE qa2.user_id = $1 AND q2.subject_id = s.subject_id 
             ORDER BY qa2.started_at DESC LIMIT 1) as last_score
     FROM subjects s
     LEFT JOIN questions q ON s.subject_id = q.subject_id
     LEFT JOIN attempt_answers aa ON q.question_id = aa.question_id
     LEFT JOIN quiz_attempts qa ON aa.attempt_id = qa.attempt_id AND qa.user_id = $1
     GROUP BY s.subject_id, s.subject_name, s.color_hex
     ORDER BY s.subject_name`,
    [userId]
  );
  return res.rows;
};

/**
 * Genera un simulacro virtual (sin registro en tabla quizzes)
 * seleccionando preguntas aleatorias de una materia.
 */
const generateCustomQuiz = async (userId, mode, duration, subjectsList) => {
  // 1. Convertir nombres a IDs de materia
  const subjectsRes = await db.query('SELECT subject_id, subject_name FROM subjects');
  const subjectsMap = {};
  subjectsRes.rows.forEach(s => {
    subjectsMap[s.subject_name] = s.subject_id;
  });

  let totalQuestions = 0;
  let questionsPerSubject = [];

  // 2. Determinar cantidad de preguntas y distribución
  if (mode === 'hard') {
    // ICFES Real Oficial 2026: 254 preguntas evaluables
    questionsPerSubject = [
      { id: subjectsMap['Matemáticas'], limit: 50 },
      { id: subjectsMap['Lectura Crítica'], limit: 41 },
      { id: subjectsMap['Sociales y Ciudadanas'], limit: 50 },
      { id: subjectsMap['Ciencias Naturales'], limit: 58 },
      { id: subjectsMap['Inglés'], limit: 55 }
    ];
    totalQuestions = 254;
  } else {
    // Fácil o Medio: 1 pregunta por cada 2 minutos
    totalQuestions = Math.floor(duration / 2);
    
    // Si subjectsList está vacío o no es array, fallback a todas
    const safeSubjects = (Array.isArray(subjectsList) && subjectsList.length > 0) 
      ? subjectsList 
      : Object.keys(subjectsMap);

    const validSubjectIds = safeSubjects.map(name => subjectsMap[name]).filter(id => id);
    
    if (validSubjectIds.length === 0) {
      throw { status: 400, message: 'Materias no válidas.' };
    }

    const countPerSubject = Math.floor(totalQuestions / validSubjectIds.length);
    const remainder = totalQuestions % validSubjectIds.length;

    questionsPerSubject = validSubjectIds.map((id, index) => ({
      id,
      limit: countPerSubject + (index < remainder ? 1 : 0)
    }));
  }

  // 3. Obtener preguntas de la DB
  let allQuestionsRows = [];
  
  for (const subj of questionsPerSubject) {
    if (!subj.id || subj.limit <= 0) continue;
    
    const queryStr = `
      SELECT q.question_id, q.question_text, q.difficulty,
             ao.option_id, ao.text as option_text, ao.option_label
      FROM (
        SELECT question_id, question_text, difficulty 
        FROM questions 
        WHERE subject_id = $1 
        ORDER BY RANDOM() 
        LIMIT $2
      ) q
      JOIN answer_options ao ON q.question_id = ao.question_id
      ORDER BY q.question_id, ao.option_label
    `;
    const res = await db.query(queryStr, [subj.id, subj.limit]);
    allQuestionsRows = allQuestionsRows.concat(res.rows);
  }

  if (allQuestionsRows.length === 0) {
    throw { status: 404, message: 'No hay suficientes preguntas en la base de datos para generar este simulacro.' };
  }

  // 4. Agrupar por pregunta para el formato del frontend
  const questionsMapObj = new Map();
  allQuestionsRows.forEach((row) => {
    if (!questionsMapObj.has(row.question_id)) {
      questionsMapObj.set(row.question_id, {
        question_id: row.question_id,
        question_text: row.question_text,
        difficulty: row.difficulty,
        options: [],
      });
    }
    questionsMapObj.get(row.question_id).options.push({
      option_id: row.option_id,
      option_text: row.option_text,
      option_label: row.option_label,
    });
  });

  const questions = Array.from(questionsMapObj.values());

  // 5. Crear el intento "huérfano" en la tabla
  let title = 'Práctica Personalizada';
  if (mode === 'easy') title = 'Simulacro Rápido';
  if (mode === 'medium') title = 'Entrenamiento Medio';
  if (mode === 'hard') title = 'ICFES Real Oficial';

  const attemptRes = await db.query(
    `INSERT INTO quiz_attempts (user_id, quiz_id, status, time_remaining_sec)
     VALUES ($1, NULL, 'in_progress', $2)
     RETURNING attempt_id, started_at, status`,
    [userId, duration * 60] 
  );

  return {
    attemptId: attemptRes.rows[0].attempt_id,
    questions,
    quiz: {
      title,
      duration_seconds: duration * 60
    }
  };
};

module.exports = {
  startAttempt,
  saveAnswer,
  finishAttempt,
  getAttemptResults,
  getAllQuizzes,
  getQuizById,
  getQuizQuestions,
  getUserAttempts,
  getAttemptAnswersDetailed,
  getUserSubjectStats,
  generateCustomQuiz,
};
