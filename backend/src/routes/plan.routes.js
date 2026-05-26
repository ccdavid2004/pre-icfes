const express = require('express');
const router = express.Router();
const planController = require('../controllers/plan.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.get('/my-plan', authenticate, planController.getMyPlan);
router.post('/task/complete', authenticate, planController.completeTask);
router.post('/rewards/equip', authenticate, planController.equipReward);

module.exports = router;
