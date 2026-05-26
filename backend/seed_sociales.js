const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

const questions = [
  {
    text: 'La Constitución Política de Colombia de 1991 estableció que Colombia es un Estado:',
    difficulty: 'easy',
    explanation: 'El artículo 1 de la Constitución define a Colombia como un Estado social de derecho, organizado como república unitaria, descentralizada, democrática, participativa y pluralista.',
    options: [
      { label: 'A', text: 'Federal y presidencialista', correct: false },
      { label: 'B', text: 'Social de derecho, democrático y participativo', correct: true },
      { label: 'C', text: 'Monárquico constitucional', correct: false },
      { label: 'D', text: 'Socialista y centralizado', correct: false }
    ]
  },
  {
    text: 'La acción de tutela en Colombia protege:',
    difficulty: 'easy',
    explanation: 'La acción de tutela (Art. 86) es un mecanismo para proteger los derechos fundamentales cuando son vulnerados o amenazados por la acción u omisión de cualquier autoridad.',
    options: [
      { label: 'A', text: 'Los derechos económicos exclusivamente', correct: false },
      { label: 'B', text: 'Los derechos fundamentales de las personas', correct: true },
      { label: 'C', text: 'Los derechos de las empresas privadas', correct: false },
      { label: 'D', text: 'Solo el derecho a la propiedad', correct: false }
    ]
  },
  {
    text: 'La Revolución Francesa de 1789 tuvo como principal consecuencia política:',
    difficulty: 'medium',
    explanation: 'La Revolución Francesa acabó con el absolutismo monárquico y estableció los principios de libertad, igualdad y fraternidad como base de los derechos ciudadanos modernos.',
    options: [
      { label: 'A', text: 'La expansión del imperio colonial francés', correct: false },
      { label: 'B', text: 'El fin del absolutismo y la declaración de los derechos del hombre', correct: true },
      { label: 'C', text: 'La unificación de Europa bajo un solo gobierno', correct: false },
      { label: 'D', text: 'El inicio de la Revolución Industrial', correct: false }
    ]
  },
  {
    text: 'El calentamiento global es causado principalmente por:',
    difficulty: 'easy',
    explanation: 'El aumento de gases de efecto invernadero (CO₂, metano) por actividades humanas como la quema de combustibles fósiles atrapa más calor en la atmósfera.',
    options: [
      { label: 'A', text: 'La rotación de la Tierra', correct: false },
      { label: 'B', text: 'El aumento de gases de efecto invernadero por actividades humanas', correct: true },
      { label: 'C', text: 'La disminución de la capa de ozono', correct: false },
      { label: 'D', text: 'Los cambios en la órbita lunar', correct: false }
    ]
  },
  {
    text: 'En Colombia, el poder público se divide en tres ramas. La rama encargada de hacer las leyes es:',
    difficulty: 'easy',
    explanation: 'La rama legislativa, conformada por el Congreso (Senado y Cámara de Representantes), tiene la función principal de crear, modificar y derogar las leyes.',
    options: [
      { label: 'A', text: 'La rama ejecutiva', correct: false },
      { label: 'B', text: 'La rama judicial', correct: false },
      { label: 'C', text: 'La rama legislativa', correct: true },
      { label: 'D', text: 'Los órganos de control', correct: false }
    ]
  },
  {
    text: 'La globalización económica se caracteriza principalmente por:',
    difficulty: 'medium',
    explanation: 'La globalización implica la integración de mercados mundiales, facilitando el libre flujo de bienes, servicios, capitales e información entre países.',
    options: [
      { label: 'A', text: 'El aislamiento económico de los países', correct: false },
      { label: 'B', text: 'La integración de mercados y libre flujo de capitales entre países', correct: true },
      { label: 'C', text: 'La eliminación de todas las culturas locales', correct: false },
      { label: 'D', text: 'El dominio de un solo país sobre la economía mundial', correct: false }
    ]
  },
  {
    text: 'El conflicto armado colombiano tuvo múltiples causas. Una de las principales fue:',
    difficulty: 'medium',
    explanation: 'La desigualdad en la distribución de la tierra y la exclusión política de amplios sectores de la población fueron causas estructurales del conflicto armado.',
    options: [
      { label: 'A', text: 'La invasión de países vecinos', correct: false },
      { label: 'B', text: 'La desigualdad en la distribución de la tierra y la exclusión política', correct: true },
      { label: 'C', text: 'La falta de recursos naturales', correct: false },
      { label: 'D', text: 'Los desastres naturales frecuentes', correct: false }
    ]
  },
  {
    text: 'La oferta y la demanda determinan el precio de un producto. Si la demanda aumenta y la oferta se mantiene, el precio:',
    difficulty: 'medium',
    explanation: 'Según la ley de oferta y demanda, si hay más personas queriendo comprar un producto (demanda sube) pero la cantidad disponible no cambia, el precio sube.',
    options: [
      { label: 'A', text: 'Disminuye', correct: false },
      { label: 'B', text: 'Se mantiene igual', correct: false },
      { label: 'C', text: 'Aumenta', correct: true },
      { label: 'D', text: 'Se vuelve cero', correct: false }
    ]
  },
  {
    text: 'Los Objetivos de Desarrollo Sostenible (ODS) de la ONU buscan:',
    difficulty: 'medium',
    explanation: 'Los 17 ODS son un llamado universal para erradicar la pobreza, proteger el planeta y garantizar la paz y prosperidad para 2030.',
    options: [
      { label: 'A', text: 'Aumentar el comercio internacional sin regulaciones', correct: false },
      { label: 'B', text: 'Erradicar la pobreza, proteger el planeta y garantizar prosperidad para 2030', correct: true },
      { label: 'C', text: 'Establecer un gobierno mundial único', correct: false },
      { label: 'D', text: 'Eliminar las fronteras entre todos los países', correct: false }
    ]
  },
  {
    text: 'El derecho al voto en Colombia es universal para mayores de 18 años. Esto significa que:',
    difficulty: 'easy',
    explanation: 'El sufragio universal garantiza que todos los ciudadanos mayores de edad pueden votar sin importar su género, raza, religión, nivel educativo o condición económica.',
    options: [
      { label: 'A', text: 'Solo pueden votar quienes tengan título universitario', correct: false },
      { label: 'B', text: 'Cualquier ciudadano mayor de 18 años puede ejercer el voto sin discriminación', correct: true },
      { label: 'C', text: 'El voto es obligatorio y tiene sanción penal', correct: false },
      { label: 'D', text: 'Solo pueden votar los hombres mayores de 18', correct: false }
    ]
  }
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('⏳ Insertando preguntas de Sociales y Ciudadanas...');
    const subRes = await client.query("SELECT subject_id FROM subjects WHERE name = 'Sociales y Ciudadanas'");
    if (subRes.rows.length === 0) { console.error('❌ Materia no encontrada.'); return; }
    const subjectId = subRes.rows[0].subject_id;
    let count = 0;
    for (const q of questions) {
      const qRes = await client.query(
        `INSERT INTO questions (subject_id, question_text, difficulty, explanation) VALUES ($1, $2, $3, $4) RETURNING question_id`,
        [subjectId, q.text, q.difficulty, q.explanation]
      );
      for (const opt of q.options) {
        await client.query(
          `INSERT INTO answer_options (question_id, option_label, text, is_correct) VALUES ($1, $2, $3, $4)`,
          [qRes.rows[0].question_id, opt.label, opt.text, opt.correct]
        );
      }
      count++;
    }
    console.log(`✅ ${count} preguntas de Sociales y Ciudadanas insertadas.`);
  } catch (err) { console.error('❌ Error:', err.message);
  } finally { client.release(); process.exit(0); }
}
seed();
