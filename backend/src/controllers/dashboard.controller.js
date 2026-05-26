const dashboardService = require('../services/dashboard.service');

const getDashboard = async (req, res) => {
  try {
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'No autenticado.' });
    }

    console.log('[DashboardController] getDashboard para userId:', userId);
    const data = await dashboardService.getDashboardData(userId);
    res.status(200).json({ success: true, data });

  } catch (error) {
    console.error('[DashboardController] Error en getDashboard:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboard
};
