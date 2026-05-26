const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const questions = [
  {
    text: 'Si f(x) = 3x² - 5x + 2, ¿cuál es el valor de f(3)?',
    difficulty: 'medium',
    explanation: 'f(3) = 3(3)² - 5(3) + 2 = 3(9) - 15 + 2 = 27 - 15 + 2 = 14.',
    options: [
      { label: 'A', text: '8', correct: false },
      { label: 'B', text: '14', correct: true },
      { label: 'C', text: '20', correct: false },
      { label: 'D', text: '12', correct: false }
    ]
  },
  {
    text: 'Una fábrica produce 240 unidades en 8 horas. Si aumenta su producción en un 25%, ¿cuántas unidades producirá en 6 horas?',
    difficulty: 'medium',
    explanation: 'Producción original: 240/8 = 30 u/h. Con aumento del 25%: 30 × 1.25 = 37.5 u/h. En 6 horas: 37.5 × 6 = 225 unidades.',
    options: [
      { label: 'A', text: '180', correct: false },
      { label: 'B', text: '200', correct: false },
      { label: 'C', text: '225', correct: true },
      { label: 'D', text: '250', correct: false }
    ]
  },
  {
    text: 'El área de un triángulo rectángulo es 24 cm². Si uno de sus catetos mide 6 cm, ¿cuánto mide la hipotenusa?',
    difficulty: 'hard',
    explanation: 'Área = (b×h)/2 → 24 = (6×h)/2 → h = 8 cm. Hipotenusa = √(6² + 8²) = √(36+64) = √100 = 10 cm.',
    options: [
      { label: 'A', text: '8 cm', correct: false },
      { label: 'B', text: '10 cm', correct: true },
      { label: 'C', text: '12 cm', correct: false },
      { label: 'D', text: '14 cm', correct: false }
    ]
  },
  {
    text: '¿Cuál es la solución del sistema de ecuaciones: 2x + y = 7 y x - y = 2?',
    difficulty: 'medium',
    explanation: 'Sumando ambas ecuaciones: 3x = 9, entonces x = 3. Sustituyendo: 2(3) + y = 7, y = 1.',
    options: [
      { label: 'A', text: 'x = 2, y = 3', correct: false },
      { label: 'B', text: 'x = 3, y = 1', correct: true },
      { label: 'C', text: 'x = 4, y = -1', correct: false },
      { label: 'D', text: 'x = 1, y = 5', correct: false }
    ]
  },
  {
    text: 'Un artículo cuesta $80.000 y tiene un descuento del 15%. Si además se aplica un IVA del 19% sobre el precio con descuento, ¿cuál es el precio final?',
    difficulty: 'hard',
    explanation: 'Descuento: 80000 × 0.85 = 68000. IVA: 68000 × 1.19 = 80920.',
    options: [
      { label: 'A', text: '$76.160', correct: false },
      { label: 'B', text: '$80.920', correct: true },
      { label: 'C', text: '$72.000', correct: false },
      { label: 'D', text: '$85.000', correct: false }
    ]
  },
  {
    text: 'La probabilidad de que llueva mañana es 0.3 y la de que haga sol es 0.7. Si llueve, la probabilidad de un trancón es 0.8; si hace sol, es 0.2. ¿Cuál es la probabilidad total de trancón?',
    difficulty: 'hard',
    explanation: 'P(trancón) = P(lluvia)×P(trancón|lluvia) + P(sol)×P(trancón|sol) = 0.3×0.8 + 0.7×0.2 = 0.24 + 0.14 = 0.38.',
    options: [
      { label: 'A', text: '0.24', correct: false },
      { label: 'B', text: '0.50', correct: false },
      { label: 'C', text: '0.38', correct: true },
      { label: 'D', text: '0.80', correct: false }
    ]
  },
  {
    text: 'Si log₁₀(x) = 3, entonces x es igual a:',
    difficulty: 'easy',
    explanation: 'log₁₀(x) = 3 significa que 10³ = x, entonces x = 1000.',
    options: [
      { label: 'A', text: '30', correct: false },
      { label: 'B', text: '100', correct: false },
      { label: 'C', text: '1000', correct: true },
      { label: 'D', text: '10000', correct: false }
    ]
  },
  {
    text: 'En una progresión aritmética, el primer término es 5 y la razón es 3. ¿Cuál es el término número 20?',
    difficulty: 'medium',
    explanation: 'aₙ = a₁ + (n-1)d = 5 + (20-1)×3 = 5 + 57 = 62.',
    options: [
      { label: 'A', text: '60', correct: false },
      { label: 'B', text: '62', correct: true },
      { label: 'C', text: '65', correct: false },
      { label: 'D', text: '58', correct: false }
    ]
  },
  {
    text: 'La gráfica de y = -x² + 4x - 3 tiene su vértice en:',
    difficulty: 'hard',
    explanation: 'x del vértice = -b/(2a) = -4/(2×-1) = 2. y = -(2)² + 4(2) - 3 = -4 + 8 - 3 = 1. Vértice: (2, 1).',
    options: [
      { label: 'A', text: '(2, 1)', correct: true },
      { label: 'B', text: '(1, 2)', correct: false },
      { label: 'C', text: '(-2, -1)', correct: false },
      { label: 'D', text: '(4, -3)', correct: false }
    ]
  },
  {
    text: 'Un dado se lanza 2 veces. ¿Cuál es la probabilidad de obtener al menos un 6?',
    difficulty: 'medium',
    explanation: 'P(al menos un 6) = 1 - P(ningún 6) = 1 - (5/6)² = 1 - 25/36 = 11/36.',
    options: [
      { label: 'A', text: '1/6', correct: false },
      { label: 'B', text: '1/3', correct: false },
      { label: 'C', text: '11/36', correct: true },
      { label: 'D', text: '1/36', correct: false }
    ]
  }
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('⏳ Insertando preguntas de Matemáticas...');
    
    // Get math subject_id
    const subRes = await client.query("SELECT subject_id FROM subjects WHERE name = 'Matemáticas'");
    if (subRes.rows.length === 0) {
      console.error('❌ No se encontró la materia Matemáticas.');
      return;
    }
    const subjectId = subRes.rows[0].subject_id;
    let count = 0;

    for (const q of questions) {
      const qRes = await client.query(
        `INSERT INTO questions (subject_id, question_text, difficulty, explanation)
         VALUES ($1, $2, $3, $4) RETURNING question_id`,
        [subjectId, q.text, q.difficulty, q.explanation]
      );
      const qId = qRes.rows[0].question_id;

      for (const opt of q.options) {
        await client.query(
          `INSERT INTO answer_options (question_id, option_label, text, is_correct)
           VALUES ($1, $2, $3, $4)`,
          [qId, opt.label, opt.text, opt.correct]
        );
      }
      count++;
    }

    console.log(`✅ ${count} preguntas de Matemáticas insertadas con éxito.`);
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
