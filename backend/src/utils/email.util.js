const nodemailer = require('nodemailer');

/**
 * Transporter de Nodemailer configurado con las variables de entorno.
 * Compatible con Gmail (App Password), Resend, SendGrid, etc.
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_PORT === '465', // TLS para puerto 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Envía el email de recuperación de contraseña con un enlace de reset.
 * @param {string} toEmail   - Email del destinatario
 * @param {string} firstName - Nombre del usuario
 * @param {string} resetUrl  - URL con el token de reset
 */
const sendPasswordResetEmail = async (toEmail, firstName, resetUrl) => {
  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #0f0f1a; color: #e0e0e0; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #1a1a2e; border-radius: 16px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #4361EE, #7209B7); padding: 40px 30px; text-align: center; }
        .header h1 { color: #fff; margin: 0; font-size: 26px; }
        .header p { color: rgba(255,255,255,0.8); margin: 8px 0 0; }
        .body { padding: 40px 30px; }
        .body p { line-height: 1.7; color: #c0c0d0; }
        .btn { display: block; width: fit-content; margin: 28px auto; padding: 16px 40px;
               background: linear-gradient(135deg, #4361EE, #7209B7); color: #fff !important;
               text-decoration: none; border-radius: 50px; font-weight: bold; font-size: 16px; }
        .warning { font-size: 13px; color: #888; border-top: 1px solid #333; padding-top: 20px; margin-top: 20px; }
        .footer { text-align: center; padding: 20px; color: #555; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎓 ICFES Prep</h1>
          <p>Recuperación de contraseña</p>
        </div>
        <div class="body">
          <p>Hola, <strong>${firstName}</strong></p>
          <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta. Haz clic en el botón para crear una nueva:</p>
          <a href="${resetUrl}" class="btn">Restablecer contraseña</a>
          <div class="warning">
            <p>⏰ Este enlace expirará en <strong>${process.env.RESET_TOKEN_EXPIRES_HOURS || 2} horas</strong>.</p>
            <p>Si no solicitaste esto, ignora este correo. Tu contraseña no será cambiada.</p>
            <p>Si el botón no funciona, copia y pega esta URL en tu navegador:<br>
               <span style="color: #4361EE; word-break: break-all;">${resetUrl}</span></p>
          </div>
        </div>
        <div class="footer">© ${new Date().getFullYear()} ICFES Prep App. Todos los derechos reservados.</div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || '"ICFES Prep" <noreply@icfesprep.app>',
    to:   toEmail,
    subject: '🔐 Restablece tu contraseña — ICFES Prep',
    html,
  });
};

/**
 * Envía un email de bienvenida al nuevo usuario registrado.
 */
const sendWelcomeEmail = async (toEmail, firstName) => {
  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #0f0f1a; color: #e0e0e0; }
        .container { max-width: 600px; margin: 40px auto; background: #1a1a2e; border-radius: 16px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #4361EE, #7209B7); padding: 40px 30px; text-align: center; }
        .header h1 { color: #fff; margin: 0; font-size: 26px; }
        .body { padding: 40px 30px; }
        .body p { line-height: 1.7; color: #c0c0d0; }
        .footer { text-align: center; padding: 20px; color: #555; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎓 ¡Bienvenido a ICFES Prep!</h1>
        </div>
        <div class="body">
          <p>Hola, <strong>${firstName}</strong> 👋</p>
          <p>Tu cuenta ha sido creada exitosamente. Ya puedes comenzar a prepararte para las pruebas ICFES con simulacros, estadísticas de progreso y mucho más.</p>
          <p>¡Mucho éxito en tu preparación! 🚀</p>
        </div>
        <div class="footer">© ${new Date().getFullYear()} ICFES Prep App.</div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to:   toEmail,
    subject: '🎉 ¡Bienvenido a ICFES Prep!',
    html,
  });
};

module.exports = { sendPasswordResetEmail, sendWelcomeEmail };
