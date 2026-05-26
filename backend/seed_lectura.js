const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

const questions = [
  {
    text: '"El hombre es un animal político" afirmó Aristóteles. Con esta frase, el filósofo quiso decir que:',
    difficulty: 'medium',
    explanation: 'Aristóteles se refiere a que el ser humano, por naturaleza, necesita vivir en sociedad y participar en la vida pública para desarrollarse plenamente.',
    options: [
      { label: 'A', text: 'Los humanos deben participar en partidos políticos', correct: false },
      { label: 'B', text: 'El ser humano necesita vivir en comunidad por naturaleza', correct: true },
      { label: 'C', text: 'Los animales también tienen organización política', correct: false },
      { label: 'D', text: 'La política es una actividad exclusiva de los humanos educados', correct: false }
    ]
  },
  {
    text: 'En el verso "Volverán las oscuras golondrinas / en tu balcón sus nidos a colgar", la figura literaria predominante es:',
    difficulty: 'medium',
    explanation: 'El hipérbaton consiste en alterar el orden lógico de la oración. El orden normal sería: "Las oscuras golondrinas volverán a colgar sus nidos en tu balcón".',
    options: [
      { label: 'A', text: 'Metáfora', correct: false },
      { label: 'B', text: 'Hipérbole', correct: false },
      { label: 'C', text: 'Hipérbaton', correct: true },
      { label: 'D', text: 'Personificación', correct: false }
    ]
  },
  {
    text: 'Un editorial de periódico argumenta que "la educación virtual llegó para quedarse". ¿Cuál de las siguientes opciones debilita más este argumento?',
    difficulty: 'hard',
    explanation: 'Un contraargumento efectivo presenta evidencia que contradice directamente la tesis principal, mostrando que la virtualidad tiene limitaciones significativas.',
    options: [
      { label: 'A', text: 'Los profesores prefieren las clases presenciales', correct: false },
      { label: 'B', text: 'Estudios muestran que el 60% de estudiantes rurales no tiene acceso a internet estable', correct: true },
      { label: 'C', text: 'Las universidades han invertido en plataformas digitales', correct: false },
      { label: 'D', text: 'Algunos estudiantes aprenden mejor solos', correct: false }
    ]
  },
  {
    text: 'En un texto argumentativo, la función de un contraargumento es:',
    difficulty: 'easy',
    explanation: 'El contraargumento presenta una posición opuesta para luego refutarla, lo que fortalece la tesis del autor al mostrar que ha considerado otras perspectivas.',
    options: [
      { label: 'A', text: 'Contradecir completamente la tesis del autor', correct: false },
      { label: 'B', text: 'Presentar una objeción para luego refutarla y fortalecer la tesis', correct: true },
      { label: 'C', text: 'Confundir al lector con información adicional', correct: false },
      { label: 'D', text: 'Resumir las ideas principales del texto', correct: false }
    ]
  },
  {
    text: '"Cien años de soledad" de García Márquez pertenece al género del realismo mágico porque:',
    difficulty: 'medium',
    explanation: 'El realismo mágico se caracteriza por presentar elementos fantásticos o mágicos como parte natural de la realidad cotidiana, sin que los personajes se sorprendan.',
    options: [
      { label: 'A', text: 'Narra eventos históricos de Colombia de forma cronológica', correct: false },
      { label: 'B', text: 'Presenta elementos fantásticos como parte natural de la realidad cotidiana', correct: true },
      { label: 'C', text: 'Es una novela de ciencia ficción ambientada en el futuro', correct: false },
      { label: 'D', text: 'Describe la vida rural sin ningún elemento extraordinario', correct: false }
    ]
  },
  {
    text: 'Un texto dice: "La tasa de deforestación en el Amazonas aumentó un 34% en 2024". Este enunciado cumple una función:',
    difficulty: 'easy',
    explanation: 'Los datos estadísticos y cifras concretas cumplen una función informativa, pues presentan hechos verificables sin emitir juicios de valor.',
    options: [
      { label: 'A', text: 'Expresiva', correct: false },
      { label: 'B', text: 'Apelativa', correct: false },
      { label: 'C', text: 'Informativa', correct: true },
      { label: 'D', text: 'Poética', correct: false }
    ]
  },
  {
    text: 'En la oración "Si no llueve mañana, iremos al parque", la relación lógica entre las proposiciones es de tipo:',
    difficulty: 'medium',
    explanation: 'La estructura "Si... entonces..." establece una relación condicional donde el cumplimiento de una condición determina la ocurrencia de otra.',
    options: [
      { label: 'A', text: 'Causal', correct: false },
      { label: 'B', text: 'Condicional', correct: true },
      { label: 'C', text: 'Adversativa', correct: false },
      { label: 'D', text: 'Consecutiva', correct: false }
    ]
  },
  {
    text: '¿Cuál es la idea principal del siguiente fragmento? "Los océanos absorben el 30% del CO₂ producido por los humanos. Sin embargo, este proceso está acidificando el agua, amenazando la vida marina."',
    difficulty: 'medium',
    explanation: 'La idea principal conecta la absorción de CO₂ por los océanos con su consecuencia negativa: la acidificación que perjudica los ecosistemas marinos.',
    options: [
      { label: 'A', text: 'Los océanos son la principal fuente de oxígeno del planeta', correct: false },
      { label: 'B', text: 'La absorción de CO₂ por los océanos tiene consecuencias negativas para la vida marina', correct: true },
      { label: 'C', text: 'Los humanos producen demasiado CO₂', correct: false },
      { label: 'D', text: 'La vida marina está en peligro por la pesca excesiva', correct: false }
    ]
  },
  {
    text: 'La diferencia fundamental entre un texto expositivo y uno argumentativo es que:',
    difficulty: 'easy',
    explanation: 'El texto expositivo presenta información de manera objetiva, mientras que el argumentativo busca convencer al lector de una postura mediante razones y evidencias.',
    options: [
      { label: 'A', text: 'El expositivo es más largo que el argumentativo', correct: false },
      { label: 'B', text: 'El expositivo informa objetivamente y el argumentativo busca persuadir', correct: true },
      { label: 'C', text: 'El argumentativo usa datos y el expositivo no', correct: false },
      { label: 'D', text: 'No hay diferencia, ambos tienen la misma estructura', correct: false }
    ]
  },
  {
    text: 'En el enunciado "No es que no quiera no ir", la intención comunicativa del hablante es:',
    difficulty: 'hard',
    explanation: 'La triple negación se resuelve así: "no quiera no ir" = quiere ir; "No es que quiera ir" = en realidad no quiere ir. Es una forma indirecta de rechazar.',
    options: [
      { label: 'A', text: 'Afirmar que definitivamente quiere ir', correct: false },
      { label: 'B', text: 'Expresar que sí quiere ir pero de forma indirecta', correct: true },
      { label: 'C', text: 'Negar rotundamente que irá', correct: false },
      { label: 'D', text: 'Mostrar indiferencia ante la invitación', correct: false }
    ]
  }
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('⏳ Insertando preguntas de Lectura Crítica...');
    const subRes = await client.query("SELECT subject_id FROM subjects WHERE name = 'Lectura Crítica'");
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
    console.log(`✅ ${count} preguntas de Lectura Crítica insertadas.`);
  } catch (err) { console.error('❌ Error:', err.message);
  } finally { client.release(); process.exit(0); }
}
seed();
