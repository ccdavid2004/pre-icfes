const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function migrate() {
  try {
    console.log('⏳ Creando infraestructura para el Plan de 60 Días...');

    // 1. Tabla de Planes de Estudio
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.study_plans (
        plan_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
        start_date DATE DEFAULT CURRENT_DATE,
        end_date DATE,
        target_score INTEGER DEFAULT 350,
        current_day INTEGER DEFAULT 1,
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Tabla de Tareas Diarias
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.daily_tasks (
        task_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        plan_id UUID REFERENCES public.study_plans(plan_id) ON DELETE CASCADE,
        day_number INTEGER NOT NULL,
        title VARCHAR(100) NOT NULL,
        description TEXT,
        type VARCHAR(20) CHECK (type IN ('quiz', 'lesson', 'review', 'challenge')),
        subject_id INTEGER REFERENCES public.subjects(subject_id),
        quantity INTEGER DEFAULT 10,
        is_completed BOOLEAN DEFAULT false,
        completed_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Tabla de Progreso y Rachas
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.user_daily_progress (
        progress_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES public.users(user_id) ON DELETE CASCADE,
        date DATE DEFAULT CURRENT_DATE,
        tasks_completed INTEGER DEFAULT 0,
        total_tasks INTEGER DEFAULT 0,
        streak_count INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, date)
      );
    `);

    console.log('✅ Tablas study_plans, daily_tasks y user_daily_progress creadas.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error en migración:', err);
    process.exit(1);
  }
}

migrate();
