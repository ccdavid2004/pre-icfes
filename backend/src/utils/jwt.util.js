const jwt = require('jsonwebtoken');

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_EXPIRES  = process.env.JWT_ACCESS_EXPIRES  || '1h';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || '30d';

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error(
    'Faltan los secretos JWT en el entorno. Define JWT_ACCESS_SECRET y JWT_REFRESH_SECRET.'
  );
}

/**
 * Genera un Access Token JWT de corta duración.
 * Payload: user_id, email, role_id
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
};

/**
 * Genera un Refresh Token JWT de larga duración.
 * Solo contiene user_id para minimizar datos sensibles.
 */
const generateRefreshToken = (userId) => {
  return jwt.sign({ user_id: userId }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });
};

/**
 * Verifica y decodifica un Access Token.
 * @throws {JsonWebTokenError | TokenExpiredError}
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, ACCESS_SECRET);
};

/**
 * Verifica y decodifica un Refresh Token.
 * @throws {JsonWebTokenError | TokenExpiredError}
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, REFRESH_SECRET);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
