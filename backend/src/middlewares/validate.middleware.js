const { validationResult } = require('express-validator');

/**
 * Middleware que ejecuta la validación de express-validator
 * y devuelve un 422 con los errores si los hay.
 * Se usa DESPUÉS de definir los validadores en la ruta.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Error de validación en los datos enviados.',
      errors: errors.array().map((e) => ({
        field:   e.path,
        message: e.msg,
      })),
    });
  }

  next();
};

module.exports = { validate };
