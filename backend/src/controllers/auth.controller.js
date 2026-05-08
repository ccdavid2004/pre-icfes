const authService = require('../services/auth.service');

/**
 * Manejador genérico de errores del servicio.
 * Los errores con propiedad 'status' son errores de negocio controlados.
 */
const handleError = (res, err) => {
  if (err.status) {
    return res.status(err.status).json({ success: false, message: err.message });
  }
  console.error('[AuthController] Error no controlado:', err);
  return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, gradeLevel } = req.body;
    const result = await authService.registerLocal({ firstName, lastName, email, password, gradeLevel });
    return res.status(201).json({
      success: true,
      message: '¡Cuenta creada exitosamente!',
      data: result,
    });
  } catch (err) {
    return handleError(res, err);
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginLocal({ email, password });
    return res.status(200).json({
      success: true,
      message: 'Inicio de sesión exitoso.',
      data: result,
    });
  } catch (err) {
    return handleError(res, err);
  }
};

// POST /api/auth/refresh
const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'refreshToken es requerido.' });
    }
    const result = await authService.refreshAccessToken(refreshToken);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return handleError(res, err);
  }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    await authService.forgotPassword(email);
    // Siempre responder igual para evitar enumeración de emails
    return res.status(200).json({
      success: true,
      message: 'Si existe una cuenta con ese correo, recibirás un enlace para restablecer tu contraseña.',
    });
  } catch (err) {
    return handleError(res, err);
  }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    return res.status(200).json({
      success: true,
      message: 'Tu contraseña ha sido restablecida exitosamente. Ya puedes iniciar sesión.',
    });
  } catch (err) {
    return handleError(res, err);
  }
};

// POST /api/auth/google
const googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ success: false, message: 'idToken de Google es requerido.' });
    }
    const result = await authService.loginWithGoogle(idToken);
    return res.status(200).json({
      success: true,
      message: 'Autenticación con Google exitosa.',
      data: result,
    });
  } catch (err) {
    return handleError(res, err);
  }
};

// POST /api/auth/apple
const appleAuth = async (req, res) => {
  try {
    const { identityToken, firstName, lastName } = req.body;
    if (!identityToken) {
      return res.status(400).json({ success: false, message: 'identityToken de Apple es requerido.' });
    }
    const result = await authService.loginWithApple({ identityToken, firstName, lastName });
    return res.status(200).json({
      success: true,
      message: 'Autenticación con Apple exitosa.',
      data: result,
    });
  } catch (err) {
    return handleError(res, err);
  }
};

// GET /api/auth/me  (requiere authenticate middleware)
const getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user.user_id);
    return res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    return handleError(res, err);
  }
};

module.exports = { register, login, refresh, forgotPassword, resetPassword, googleAuth, appleAuth, getMe };
