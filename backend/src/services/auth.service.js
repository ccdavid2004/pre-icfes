const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const appleSignin = require('apple-signin-auth');
const db = require('../config/db');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt.util');
const { sendPasswordResetEmail, sendWelcomeEmail } = require('../utils/email.util');

if (!process.env.GOOGLE_CLIENT_ID) {
  throw new Error('Falta la variable de entorno GOOGLE_CLIENT_ID necesaria para la autenticación con Google.');
}

if (!process.env.APPLE_CLIENT_ID) {
  throw new Error('Falta la variable de entorno APPLE_CLIENT_ID necesaria para la autenticación con Apple.');
}

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const SALT_ROUNDS = 12;

const appleAudiences = process.env.APPLE_CLIENT_ID
  .split(',')
  .map((clientId) => clientId.trim())
  .filter(Boolean);

const appleVerifyOptions = {
  audience: appleAudiences.length === 1 ? appleAudiences[0] : appleAudiences,
  ignoreExpiration: false,
};

// ─────────────────────────────────────────────
// REGISTRO LOCAL
// ─────────────────────────────────────────────

/**
 * Registra un nuevo estudiante con email y contraseña.
 * Crea el usuario y el método de auth 'local' en una transacción.
 */
const registerLocal = async ({ firstName, lastName, email, password, gradeLevel }) => {
  // 1. Verificar que el email no exista
  const existing = await db.query('SELECT user_id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw { status: 409, message: 'Este correo ya está registrado.' };
  }

  // 2. Hashear contraseña
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // 3. Transacción: crear user + auth_method
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Insertar usuario (role_id=1 → student)
    const userRes = await client.query(
      `INSERT INTO users (role_id, first_name, last_name, email, grade_level)
       VALUES (1, $1, $2, $3, $4)
       RETURNING user_id, first_name, last_name, email, role_id`,
      [firstName, lastName, email, gradeLevel || null]
    );
    const user = userRes.rows[0];

    // Insertar método de auth local (provider_id=1 → 'local')
    await client.query(
      `INSERT INTO user_auth_methods (user_id, provider_id, password_hash, is_primary)
       VALUES ($1, 1, $2, TRUE)`,
      [user.user_id, passwordHash]
    );

    await client.query('COMMIT');

    // Enviar email de bienvenida (no bloqueante)
    sendWelcomeEmail(email, firstName).catch((err) =>
      console.error('[Email] Error enviando bienvenida:', err.message)
    );

    // Generar tokens
    const tokenPayload = { user_id: user.user_id, email: user.email, role_id: user.role_id };
    return {
      user: { user_id: user.user_id, first_name: user.first_name, last_name: user.last_name, email: user.email, role_id: user.role_id },
      accessToken:  generateAccessToken(tokenPayload),
      refreshToken: generateRefreshToken(user.user_id),
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// ─────────────────────────────────────────────
// LOGIN LOCAL
// ─────────────────────────────────────────────

/**
 * Autentica con email y contraseña.
 * Verifica contra user_auth_methods donde provider_id = 1.
 */
const loginLocal = async ({ email, password }) => {
  // MODO INVITADO REAL
  if (email === 'invitado@icfes.com') {
    let res = await db.query(
      `SELECT u.user_id, u.first_name, u.last_name, u.email, u.role_id, u.is_active,
              u.avatar_url, u.grade_level
       FROM users u
       WHERE u.email = $1`,
      [email]
    );

    let user;
    if (res.rows.length === 0) {
      // Creamos el invitado real en la DB para que las FK (rutas, stats) funcionen
      const client = await db.getClient();
      try {
        await client.query('BEGIN');
        const newUserRes = await client.query(
          `INSERT INTO users (role_id, first_name, last_name, email, grade_level)
           VALUES (1, 'Usuario', 'Invitado', $1, 11)
           RETURNING user_id, first_name, last_name, email, role_id, avatar_url, grade_level`,
          [email]
        );
        user = newUserRes.rows[0];
        const passwordHash = await bcrypt.hash('123456', SALT_ROUNDS);
        await client.query(
          `INSERT INTO user_auth_methods (user_id, provider_id, password_hash, is_primary)
           VALUES ($1, 1, $2, TRUE)`,
          [user.user_id, passwordHash]
        );
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } else {
      user = res.rows[0];
    }

    const tokenPayload = { user_id: user.user_id, email: user.email, role_id: user.role_id };
    return {
      user,
      accessToken:  generateAccessToken(tokenPayload),
      refreshToken: generateRefreshToken(user.user_id),
    };
  }

  // Buscar usuario regular + su hash
  const res = await db.query(
    `SELECT u.user_id, u.first_name, u.last_name, u.email, u.role_id, u.is_active,
            u.avatar_url, u.grade_level, am.password_hash
     FROM users u
     JOIN user_auth_methods am ON u.user_id = am.user_id
     WHERE u.email = $1 AND am.provider_id = 1`,
    [email]
  );

  if (res.rows.length === 0) {
    throw { status: 401, message: 'Correo o contraseña incorrectos.' };
  }

  const user = res.rows[0];

  if (!user.is_active) {
    throw { status: 403, message: 'Tu cuenta ha sido desactivada. Contacta al soporte.' };
  }

  const passwordMatch = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatch) {
    throw { status: 401, message: 'Correo o contraseña incorrectos.' };
  }

  const tokenPayload = { user_id: user.user_id, email: user.email, role_id: user.role_id };
  return {
    user: {
      user_id:     user.user_id,
      first_name:  user.first_name,
      last_name:   user.last_name,
      email:       user.email,
      role_id:     user.role_id,
      avatar_url:  user.avatar_url,
      grade_level: user.grade_level,
    },
    accessToken:  generateAccessToken(tokenPayload),
    refreshToken: generateRefreshToken(user.user_id),
  };
};

// ─────────────────────────────────────────────
// REFRESH TOKEN
// ─────────────────────────────────────────────

/**
 * Genera un nuevo access token usando un refresh token válido.
 */
const refreshAccessToken = async (refreshToken) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw { status: 401, message: 'Refresh token inválido o expirado.' };
  }

  const res = await db.query(
    `SELECT u.user_id, u.email, u.role_id, u.is_active
     FROM users u WHERE u.user_id = $1`,
    [decoded.user_id]
  );

  if (res.rows.length === 0 || !res.rows[0].is_active) {
    throw { status: 401, message: 'Usuario no encontrado o desactivado.' };
  }

  const user = res.rows[0];
  return {
    accessToken: generateAccessToken({ user_id: user.user_id, email: user.email, role_id: user.role_id }),
  };
};

