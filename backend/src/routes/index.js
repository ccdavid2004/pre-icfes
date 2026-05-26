const { Router } = require('express');
const authRoutes = require('./auth.routes');
const quizRoutes = require('./quiz.routes');
const planRoutes = require('./plan.routes');
const diagnosticRoutes = require('./diagnostic.routes');
const goalsRoutes = require('./goals.routes');
const dashboardRoutes = require('./dashboard.routes');

const router = Router();

// Montaje de rutas por dominio
router.use('/auth', authRoutes);
router.use('/quiz', quizRoutes);
router.use('/plan', planRoutes);
router.use('/diagnostic', diagnosticRoutes);
router.use('/goals', goalsRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
