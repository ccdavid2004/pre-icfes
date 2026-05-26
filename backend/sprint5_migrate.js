require('dotenv').config();
const { Client } = require('pg');

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  console.log('Connected to DB...');

  await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_done BOOLEAN DEFAULT FALSE');
  await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS weekly_goal INT DEFAULT 5');
  await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS target_score INT DEFAULT 400');
  console.log('✅ users columns added');

  await client.query(`
    CREATE TABLE IF NOT EXISTS user_goals (
      goal_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
      target_score INT NOT NULL DEFAULT 400,
      daily_hours NUMERIC(3,1) DEFAULT 1.5,
      exam_date DATE,
      weak_subjects TEXT[],
      strong_subjects TEXT[],
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id)
    )
  `);
  console.log('✅ user_goals table created');

  await client.query(`
    CREATE TABLE IF NOT EXISTS user_xp (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
      total_xp INT DEFAULT 0,
      current_level INT DEFAULT 1,
      streak_days INT DEFAULT 0,
      last_active_date DATE DEFAULT CURRENT_DATE,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id)
    )
  `);
  console.log('✅ user_xp table created');

  await client.query(`
    CREATE TABLE IF NOT EXISTS user_badges (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
      badge_key TEXT NOT NULL,
      badge_label TEXT,
      badge_icon TEXT,
      earned_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, badge_key)
    )
  `);
  console.log('✅ user_badges table created');

  await client.query(`
    CREATE TABLE IF NOT EXISTS daily_challenges (
      challenge_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      subject_name TEXT,
      task_type TEXT CHECK (task_type IN ('quiz', 'review', 'diagnostic', 'practice')),
      title TEXT NOT NULL,
      description TEXT,
      xp_reward INT DEFAULT 50,
      completed BOOLEAN DEFAULT FALSE,
      completed_at TIMESTAMPTZ,
      UNIQUE(user_id, date, task_type, subject_name)
    )
  `);
  console.log('✅ daily_challenges table created');

  console.log('\n🚀 Sprint 5 DB migrations complete!');
  await client.end();
}

run().catch(e => { console.error('❌ Error:', e.message); process.exit(1); });
