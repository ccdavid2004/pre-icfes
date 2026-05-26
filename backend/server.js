require('dotenv').config();
const app = require('./src/app');
const { pool } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Verificar conexión a la base de datos
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    console.log('✅ [DB] Conexión a PostgreSQL exitosa.');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 [Server] ICFES Prep Backend corriendo en http://0.0.0.0:${PORT}`);
      console.log(`📋 [Server] Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 [Server] Health check: http://localhost:${PORT}/health`);
    });
  } catch (err) {
    console.error('❌ [Server] Error al iniciar el servidor:', err.message);
    process.exit(1);
  }
};

startServer();