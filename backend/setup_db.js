require('dotenv').config();
const db = require('./src/config/db');
const fs = require('fs');
const path = require('path');

async function setup() {
  try {
    console.log('--- Iniciando Configuración de Base de Datos ---');
    
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const seedPath = path.join(__dirname, '../database/seed_data.sql');
    
    const schema = fs.readFileSync(schemaPath, 'utf8');
    const seed = fs.readFileSync(seedPath, 'utf8');
    
    console.log('1. Aplicando esquema...');
    await db.query(schema);
    console.log('✅ Esquema aplicado.');
    
    console.log('2. Cargando datos de prueba...');
    await db.query(seed);
    console.log('✅ Datos cargados.');
    
    console.log('3. Creando usuario para modo invitado...');
    await db.query(`
      INSERT INTO users (first_name, last_name, email, role_id) 
      VALUES ('Invitado', 'Developer', 'invitado@icfes.com', 1) 
      ON CONFLICT (email) DO NOTHING
    `);
    console.log('✅ Usuario de prueba listo.');

    console.log('--- ¡Base de Datos Lista para Usar! ---');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error fatal:', err);
    process.exit(1);
  }
}

setup();
