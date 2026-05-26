const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function seed() {
  try {
    const subjects = [1, 2, 3, 4, 5]; 
    console.log('⏳ Iniciando carga de 100 preguntas de prueba en Supabase...');
    console.log('🔗 Conectando a:', process.env.DATABASE_URL ? 'URL detectada' : 'URL NO DETECTADA');
    
    for (const sId of subjects) {
      for (let i = 0; i < 20; i++) {
        const qId = uuidv4();
        await pool.query('INSERT INTO questions (question_id, subject_id, question_text, difficulty) VALUES ($1, $2, $3, $4)', 
          [qId, sId, `Pregunta de prueba ${i+1} para materia ${sId}`, 'medium']);
        
        await pool.query('INSERT INTO answer_options (question_id, option_label, text, is_correct) VALUES ($1, $2, $3, $4)', 
          [qId, 'A', 'Opción Correcta', true]);
        await pool.query('INSERT INTO answer_options (question_id, option_label, text, is_correct) VALUES ($1, $2, $3, $4)', 
          [qId, 'B', 'Opción Incorrecta', false]);
      }
      console.log(`✅ Materia ${sId} lista.`);
    }
    
    console.log('🚀 ¡Carga completada con éxito!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error durante la carga:', err);
    process.exit(1);
  }
}

seed();
