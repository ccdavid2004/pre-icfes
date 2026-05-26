const planService = require('../services/plan.service');

const getMyPlan = async (req, res) => {
  try {
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'No autenticado.' });
    }

    console.log('[PlanController] getMyPlan para userId:', userId);
    const data = await planService.getDailyPlan(userId);
    res.status(200).json({ success: true, data });

  } catch (error) {
    console.error('[PlanController] Error en getMyPlan:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

const completeTask = async (req, res) => {
  try {
    const { taskId, score = 100, maxScore = 100 } = req.body;
    const userId = req.user.user_id;

    if (!taskId) {
      return res.status(400).json({ success: false, message: 'taskId es requerido.' });
    }

    const result = await planService.completeTask(userId, taskId, score, maxScore);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[PlanController] Error in completeTask:', error);
    res.status(500).json({ success: false, message: 'Error al completar la tarea.' });
  }
};

const equipReward = async (req, res) => {
  try {
    const { rewardId, equip } = req.body;
    const userId = req.user.user_id;

    if (!rewardId) {
      return res.status(400).json({ success: false, message: 'rewardId es requerido.' });
    }

    const result = await planService.equipReward(userId, rewardId, equip !== false);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[PlanController] Error in equipReward:', error);
    res.status(500).json({ success: false, message: 'Error al equipar recompensa.' });
  }
};

module.exports = {
  getMyPlan,
  completeTask,
  equipReward
};