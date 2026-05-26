const { Router } = require('express');
const diagnosticController = require('../controllers/diagnostic.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = Router();

router.use(authenticate);

router.get('/status', diagnosticController.getStatus);
router.post('/start', diagnosticController.startDiagnostic);
router.post('/mark-done', diagnosticController.markDone);

module.exports = router;
