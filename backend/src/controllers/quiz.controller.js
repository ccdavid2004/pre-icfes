const quizService = require('../services/quiz.service');

const startQuiz = async (req, res) => {
  try {
    const { quizId } = req.body;
    const userId = req.user.user_id; // Viene del middleware de auth
    
    if (!quizId) {
      return res.status(400).json({ success: false, message: 'quizId es requerido.' });
    }

    const result = await quizService.startAttempt(userId, quizId);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en startQuiz:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al iniciar simulacro.' });
  }
};

const saveAnswer = async (req, res) => {
  try {
    const { attemptId, questionId, selectedOptionId } = req.body;

    if (!attemptId || !questionId || !selectedOptionId) {
      return res.status(400).json({ success: false, message: 'Faltan parámetros requeridos.' });
    }

    const result = await quizService.saveAnswer(attemptId, questionId, selectedOptionId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en saveAnswer:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al guardar respuesta.' });
  }
};

const finishQuiz = async (req, res) => {
  try {
    const { attemptId } = req.body;

    if (!attemptId) {
      return res.status(400).json({ success: false, message: 'attemptId es requerido.' });
    }

    const result = await quizService.finishAttempt(attemptId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en finishQuiz:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al finalizar simulacro.' });
  }
};

const getAllQuizzes = async (req, res) => {
  try {
    const result = await quizService.getAllQuizzes();
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en getAllQuizzes:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al obtener simulacros.' });
  }
};

const getQuizById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await quizService.getQuizById(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en getQuizById:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al obtener simulacro.' });
  }
};

const getQuizQuestions = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await quizService.getQuizQuestions(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en getQuizQuestions:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al obtener preguntas.' });
  }
};

const getAttemptResults = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await quizService.getAttemptResults(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en getAttemptResults:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al obtener resultados.' });
  }
};

const getUserAttempts = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const result = await quizService.getUserAttempts(userId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en getUserAttempts:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al obtener historial.' });
  }
};

const getAttemptAnswersDetailed = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await quizService.getAttemptAnswersDetailed(id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en getAttemptAnswersDetailed:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al obtener respuestas detalladas.' });
  }
};

const getUserSubjectStats = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const result = await quizService.getUserSubjectStats(userId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en getUserSubjectStats:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al obtener estadísticas por materia.' });
  }
};

const generateCustomQuiz = async (req, res) => {
  try {
    const { mode, duration, subjectsList } = req.body;
    const userId = req.user.user_id;

    if (!mode || !duration) {
      return res.status(400).json({ success: false, message: 'mode y duration son requeridos.' });
    }

    const result = await quizService.generateCustomQuiz(userId, mode, duration, subjectsList);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error('[QuizController] Error en generateCustomQuiz:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al generar simulacro personalizado.' });
  }
};

module.exports = {
  startQuiz,
  saveAnswer,
  finishQuiz,
  getAllQuizzes,
  getQuizById,
  getQuizQuestions,
  getAttemptResults,
  getUserAttempts,
  getAttemptAnswersDetailed,
  getUserSubjectStats,
  generateCustomQuiz,
};
