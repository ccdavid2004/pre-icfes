-- =============================================================================
-- ICFES PREP APP — Esquema de Base de Datos PostgreSQL
-- Versión: 2.0 | Normalización: 3NF/4NF
-- Soporta: SSO Google/Apple, Login local, Recuperación de contraseña,
--          Pausa/Reanudación de simulacros, Revisión de errores,
--          Origen de preguntas, Dashboard de progreso.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- =============================================================================
-- 1. TABLA: roles
--    Catálogo de roles: student, teacher, admin.
-- =============================================================================
CREATE TABLE roles (
    role_id     SMALLINT    PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    role_name   VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO roles (role_name, description) VALUES
    ('student', 'Estudiante que realiza pruebas ICFES'),
    ('teacher', 'Docente que crea y gestiona cuestionarios'),
    ('admin',   'Administrador del sistema con acceso total');

-- =============================================================================
-- 2. TABLA: users
--    Datos base del usuario. No almacena contraseña aquí (ver user_auth_methods).
--    grade_level: grado escolar (6 a 11).
-- =============================================================================
CREATE TABLE users (
    user_id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id         SMALLINT    NOT NULL REFERENCES roles(role_id) ON DELETE RESTRICT,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    email           CITEXT      NOT NULL UNIQUE,
    avatar_url      TEXT,
    grade_level     SMALLINT    CHECK (grade_level BETWEEN 6 AND 11),
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role  ON users(role_id);

-- =============================================================================
-- 3. TABLA: auth_providers
--    Catálogo de proveedores de autenticación disponibles.
--    Separado para no hardcodear strings ('google', 'apple', 'local').
-- =============================================================================
CREATE TABLE auth_providers (
    provider_id     SMALLINT    PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    provider_name   VARCHAR(50) NOT NULL UNIQUE,  -- 'local', 'google', 'apple'
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE
);

INSERT INTO auth_providers (provider_name) VALUES
    ('local'),   -- Correo + contraseña
    ('google'),  -- SSO Google
    ('apple');   -- SSO Apple

-- =============================================================================
-- 4. TABLA: user_auth_methods
--    Un usuario puede tener múltiples métodos de autenticación (local + Google).
--    Para 'local': password_hash contiene el hash bcrypt.
--    Para SSO: provider_user_id contiene el UID del proveedor externo.
--    (4NF: separa los métodos de auth del perfil del usuario)
-- =============================================================================
CREATE TABLE user_auth_methods (
    auth_method_id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    provider_id         SMALLINT    NOT NULL REFERENCES auth_providers(provider_id) ON DELETE RESTRICT,
    provider_user_id    TEXT,       -- UID externo (Google sub, Apple sub). NULL para 'local'.
    password_hash       TEXT,       -- Solo para provider 'local'. NULL para SSO.
    is_primary          BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Un usuario no puede tener dos métodos del mismo proveedor
    CONSTRAINT uq_user_provider UNIQUE (user_id, provider_id),
    -- Para SSO: el provider_user_id es único por proveedor
    CONSTRAINT uq_provider_external_id UNIQUE (provider_id, provider_user_id),
    -- Constraint de integridad: local requiere password_hash; SSO requiere provider_user_id
    CONSTRAINT chk_auth_method_consistency CHECK (
        (provider_id = 1 AND password_hash IS NOT NULL AND provider_user_id IS NULL)
        OR
        (provider_id <> 1 AND provider_user_id IS NOT NULL AND password_hash IS NULL)
    )
);

CREATE INDEX idx_auth_methods_user     ON user_auth_methods(user_id);
CREATE INDEX idx_auth_methods_provider ON user_auth_methods(provider_id, provider_user_id);

-- =============================================================================
-- 5. TABLA: password_reset_tokens
--    Tokens de un solo uso para recuperación de contraseña.
--    El token se invalida tras ser usado o al expirar.
-- =============================================================================
CREATE TABLE password_reset_tokens (
    token_id    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_hash  TEXT        NOT NULL UNIQUE,  -- Hash del token enviado por email (no almacenar en plano)
    expires_at  TIMESTAMPTZ NOT NULL,
    used_at     TIMESTAMPTZ,                  -- NULL = no usado aún
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reset_tokens_user    ON password_reset_tokens(user_id);
CREATE INDEX idx_reset_tokens_expires ON password_reset_tokens(expires_at);

-- =============================================================================
-- 6. TABLA: subjects
--    Catálogo de materias ICFES.
-- =============================================================================
CREATE TABLE subjects (
    subject_id      SMALLINT    PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    subject_name    VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT,
    icon_name       VARCHAR(100),  -- Nombre del icono (Ionicons, MaterialIcons, etc.)
    color_hex       VARCHAR(7),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO subjects (subject_name, description, icon_name, color_hex) VALUES
    ('Matemáticas',        'Álgebra, geometría, estadística y cálculo.',           'calculator',      '#4361EE'),
    ('Lectura Crítica',    'Comprensión lectora y análisis de textos.',             'book-open',       '#F72585'),
    ('Ciencias Sociales',  'Historia, geografía, constitución y economía.',         'globe',           '#7209B7'),
    ('Ciencias Naturales', 'Biología, química y física básica.',                   'flask',           '#3A86FF'),
    ('Inglés',             'Comprensión de lectura y gramática en inglés.',         'language',        '#06D6A0');

-- =============================================================================
-- 7. TABLA: difficulty_levels
--    Niveles de dificultad de los cuestionarios.
--    'Principiante', 'Medio', 'Profesional' (según los nuevos requerimientos).
-- =============================================================================
CREATE TABLE difficulty_levels (
    difficulty_id   SMALLINT    PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    level_name      VARCHAR(50) NOT NULL UNIQUE,
    level_order     SMALLINT    NOT NULL UNIQUE,
    description     TEXT
);

INSERT INTO difficulty_levels (level_name, level_order, description) VALUES
    ('Principiante', 1, 'Preguntas de comprensión y reconocimiento básico'),
    ('Medio',        2, 'Preguntas de aplicación y análisis'),
    ('Profesional',  3, 'Preguntas de síntesis, evaluación y razonamiento complejo');

-- =============================================================================
-- 8. TABLA: question_origins
--    Etiqueta del origen de cada pregunta.
--    Requerimiento: "Pruebas ICFES Anteriores" vs "Material Creado/Inédito".
--    Tabla independiente para extensión futura (ej: "SABER 11", "Simulacro OFB").
-- =============================================================================
CREATE TABLE question_origins (
    origin_id       SMALLINT    PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    origin_name     VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT
);

INSERT INTO question_origins (origin_name, description) VALUES
    ('ICFES Anterior', 'Pregunta tomada de pruebas ICFES oficiales de años anteriores'),
    ('Material Inédito', 'Pregunta creada exclusivamente para esta plataforma'),
    ('Simulacro Externo', 'Pregunta adaptada de simulacros de otras instituciones');

-- =============================================================================
-- 9. TABLA: questions
--    Banco de preguntas reutilizable e independiente de cuestionarios.
--    Incluye: materia, dificultad, origen y soporte para imagen.
-- =============================================================================
CREATE TABLE questions (
    question_id     UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id      SMALLINT    NOT NULL REFERENCES subjects(subject_id) ON DELETE RESTRICT,
    difficulty_id   SMALLINT    NOT NULL REFERENCES difficulty_levels(difficulty_id) ON DELETE RESTRICT,
    origin_id       SMALLINT    NOT NULL REFERENCES question_origins(origin_id) ON DELETE RESTRICT,
    created_by      UUID        REFERENCES users(user_id) ON DELETE SET NULL,
    question_text   TEXT        NOT NULL,
    explanation     TEXT,           -- Retroalimentación que se muestra al revisar errores
    image_url       TEXT,           -- Soporte para enunciados con imagen
    source_year     SMALLINT,       -- Año de la prueba ICFES de origen (NULL si es inédita)
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_questions_subject    ON questions(subject_id);
CREATE INDEX idx_questions_difficulty ON questions(difficulty_id);
CREATE INDEX idx_questions_origin     ON questions(origin_id);

-- =============================================================================
-- 10. TABLA: answer_options
--     Opciones A, B, C, D de cada pregunta.
--     Tabla propia para evitar columnas repetidas (viola 1NF).
-- =============================================================================
CREATE TABLE answer_options (
    option_id       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id     UUID        NOT NULL REFERENCES questions(question_id) ON DELETE CASCADE,
    option_label    CHAR(1)     NOT NULL CHECK (option_label IN ('A', 'B', 'C', 'D')),
    option_text     TEXT        NOT NULL,
    is_correct      BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_question_option UNIQUE (question_id, option_label)
);

CREATE INDEX idx_answer_options_question ON answer_options(question_id);

-- Trigger: Solo una opción correcta por pregunta
CREATE OR REPLACE FUNCTION enforce_single_correct_answer()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_correct = TRUE THEN
        IF EXISTS (
            SELECT 1 FROM answer_options
            WHERE question_id = NEW.question_id
              AND is_correct = TRUE
              AND option_id <> NEW.option_id
        ) THEN
            RAISE EXCEPTION 'La pregunta % ya tiene una respuesta correcta asignada.', NEW.question_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_single_correct_answer
    BEFORE INSERT OR UPDATE ON answer_options
    FOR EACH ROW EXECUTE FUNCTION enforce_single_correct_answer();

-- =============================================================================
-- 11. TABLA: quizzes
--     Un cuestionario tiene materia, dificultad, tiempo límite y estado.
--     'is_published' controla si está visible para estudiantes.
-- =============================================================================
CREATE TABLE quizzes (
    quiz_id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id      SMALLINT    NOT NULL REFERENCES subjects(subject_id) ON DELETE RESTRICT,
    difficulty_id   SMALLINT    NOT NULL REFERENCES difficulty_levels(difficulty_id) ON DELETE RESTRICT,
    created_by      UUID        REFERENCES users(user_id) ON DELETE SET NULL,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    time_limit_min  SMALLINT    CHECK (time_limit_min > 0),   -- NULL = sin límite de tiempo
    passing_score   NUMERIC(5,2) CHECK (passing_score BETWEEN 0 AND 100),
    is_published    BOOLEAN     NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quizzes_subject    ON quizzes(subject_id);
CREATE INDEX idx_quizzes_difficulty ON quizzes(difficulty_id);
CREATE INDEX idx_quizzes_published  ON quizzes(is_published);

-- =============================================================================
-- 12. TABLA: quiz_questions
--     Relación M:M entre quizzes y questions.
--     Una pregunta puede estar en múltiples cuestionarios (banco reutilizable).
--     order_index define el orden de presentación al estudiante.
-- =============================================================================
CREATE TABLE quiz_questions (
    quiz_id         UUID        NOT NULL REFERENCES quizzes(quiz_id) ON DELETE CASCADE,
    question_id     UUID        NOT NULL REFERENCES questions(question_id) ON DELETE RESTRICT,
    order_index     SMALLINT    NOT NULL CHECK (order_index > 0),
    points          NUMERIC(5,2) NOT NULL DEFAULT 1.00 CHECK (points > 0),

    PRIMARY KEY (quiz_id, question_id),
    CONSTRAINT uq_quiz_order UNIQUE (quiz_id, order_index)
);

CREATE INDEX idx_quiz_questions_question ON quiz_questions(question_id);

-- =============================================================================
-- 13. TABLA: quiz_attempts
--     Sesión de un estudiante sobre un cuestionario.
--
--     MODELADO DE "PAUSADO":
--     El campo 'status' puede ser:
--       - 'in_progress' : Activo en este momento.
--       - 'paused'      : El usuario cerró la app o pulsó "Pausar".
--                         Las respuestas ya dadas están en attempt_answers.
--                         Al reanudar, el frontend consulta attempt_answers para
--                         saber desde qué pregunta continuar (last_question_index).
--       - 'completed'   : Finalizado con puntaje calculado.
--       - 'abandoned'   : Expiró el tiempo o el usuario descartó la prueba.
--
--     'last_question_index' guarda el índice de la ÚLTIMA PREGUNTA VISTA
--     para que al reanudar el frontend salte exactamente a esa posición.
--
--     'time_remaining_sec' guarda los segundos restantes del temporizador
--     en el momento en que se pausó, para reanudar con el tiempo correcto.
-- =============================================================================
CREATE TABLE quiz_attempts (
    attempt_id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id             UUID        NOT NULL REFERENCES quizzes(quiz_id) ON DELETE RESTRICT,
    user_id             UUID        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    status              VARCHAR(20) NOT NULL DEFAULT 'in_progress'
                        CHECK (status IN ('in_progress', 'paused', 'completed', 'abandoned')),
    last_question_index SMALLINT    NOT NULL DEFAULT 1,  -- Posición al pausar (para reanudar)
    time_remaining_sec  INTEGER,                          -- Segundos restantes al pausar
    score               NUMERIC(5,2) CHECK (score BETWEEN 0 AND 100),
    total_points        NUMERIC(8,2),
    earned_points       NUMERIC(8,2),
    correct_count       INTEGER,
    incorrect_count     INTEGER,
    unanswered_count    INTEGER,
    started_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paused_at           TIMESTAMPTZ,    -- Última vez que se pausó
    finished_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_attempts_user   ON quiz_attempts(user_id);
CREATE INDEX idx_attempts_quiz   ON quiz_attempts(quiz_id);
CREATE INDEX idx_attempts_status ON quiz_attempts(status);
-- Índice compuesto para consulta "intentos pausados de un usuario"
CREATE INDEX idx_attempts_user_status ON quiz_attempts(user_id, status);

-- =============================================================================
-- 14. TABLA: attempt_answers
--     Respuesta individual por pregunta dentro de un intento.
--
--     MODELADO DE "REVISIÓN DE ERRORES":
--     - 'selected_option_id' → La opción que EL ESTUDIANTE eligió (puede ser NULL si
--       no respondió y el quiz fue enviado/abandonado con preguntas sin contestar).
--     - 'correct_option_id'  → COPIA DESNORMALIZADA de la respuesta correcta en el
--       momento del intento. Se copia al guardar para proteger el historial si la
--       pregunta cambia en el futuro. CLAVE para mostrar "la correcta era X".
--     - 'is_correct'         → TRUE/FALSE calculado al momento de responder o al
--       finalizar. NULL si la pregunta quedó sin responder.
--
--     Esta tabla se escribe INCREMETALMENTE:
--       - Cada vez que el usuario responde una pregunta (aunque no haya terminado).
--       - Al PAUSAR: el backend upsert las respuestas ya dadas.
--       - Al REANUDAR: el frontend lee qué preguntas ya están en esta tabla.
-- =============================================================================
CREATE TABLE attempt_answers (
    answer_id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id          UUID        NOT NULL REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
    question_id         UUID        NOT NULL REFERENCES questions(question_id) ON DELETE RESTRICT,
    selected_option_id  UUID        REFERENCES answer_options(option_id) ON DELETE SET NULL,
    correct_option_id   UUID        NOT NULL REFERENCES answer_options(option_id) ON DELETE RESTRICT, -- Copia histórica
    is_correct          BOOLEAN,    -- NULL = sin responder, TRUE/FALSE = evaluado
    points_earned       NUMERIC(5,2) NOT NULL DEFAULT 0,
    answered_at         TIMESTAMPTZ, -- NULL si no se respondió (pregunta omitida)

    CONSTRAINT uq_attempt_question UNIQUE (attempt_id, question_id)
);

CREATE INDEX idx_attempt_answers_attempt  ON attempt_answers(attempt_id);
CREATE INDEX idx_attempt_answers_question ON attempt_answers(question_id);
-- Índice para consulta "preguntas incorrectas de un intento"
CREATE INDEX idx_attempt_answers_incorrect ON attempt_answers(attempt_id, is_correct)
    WHERE is_correct = FALSE;

-- =============================================================================
-- 15. TABLA: student_subject_stats
--     Caché de estadísticas por estudiante/materia para el Dashboard.
--     Se actualiza al completar cada intento (trigger o llamada al backend).
--     Evita recalcular AVG/SUM en tiempo real con JOINs costosos.
-- =============================================================================
CREATE TABLE student_subject_stats (
    stat_id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    subject_id          SMALLINT    NOT NULL REFERENCES subjects(subject_id) ON DELETE RESTRICT,
    total_attempts      INTEGER     NOT NULL DEFAULT 0,
    total_questions     INTEGER     NOT NULL DEFAULT 0,
    correct_answers     INTEGER     NOT NULL DEFAULT 0,
    average_score       NUMERIC(5,2) NOT NULL DEFAULT 0,
    best_score          NUMERIC(5,2) NOT NULL DEFAULT 0,
    last_attempt_at     TIMESTAMPTZ,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_user_subject_stats UNIQUE (user_id, subject_id)
);

CREATE INDEX idx_stats_user    ON student_subject_stats(user_id);
CREATE INDEX idx_stats_subject ON student_subject_stats(subject_id);

-- =============================================================================
-- 16. FUNCIÓN Y TRIGGERS: updated_at automático
-- =============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_auth_methods_updated_at
    BEFORE UPDATE ON user_auth_methods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_questions_updated_at
    BEFORE UPDATE ON questions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_quizzes_updated_at
    BEFORE UPDATE ON quizzes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_stats_updated_at
    BEFORE UPDATE ON student_subject_stats FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- 17. VISTAS útiles para el Backend
-- =============================================================================

-- Vista: Quiz con materia, dificultad y conteo de preguntas
CREATE VIEW v_quiz_summary AS
SELECT
    q.quiz_id,
    q.title,
    q.description,
    q.time_limit_min,
    q.passing_score,
    q.is_published,
    s.subject_id,
    s.subject_name,
    s.color_hex,
    d.level_name       AS difficulty,
    d.difficulty_id,
    COUNT(qq.question_id) AS total_questions,
    u.first_name || ' ' || u.last_name AS created_by_name,
    q.created_at
FROM quizzes q
JOIN subjects s          ON q.subject_id = s.subject_id
JOIN difficulty_levels d ON q.difficulty_id = d.difficulty_id
LEFT JOIN quiz_questions qq ON q.quiz_id = qq.quiz_id
LEFT JOIN users u        ON q.created_by = u.user_id
GROUP BY q.quiz_id, s.subject_id, d.difficulty_id, u.user_id;

-- Vista: Preguntas con opciones, dificultad y origen (sin revelar la correcta — para el frontend)
CREATE VIEW v_question_public AS
SELECT
    q.question_id,
    q.question_text,
    q.image_url,
    q.source_year,
    s.subject_name,
    d.level_name   AS difficulty,
    o.origin_name  AS origin,
    ao.option_id,
    ao.option_label,
    ao.option_text
    -- NOTA: is_correct NO se expone aquí; el backend lo usa internamente
FROM questions q
JOIN subjects          s  ON q.subject_id    = s.subject_id
JOIN difficulty_levels d  ON q.difficulty_id = d.difficulty_id
JOIN question_origins  o  ON q.origin_id     = o.origin_id
JOIN answer_options    ao ON q.question_id   = ao.question_id
WHERE q.is_active = TRUE
ORDER BY q.question_id, ao.option_label;

-- Vista: Historial completo de intentos (para el Dashboard del estudiante)
CREATE VIEW v_student_attempt_history AS
SELECT
    qa.attempt_id,
    qa.user_id,
    u.first_name || ' ' || u.last_name AS student_name,
    qz.quiz_id,
    qz.title           AS quiz_title,
    s.subject_name,
    s.color_hex,
    d.level_name       AS difficulty,
    qa.score,
    qa.correct_count,
    qa.incorrect_count,
    qa.unanswered_count,
    qa.status,
    qa.last_question_index,
    qa.started_at,
    qa.paused_at,
    qa.finished_at,
    CASE
        WHEN qa.finished_at IS NOT NULL
        THEN EXTRACT(EPOCH FROM (qa.finished_at - qa.started_at)) / 60
        ELSE NULL
    END AS duration_minutes
FROM quiz_attempts qa
JOIN users              u  ON qa.user_id = u.user_id
JOIN quizzes            qz ON qa.quiz_id = qz.quiz_id
JOIN subjects           s  ON qz.subject_id = s.subject_id
JOIN difficulty_levels  d  ON qz.difficulty_id = d.difficulty_id;

-- Vista: Detalle de errores de un intento (para "Revisión de Errores")
-- Muestra: la pregunta, lo que eligió el usuario, cuál era la correcta y la explicación.
CREATE VIEW v_attempt_error_review AS
SELECT
    aa.attempt_id,
    aa.question_id,
    q.question_text,
    q.explanation,
    q.image_url,
    s.subject_name,
    o.origin_name          AS origin,
    -- Lo que eligió el estudiante
    sel.option_label       AS selected_label,
    sel.option_text        AS selected_text,
    -- La respuesta correcta
    cor.option_label       AS correct_label,
    cor.option_text        AS correct_text,
    aa.is_correct,
    aa.points_earned,
    aa.answered_at
FROM attempt_answers aa
JOIN questions         q   ON aa.question_id        = q.question_id
JOIN subjects          s   ON q.subject_id           = s.subject_id
JOIN question_origins  o   ON q.origin_id            = o.origin_id
LEFT JOIN answer_options sel ON aa.selected_option_id = sel.option_id
JOIN answer_options    cor ON aa.correct_option_id   = cor.option_id
WHERE aa.is_correct = FALSE OR aa.selected_option_id IS NULL;

-- =============================================================================
-- FIN DEL ESQUEMA v2.0
-- =============================================================================
