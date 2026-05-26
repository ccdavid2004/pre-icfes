const diagnosticService = require('../services/diagnostic.service');

const getStatus = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const status = await diagnosticService.getStatus(userId);
    res.status(200).json({ success: true, data: status });
  } catch (error) {
    console.error('[DiagnosticController] Error en getStatus:', error);
    res.status(500).json({ success: false, message: error.message || 'Error al obtener estado.' });
  }
};

const startDiagnostic = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { subjectName } = req.body;
    
    if (!subjectName) {
      return res.status(400).json({ success: false, message: 'subjectName es requerido.' });
    }

    const result = await diagnosticService.generateDiagnosticQuiz(userId, subjectName);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error('[DiagnosticController] Error en startDiagnostic:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al generar simulacro.' });
  }
};

const markDone = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { subjectName } = req.body;
    
    if (!subjectName) {
      return res.status(400).json({ success: false, message: 'subjectName es requerido.' });
    }

    const result = await diagnosticService.markSubjectDone(userId, subjectName);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('[DiagnosticController] Error en markDone:', error);
    res.status(error.status || 500).json({ success: false, message: error.message || 'Error al marcar como completado.' });
  }
};

module.exports = {
  getStatus,
  startDiagnostic,
  markDone
};
