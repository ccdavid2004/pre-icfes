const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

const questions = [
  {
    text: 'La mitosis es un proceso de división celular cuyo resultado es:',
    difficulty: 'easy',
    explanation: 'La mitosis produce dos células hijas genéticamente idénticas a la célula madre, con el mismo número de cromosomas (diploides).',
    options: [
      { label: 'A', text: 'Cuatro células haploides diferentes', correct: false },
      { label: 'B', text: 'Dos células diploides genéticamente idénticas', correct: true },
      { label: 'C', text: 'Una célula con el doble de cromosomas', correct: false },
      { label: 'D', text: 'Dos células con la mitad de cromosomas', correct: false }
    ]
  },
  {
    text: 'Un cuerpo de 5 kg se mueve con una aceleración de 3 m/s². Según la segunda ley de Newton, la fuerza neta aplicada es:',
    difficulty: 'easy',
    explanation: 'F = m × a = 5 kg × 3 m/s² = 15 N. La segunda ley de Newton establece que la fuerza es igual a masa por aceleración.',
    options: [
      { label: 'A', text: '8 N', correct: false },
      { label: 'B', text: '15 N', correct: true },
      { label: 'C', text: '1.67 N', correct: false },
      { label: 'D', text: '2 N', correct: false }
    ]
  },
  {
    text: 'La tabla periódica organiza los elementos según su número atómico. Los elementos del grupo 18 se caracterizan por:',
    difficulty: 'medium',
    explanation: 'Los gases nobles (grupo 18) tienen su capa de valencia completa, lo que los hace extremadamente estables y poco reactivos.',
    options: [
      { label: 'A', text: 'Ser altamente reactivos con el agua', correct: false },
      { label: 'B', text: 'Tener su capa de valencia completa y ser poco reactivos', correct: true },
      { label: 'C', text: 'Ser todos metales pesados', correct: false },
      { label: 'D', text: 'Formar fácilmente compuestos iónicos', correct: false }
    ]
  },
  {
    text: 'En un ecosistema, si desaparece el principal depredador de una cadena alimenticia, lo más probable es que:',
    difficulty: 'medium',
    explanation: 'Sin depredadores, la población de herbívoros crece sin control, lo que lleva a un consumo excesivo de vegetación y un posterior desequilibrio ecológico.',
    options: [
      { label: 'A', text: 'Las presas disminuyan drásticamente', correct: false },
      { label: 'B', text: 'La población de presas aumente descontroladamente', correct: true },
      { label: 'C', text: 'No haya ningún cambio en el ecosistema', correct: false },
      { label: 'D', text: 'Los productores aumenten su población', correct: false }
    ]
  },
  {
    text: 'El pH de una solución es 2. Esto indica que la solución es:',
    difficulty: 'easy',
    explanation: 'La escala de pH va de 0 a 14. Valores menores a 7 son ácidos, 7 es neutro y mayores a 7 son básicos. pH 2 es fuertemente ácido.',
    options: [
      { label: 'A', text: 'Neutra', correct: false },
      { label: 'B', text: 'Básica', correct: false },
      { label: 'C', text: 'Fuertemente ácida', correct: true },
      { label: 'D', text: 'Ligeramente básica', correct: false }
    ]
  },
  {
    text: 'La fotosíntesis se diferencia de la respiración celular porque:',
    difficulty: 'medium',
    explanation: 'La fotosíntesis convierte CO₂ y agua en glucosa y O₂ usando energía solar. La respiración hace lo contrario: descompone glucosa con O₂ para liberar energía.',
    options: [
      { label: 'A', text: 'La fotosíntesis produce CO₂ y la respiración produce O₂', correct: false },
      { label: 'B', text: 'La fotosíntesis almacena energía y la respiración la libera', correct: true },
      { label: 'C', text: 'Ambas ocurren solo en células animales', correct: false },
      { label: 'D', text: 'La respiración solo ocurre de noche', correct: false }
    ]
  },
  {
    text: 'Un satélite orbita la Tierra sin caer porque:',
    difficulty: 'hard',
    explanation: 'El satélite cae continuamente hacia la Tierra por la gravedad, pero su velocidad tangencial es suficiente para que la curvatura de su caída coincida con la curvatura de la Tierra.',
    options: [
      { label: 'A', text: 'No hay gravedad en el espacio', correct: false },
      { label: 'B', text: 'Su velocidad tangencial compensa la caída gravitacional', correct: true },
      { label: 'C', text: 'Los motores del satélite lo mantienen en órbita', correct: false },
      { label: 'D', text: 'La atmósfera lo empuja hacia arriba', correct: false }
    ]
  },
  {
    text: 'En genética, si ambos padres son heterocigotos (Aa) para un rasgo dominante, la probabilidad de tener un hijo con fenotipo recesivo es:',
    difficulty: 'hard',
    explanation: 'Cruce Aa × Aa → AA, Aa, Aa, aa. Solo aa (1/4 = 25%) muestra el fenotipo recesivo.',
    options: [
      { label: 'A', text: '0%', correct: false },
      { label: 'B', text: '25%', correct: true },
      { label: 'C', text: '50%', correct: false },
      { label: 'D', text: '75%', correct: false }
    ]
  },
  {
    text: '¿Cuál de las siguientes es una reacción de neutralización?',
    difficulty: 'medium',
    explanation: 'Una reacción de neutralización ocurre entre un ácido y una base para producir sal y agua: HCl + NaOH → NaCl + H₂O.',
    options: [
      { label: 'A', text: 'Fe + O₂ → Fe₂O₃', correct: false },
      { label: 'B', text: 'HCl + NaOH → NaCl + H₂O', correct: true },
      { label: 'C', text: 'C + O₂ → CO₂', correct: false },
      { label: 'D', text: 'H₂O → H₂ + O₂', correct: false }
    ]
  },
  {
    text: 'La capa de ozono protege la Tierra de:',
    difficulty: 'easy',
    explanation: 'La capa de ozono (O₃) en la estratósfera absorbe la mayor parte de la radiación ultravioleta del sol, protegiendo la vida en la superficie.',
    options: [
      { label: 'A', text: 'Los meteoritos pequeños', correct: false },
      { label: 'B', text: 'La radiación ultravioleta del sol', correct: true },
      { label: 'C', text: 'Las tormentas solares magnéticas', correct: false },
      { label: 'D', text: 'La lluvia ácida', correct: false }
    ]
  }
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('⏳ Insertando preguntas de Ciencias Naturales...');
    const subRes = await client.query("SELECT subject_id FROM subjects WHERE name = 'Ciencias Naturales'");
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
    console.log(`✅ ${count} preguntas de Ciencias Naturales insertadas.`);
  } catch (err) { console.error('❌ Error:', err.message);
  } finally { client.release(); process.exit(0); }
}
seed();
