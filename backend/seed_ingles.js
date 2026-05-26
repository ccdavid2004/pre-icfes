const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

const questions = [
  {
    text: 'Choose the correct option: "She _____ to the gym every morning before work."',
    difficulty: 'easy',
    explanation: 'Se usa "goes" porque es tercera persona del singular en presente simple. El verbo "go" se conjuga como "goes" con he/she/it.',
    options: [
      { label: 'A', text: 'go', correct: false },
      { label: 'B', text: 'goes', correct: true },
      { label: 'C', text: 'going', correct: false },
      { label: 'D', text: 'gone', correct: false }
    ]
  },
  {
    text: 'Read: "Despite the heavy rain, the team decided to continue the match." The word "despite" indicates:',
    difficulty: 'medium',
    explanation: '"Despite" is a preposition that introduces a contrast or concession, meaning "in spite of" or "although".',
    options: [
      { label: 'A', text: 'A cause-effect relationship', correct: false },
      { label: 'B', text: 'A contrast or concession', correct: true },
      { label: 'C', text: 'A temporal sequence', correct: false },
      { label: 'D', text: 'An addition of ideas', correct: false }
    ]
  },
  {
    text: 'Choose the correct sentence:',
    difficulty: 'medium',
    explanation: '"If I had studied more, I would have passed" is the correct third conditional structure (If + past perfect, would have + past participle).',
    options: [
      { label: 'A', text: 'If I would study more, I passed the exam', correct: false },
      { label: 'B', text: 'If I had studied more, I would have passed the exam', correct: true },
      { label: 'C', text: 'If I studied more, I would passed the exam', correct: false },
      { label: 'D', text: 'If I have studied more, I will pass the exam', correct: false }
    ]
  },
  {
    text: '"The manager asked us _____ the report by Friday." Choose the correct option:',
    difficulty: 'medium',
    explanation: 'After "asked someone," we use "to + infinitive" for reported speech requests.',
    options: [
      { label: 'A', text: 'finish', correct: false },
      { label: 'B', text: 'finishing', correct: false },
      { label: 'C', text: 'to finish', correct: true },
      { label: 'D', text: 'finished', correct: false }
    ]
  },
  {
    text: 'What does the idiom "break the ice" mean?',
    difficulty: 'easy',
    explanation: '"Break the ice" means to do or say something to relieve tension or get conversation started in an awkward social situation.',
    options: [
      { label: 'A', text: 'To literally break frozen water', correct: false },
      { label: 'B', text: 'To make people feel more comfortable in a social situation', correct: true },
      { label: 'C', text: 'To end a friendship abruptly', correct: false },
      { label: 'D', text: 'To cool down after an argument', correct: false }
    ]
  },
  {
    text: '"By the time we arrived, the movie _____ already _____." Choose the correct option:',
    difficulty: 'hard',
    explanation: '"By the time" + past simple requires past perfect in the main clause to show an action completed before another past action.',
    options: [
      { label: 'A', text: 'has / started', correct: false },
      { label: 'B', text: 'had / started', correct: true },
      { label: 'C', text: 'was / starting', correct: false },
      { label: 'D', text: 'have / started', correct: false }
    ]
  },
  {
    text: 'Choose the correct passive voice: "Someone stole my bicycle yesterday."',
    difficulty: 'medium',
    explanation: 'Passive voice in past simple: subject + was/were + past participle. "My bicycle was stolen yesterday."',
    options: [
      { label: 'A', text: 'My bicycle is stolen yesterday', correct: false },
      { label: 'B', text: 'My bicycle was stolen yesterday', correct: true },
      { label: 'C', text: 'My bicycle has been stolen yesterday', correct: false },
      { label: 'D', text: 'My bicycle were stolen yesterday', correct: false }
    ]
  },
  {
    text: 'Read: "Climate change affects not only polar bears but also coral reefs." The connector "not only... but also" expresses:',
    difficulty: 'easy',
    explanation: '"Not only... but also" is a correlative conjunction used to add emphasis when listing two related things.',
    options: [
      { label: 'A', text: 'Contrast', correct: false },
      { label: 'B', text: 'Addition with emphasis', correct: true },
      { label: 'C', text: 'A condition', correct: false },
      { label: 'D', text: 'A time sequence', correct: false }
    ]
  },
  {
    text: '"I wish I _____ speak French fluently." Choose the correct option:',
    difficulty: 'hard',
    explanation: 'After "I wish" for present unreal situations, we use past simple. "Could" is the past of "can" and expresses an unreal ability.',
    options: [
      { label: 'A', text: 'can', correct: false },
      { label: 'B', text: 'could', correct: true },
      { label: 'C', text: 'will', correct: false },
      { label: 'D', text: 'would', correct: false }
    ]
  },
  {
    text: 'Which word best completes: "The presentation was so _____ that half the audience fell asleep."',
    difficulty: 'easy',
    explanation: 'We use "-ing" adjectives (boring) to describe the thing that causes the feeling, and "-ed" adjectives (bored) to describe the person experiencing it.',
    options: [
      { label: 'A', text: 'bored', correct: false },
      { label: 'B', text: 'boring', correct: true },
      { label: 'C', text: 'bore', correct: false },
      { label: 'D', text: 'boringly', correct: false }
    ]
  }
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('⏳ Insertando preguntas de Inglés...');
    const subRes = await client.query("SELECT subject_id FROM subjects WHERE name = 'Inglés'");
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
    console.log(`✅ ${count} preguntas de Inglés insertadas.`);
  } catch (err) { console.error('❌ Error:', err.message);
  } finally { client.release(); process.exit(0); }
}
seed();
