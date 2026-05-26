#!/usr/bin/env node

/**
 * Script para ejecutar migraciones SQL en PostgreSQL
 * Uso: node migrate.js
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'icfes_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

const runMigration = async () => {
  const client = await pool.connect();
  try {
    console.log('📁 Leyendo archivo de migración...');
    const migrationFile = path.join(__dirname, '..', 'database', 'migration_missing_tables.sql');
    const sql = fs.readFileSync(migrationFile, 'utf-8');

    console.log('🔄 Iniciando transacción...');
    await client.query('BEGIN');

    console.log('⚙️ Ejecutando migración...');
    await client.query(sql);

    console.log('✅ Confirmando cambios...');
    await client.query('COMMIT');

    console.log('✅ ¡Migración completada exitosamente!');
    console.log('📋 Tablas creadas:');
    console.log('   - user_goals');
    console.log('   - study_plans');
    console.log('   - daily_tasks');
  } catch (err) {
    console.error('❌ Error en la migración:', err.message);
    await client.query('ROLLBACK');
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
};

runMigration();
