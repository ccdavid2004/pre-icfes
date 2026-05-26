const { Router } = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const { validate } = require('../middlewares/validate.middleware');
const { authenticate } = require('../middlewares/auth.middleware');

const router = Router();

// ─── Validadores reutilizables ───────────────────────────────────────────────

const passwordValidator = body('password')
  .notEmpty()
  .withMessage('La contraseña es requerida.');

// ─── Rutas públicas ──────────────────────────────────────────────────────────

/**
 * @route   POST /api/auth/register
 * @desc    Registro de nuevo estudiante con email y contraseña
 * @access  Público
 */
router.post(
  '/register',
  [
    body('firstName').trim().notEmpty().withMessage('El nombre es requerido.'),
    body('lastName').trim().notEmpty().withMessage('El apellido es requerido.'),
    body('email').isEmail().normalizeEmail().withMessage('Correo electrónico inválido.'),
    passwordValidator,
    body('gradeLevel')
      .optional()
      .isInt({ min: 6, max: 11 })
      .withMessage('El grado debe ser entre 6 y 11.'),
    validate,
  ],
  authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Inicio de sesión con email y contraseña
 * @access  Público
 */
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Correo electrónico inválido.'),
    body('password').notEmpty().withMessage('La contraseña es requerida.'),
    validate,
  ],
  authController.login
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Genera un nuevo accessToken usando el refreshToken
 * @access  Público
 */
router.post('/refresh', authController.refresh);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Solicita recuperación de contraseña por email
 * @access  Público
 */
router.post(
  '/forgot-password',
  [
    body('email').isEmail().normalizeEmail().withMessage('Correo electrónico inválido.'),
    validate,
  ],
  authController.forgotPassword
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Restablece la contraseña con un token válido
 * @access  Público
 */
router.post(
  '/reset-password',
  [
    body('token').notEmpty().withMessage('El token es requerido.'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('La contraseña debe tener al menos 8 caracteres.')
      .matches(/[A-Z]/)
      .withMessage('Debe contener al menos una mayúscula.')
      .matches(/\d/)
      .withMessage('Debe contener al menos un número.'),
    validate,
  ],
  authController.resetPassword
);

/**
 * @route   POST /api/auth/google
 * @desc    SSO con Google — recibe el ID Token del cliente Expo
 * @access  Público
 */
router.post(
  '/google',
  [
    body('idToken').notEmpty().withMessage('El idToken de Google es requerido.'),
    validate,
  ],
  authController.googleAuth
);

/**
 * @route   POST /api/auth/apple
 * @desc    SSO con Apple — recibe el identity token del cliente Expo
 * @access  Público
 */
router.post(
  '/apple',
  [
    body('identityToken').notEmpty().withMessage('El identityToken de Apple es requerido.'),
    validate,
  ],
  authController.appleAuth
);

// ─── Rutas protegidas ────────────────────────────────────────────────────────

/**
 * @route   GET /api/auth/me
 * @desc    Devuelve el perfil del usuario autenticado
 * @access  Privado
 */
router.get('/me', authenticate, authController.getMe);

module.exports = router;
