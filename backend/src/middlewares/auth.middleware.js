const { verifyAccessToken } = require('../utils/jwt.util');

/**
 * Middleware de autenticación.
 * Extrae y verifica el Bearer token del header Authorization.
 * Inyecta req.user con el payload decodificado.
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Acceso no autorizado. Token no proporcionado.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { user_id, email, role_id, iat, exp }
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado. Inicia sesión nuevamente.',
        code: 'TOKEN_EXPIRED',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Token inválido.',
      code: 'TOKEN_INVALID',
    });
  }
};

/**
 * Middleware de autorización por rol.
 * Uso: authorize('admin') o authorize('admin', 'teacher')
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'No autenticado.' });
    }

    // Los role_id son: 1=student, 2=teacher, 3=admin
    // Se puede pasar el nombre del rol para legibilidad
    const roleMap = { student: 1, teacher: 2, admin: 3 };
    const allowedIds = allowedRoles.map((r) =>
      typeof r === 'string' ? roleMap[r] : r
    );

    if (!allowedIds.includes(req.user.role_id)) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para acceder a este recurso.',
      });
    }

    next();
  };
};

module.exports = { authenticate, authorize };
