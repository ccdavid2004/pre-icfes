const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function migrate() {
  try {
    console.log('⏳ Creando tablas de gamificación...');

    // Columnas xp y level en users
    await pool.query(`ALTER TABLE public.users ADD COLUMN IF NOT EXISTS xp INTEGER DEFAULT 0`);
    await pool.query(`ALTER TABLE public.users ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1`);
    console.log('✅ Columnas xp y level en users');

    // Tabla rewards
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.rewards (
        reward_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        description TEXT,
        type VARCHAR(30) DEFAULT 'cosmetic',
        icon TEXT,
        required_level INTEGER DEFAULT 1,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Tabla rewards creada');

    // Tabla user_rewards
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.user_rewards (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
        reward_id UUID REFERENCES public.rewards(reward_id) ON DELETE CASCADE,
        is_equipped BOOLEAN DEFAULT false,
        earned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, reward_id)
      );
    `);
    console.log('✅ Tabla user_rewards creada');

    // Tabla user_achievements
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.user_achievements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
        achievement_key VARCHAR(100) NOT NULL,
        achievement_label TEXT,
        achievement_icon TEXT,
        earned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, achievement_key)
      );
    `);
    console.log('✅ Tabla user_achievements creada');

    // Rewards de ejemplo para que el sistema tenga datos
    await pool.query(`
      INSERT INTO public.rewards (name, description, type, icon, required_level)
      VALUES 
        ('Estrella Principiante', 'Tu primera recompensa', 'cosmetic', '⭐', 1),
        ('Escudo de Bronce', 'Alcanzaste nivel 2', 'cosmetic', '🛡️', 2),
        ('Corona de Oro', 'Estudiante élite', 'aura', '👑', 5)
      ON CONFLICT DO NOTHING;
    `);
    console.log('✅ Rewards iniciales insertados');

    console.log('\n🚀 Migración de gamificación completa!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

migrate();