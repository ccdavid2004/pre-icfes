const { Pool } = require('pg');

/**
 * Pool de conexiones a PostgreSQL.
 * Reutiliza conexiones para evitar overhead de abrir/cerrar por cada request.
 */
const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || 'icfes_db',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || '',
  // Configuración del pool
  max:                10,   // máximo de conexiones simultáneas
  idleTimeoutMillis:  30000,
  connectionTimeoutMillis: 2000,
});

// Verificar conexión al iniciar
pool.on('connect', () => {
  if (process.env.NODE_ENV !== 'test') {
    console.log('[DB] Nueva conexión establecida al pool de PostgreSQL');
  }
});

pool.on('error', (err) => {
  console.error('[DB] Error inesperado en cliente inactivo del pool:', err);
  process.exit(-1);
});

/**
 * Ejecuta una consulta SQL con parámetros opcionales.
 * @param {string} text  - Query SQL parametrizado
 * @param {Array}  params - Parámetros del query
 */
const query = (text, params) => pool.query(text, params);

/**
 * Obtiene un cliente del pool para transacciones manuales.
 * SIEMPRE hacer client.release() en el bloque finally.
 */
const getClient = () => pool.connect();

module.exports = { query, getClient, pool };
