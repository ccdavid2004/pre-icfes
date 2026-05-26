const { Router } = require('express');
const quizController = require('../controllers/quiz.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = Router();

// ── Rutas públicas ──────────────────────────────────────────────
router.get('/list', quizController.getAllQuizzes);

// ── Todas las rutas de aquí en adelante requieren auth ──────────
router.use(authenticate);

// IMPORTANTE: Las rutas específicas SIEMPRE antes que las de parámetro (:id)
router.get('/my-attempts', quizController.getUserAttempts);
router.get('/my-subject-stats', quizController.getUserSubjectStats);
router.post('/generate-custom', quizController.generateCustomQuiz);
router.post('/start', quizController.startQuiz);
router.post('/answer', quizController.saveAnswer);
router.post('/finish', quizController.finishQuiz);

// Rutas de intentos (específicas antes que genéricas)
router.get('/attempt/:id/answers', quizController.getAttemptAnswersDetailed);
router.get('/attempt/:id/details', quizController.getAttemptResults);
router.get('/attempt/:id', quizController.getAttemptResults);

// Rutas de quiz por id (al final — más genéricas)
router.get('/:id/questions', quizController.getQuizQuestions);
router.get('/:id', quizController.getQuizById);

module.exports = router;