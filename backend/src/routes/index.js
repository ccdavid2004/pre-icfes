const { Router } = require('express');
const authRoutes = require('./auth.routes');

const router = Router();

// Montaje de rutas por dominio
router.use('/auth', authRoutes);

// Futuras rutas (Fases 3+):
// router.use('/quizzes', quizRoutes);
// router.use('/questions', questionRoutes);
// router.use('/stats', statsRoutes);

module.exports = router;
