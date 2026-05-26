require('dotenv').config({ path: './backend/.env' });
const db = require('./backend/src/config/db');

async function repair() {
  try {
    console.log('--- Iniciando reparación de tablas maestras ---');
    
    await db.query(`
      INSERT INTO roles (role_id, role_name) VALUES 
      (1, 'student'), (2, 'teacher'), (3, 'admin')
      ON CONFLICT (role_id) DO NOTHING;
    `);
    console.log('✅ Roles asegurados.');

    await db.query(`
      INSERT INTO auth_providers (provider_id, provider_name) VALUES 
      (1, 'local'), (2, 'google'), (3, 'apple')
      ON CONFLICT (provider_id) DO NOTHING;
    `);
    console.log('✅ Proveedores de Auth asegurados.');

    console.log('--- Reparación completada exitosamente ---');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error reparando la base de datos:', err);
    process.exit(1);
  }
}

repair();
