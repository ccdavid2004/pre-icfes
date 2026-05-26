-- =============================================================================
-- MIGRATION: Crear tablas faltantes para planes de estudio y metas de usuarios
-- Versión: 1.0 | Fecha: 2026-05-21
-- =============================================================================

-- =============================================================================
-- TABLA: user_goals
-- Almacena el estado del diagnóstico y metas adaptativas del usuario
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_goals (
    goal_id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID        NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
    diagnostic_completed BOOLEAN    NOT NULL DEFAULT FALSE,
    diagnosed_subjects  TEXT[]      NOT NULL DEFAULT '{}',  -- Array de nombres de materia
    baseline_score      NUMERIC(5,2) NOT NULL DEFAULT 0,    -- Puntaje inicial en escala 0-500
    adaptive_profile    JSONB,                               -- Perfil adaptativo con patrones y análisis
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_goals_user ON user_goals(user_id);
CREATE INDEX idx_user_goals_diagnostic ON user_goals(diagnostic_completed);

-- =============================================================================
-- TABLA: study_plans
-- Plan de 60 días generado automáticamente tras completar diagnóstico
-- =============================================================================
CREATE TABLE IF NOT EXISTS study_plans (
    plan_id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    target_score        INTEGER     NOT NULL DEFAULT 400,  -- Meta de puntaje
    current_day         SMALLINT    NOT NULL DEFAULT 1,    -- Día actual del plan
    status              VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'abandoned')),
    start_date          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_date            TIMESTAMPTZ NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_study_plans_user ON study_plans(user_id);
CREATE INDEX idx_study_plans_status ON study_plans(status);

-- =============================================================================
-- TABLA: daily_tasks
-- Tareas diarias/misiones que se generan para cada día del plan
-- =============================================================================
CREATE TABLE IF NOT EXISTS daily_tasks (
    task_id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id             UUID        NOT NULL REFERENCES study_plans(plan_id) ON DELETE CASCADE,
    day_number          SMALLINT    NOT NULL CHECK (day_number BETWEEN 1 AND 60),
    title               VARCHAR(255) NOT NULL,
    description         TEXT,
    type                VARCHAR(50) NOT NULL DEFAULT 'quiz' CHECK (type IN ('quiz', 'review', 'reflection')),
    subject_id          SMALLINT    REFERENCES subjects(subject_id) ON DELETE SET NULL,
    quantity            INTEGER     NOT NULL DEFAULT 10,   -- Cantidad de preguntas o items
    status              VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
    completed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_daily_tasks_plan ON daily_tasks(plan_id);
CREATE INDEX idx_daily_tasks_day ON daily_tasks(plan_id, day_number);
CREATE INDEX idx_daily_tasks_status ON daily_tasks(status);

-- =============================================================================
-- TRIGGER: Actualizar updated_at en user_goals
-- =============================================================================
CREATE TRIGGER trg_user_goals_updated_at
    BEFORE UPDATE ON user_goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- TRIGGER: Actualizar updated_at en study_plans
-- =============================================================================
CREATE TRIGGER trg_study_plans_updated_at
    BEFORE UPDATE ON study_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- TRIGGER: Actualizar updated_at en daily_tasks
-- =============================================================================
CREATE TRIGGER trg_daily_tasks_updated_at
    BEFORE UPDATE ON daily_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