// ─────────────────────────────────────────────
// RECUPERACIÓN DE CONTRASEÑA
// ─────────────────────────────────────────────

/**
 * Genera un token de reset y envía el email.
 * NO revela si el email existe (seguridad anti-enumeración).
 */
const forgotPassword = async (email) => {
  const res = await db.query(
    `SELECT u.user_id, u.first_name FROM users u
     JOIN user_auth_methods am ON u.user_id = am.user_id
     WHERE u.email = $1 AND am.provider_id = 1`,
    [email]
  );

  // Si no existe, respondemos igual (evitar enumeración de emails)
  if (res.rows.length === 0) return;

  const user = res.rows[0];
  const expiresHours = parseInt(process.env.RESET_TOKEN_EXPIRES_HOURS) || 2;

  // Generar token aleatorio y hashearlo
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + expiresHours * 60 * 60 * 1000);

  // Invalidar tokens anteriores del usuario
  await db.query(
    `DELETE FROM password_reset_tokens WHERE user_id = $1`,
    [user.user_id]
  );

  // Guardar token hasheado
  await db.query(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [user.user_id, tokenHash, expiresAt]
  );

  // Construir URL de reset (el raw token va en la URL, no el hash)
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;

  await sendPasswordResetEmail(email, user.first_name, resetUrl);
};

/**
 * Valida el token de reset y actualiza la contraseña.
 */
const resetPassword = async (rawToken, newPassword) => {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  const res = await db.query(
    `SELECT prt.token_id, prt.user_id, prt.expires_at, prt.used_at
     FROM password_reset_tokens prt
     WHERE prt.token_hash = $1`,
    [tokenHash]
  );

  if (res.rows.length === 0) {
    throw { status: 400, message: 'Token de recuperación inválido.' };
  }

  const token = res.rows[0];

  if (token.used_at) {
    throw { status: 400, message: 'Este token ya fue utilizado.' };
  }

  if (new Date() > new Date(token.expires_at)) {
    throw { status: 400, message: 'El token ha expirado. Solicita uno nuevo.' };
  }

  // Hashear nueva contraseña
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Actualizar hash en user_auth_methods
    await client.query(
      `UPDATE user_auth_methods SET password_hash = $1, updated_at = NOW()
       WHERE user_id = $2 AND provider_id = 1`,
      [passwordHash, token.user_id]
    );

    // Marcar token como usado
    await client.query(
      `UPDATE password_reset_tokens SET used_at = NOW() WHERE token_id = $1`,
      [token.token_id]
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// ─────────────────────────────────────────────
// SSO — GOOGLE
// ─────────────────────────────────────────────

/**
 * Autentica con un ID Token de Google.
 * Si el usuario no existe, lo crea automáticamente.
 * Si ya existe con email local, enlaza el método Google a su cuenta.
 */
const loginWithGoogle = async (idToken) => {
  // Verificar token con Google
  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
  } catch {
    throw { status: 401, message: 'Token de Google inválido o expirado.' };
  }

  const payload = ticket.getPayload();
  const { sub: googleId, email, given_name: firstName, family_name: lastName, picture: avatarUrl } = payload;

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // ¿Ya existe un método Google con este googleId?
    let userRes = await client.query(
      `SELECT u.user_id, u.first_name, u.last_name, u.email, u.role_id, u.avatar_url, u.grade_level
       FROM users u
       JOIN user_auth_methods am ON u.user_id = am.user_id
       WHERE am.provider_id = 2 AND am.provider_user_id = $1`,
      [googleId]
    );

    let user;

    if (userRes.rows.length > 0) {
      // Usuario existente con Google
      user = userRes.rows[0];
    } else {
      // ¿Existe un usuario con este email (registro local)?
      const emailRes = await client.query(
        `SELECT user_id, first_name, last_name, email, role_id, avatar_url, grade_level
         FROM users WHERE email = $1`,
        [email]
      );

      if (emailRes.rows.length > 0) {
        // Vincular Google a cuenta existente
        user = emailRes.rows[0];
        await client.query(
          `INSERT INTO user_auth_methods (user_id, provider_id, provider_user_id, is_primary)
           VALUES ($1, 2, $2, FALSE)
           ON CONFLICT (user_id, provider_id) DO NOTHING`,
          [user.user_id, googleId]
        );
        // Actualizar avatar si no tiene
        if (!user.avatar_url && avatarUrl) {
          await client.query(`UPDATE users SET avatar_url = $1 WHERE user_id = $2`, [avatarUrl, user.user_id]);
          user.avatar_url = avatarUrl;
        }
      } else {
        // Crear nuevo usuario con Google
        const newUserRes = await client.query(
          `INSERT INTO users (role_id, first_name, last_name, email, avatar_url)
           VALUES (1, $1, $2, $3, $4)
           RETURNING user_id, first_name, last_name, email, role_id, avatar_url, grade_level`,
          [firstName || email.split('@')[0], lastName || '', email, avatarUrl]
        );
        user = newUserRes.rows[0];

        await client.query(
          `INSERT INTO user_auth_methods (user_id, provider_id, provider_user_id, is_primary)
           VALUES ($1, 2, $2, TRUE)`,
          [user.user_id, googleId]
        );
      }
    }

    await client.query('COMMIT');

    const tokenPayload = { user_id: user.user_id, email: user.email, role_id: user.role_id };
    return {
      user: {
        user_id:     user.user_id,
        first_name:  user.first_name,
        last_name:   user.last_name,
        email:       user.email,
        role_id:     user.role_id,
        avatar_url:  user.avatar_url,
        grade_level: user.grade_level,
      },
      accessToken:  generateAccessToken(tokenPayload),
      refreshToken: generateRefreshToken(user.user_id),
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// ─────────────────────────────────────────────
// SSO — APPLE
// ─────────────────────────────────────────────

/**
 * Autentica con Sign In with Apple.
 * Apple envía un identity_token (JWT) que debe verificarse con la clave pública de Apple.
 * Para producción: usar la librería 'apple-signin-auth' o 'jwks-rsa'.
 *
 * NOTA: La implementación completa de Apple requiere:
 *   1. Registrar tu app en developer.apple.com
 *   2. Configurar el Service ID y la clave privada (.p8)
 *   3. Verificar el JWT con las claves públicas JWKS de Apple
 */
const loginWithApple = async ({ identityToken, firstName, lastName }) => {
  let applePayload;
  try {
    applePayload = await appleSignin.verifyIdToken(identityToken, appleVerifyOptions);
  } catch (error) {
    console.error('[AuthService] Apple token verification failed:', error);
    throw { status: 401, message: 'Token de Apple inválido o expirado.' };
  }

  const { sub: appleId, email, email_verified: emailVerified } = applePayload;

  if (!appleId) {
    throw { status: 401, message: 'Token de Apple no contiene identificador de usuario.' };
  }

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    let userRes = await client.query(
      `SELECT u.user_id, u.first_name, u.last_name, u.email, u.role_id, u.avatar_url, u.grade_level
       FROM users u
       JOIN user_auth_methods am ON u.user_id = am.user_id
       WHERE am.provider_id = 3 AND am.provider_user_id = $1`,
      [appleId]
    );

    let user;

    if (userRes.rows.length > 0) {
      user = userRes.rows[0];
    } else {
      const resolvedEmail = email || `apple_${appleId}@privaterelay.appleid.com`;
      const emailRes = await client.query(`SELECT * FROM users WHERE email = $1`, [resolvedEmail]);

      if (emailRes.rows.length > 0) {
        user = emailRes.rows[0];
        await client.query(
          `INSERT INTO user_auth_methods (user_id, provider_id, provider_user_id, is_primary)
           VALUES ($1, 3, $2, FALSE) ON CONFLICT DO NOTHING`,
          [user.user_id, appleId]
        );
      } else {
        const newUserRes = await client.query(
          `INSERT INTO users (role_id, first_name, last_name, email)
           VALUES (1, $1, $2, $3)
           RETURNING user_id, first_name, last_name, email, role_id, avatar_url, grade_level`,
          [firstName || 'Usuario', lastName || 'Apple', resolvedEmail]
        );
        user = newUserRes.rows[0];
        await client.query(
          `INSERT INTO user_auth_methods (user_id, provider_id, provider_user_id, is_primary)
           VALUES ($1, 3, $2, TRUE)`,
          [user.user_id, appleId]
        );
      }
    }

    await client.query('COMMIT');

    const tokenPayload = { user_id: user.user_id, email: user.email, role_id: user.role_id };
    return {
      user: {
        user_id:    user.user_id,
        first_name: user.first_name,
        last_name:  user.last_name,
        email:      user.email,
        role_id:    user.role_id,
        avatar_url: user.avatar_url,
        grade_level: user.grade_level,
      },
      accessToken:  generateAccessToken(tokenPayload),
      refreshToken: generateRefreshToken(user.user_id),
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// ─────────────────────────────────────────────
// OBTENER PERFIL
// ─────────────────────────────────────────────

const getMe = async (userId) => {
  const res = await db.query(
    `SELECT u.user_id, u.first_name, u.last_name, u.email, u.avatar_url,
            u.grade_level, u.is_active, u.created_at, r.role_name,
            ARRAY_AGG(ap.provider_name) AS auth_providers
     FROM users u
     JOIN roles r ON u.role_id = r.role_id
     LEFT JOIN user_auth_methods am ON u.user_id = am.user_id
     LEFT JOIN auth_providers ap ON am.provider_id = ap.provider_id
     WHERE u.user_id = $1
     GROUP BY u.user_id, r.role_name`,
    [userId]
  );

  if (res.rows.length === 0) {
    throw { status: 404, message: 'Usuario no encontrado.' };
  }

  return res.rows[0];
};

module.exports = {
  registerLocal,
  loginLocal,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  loginWithGoogle,
  loginWithApple,
  getMe,
};
