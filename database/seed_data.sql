-- 1. SUBJECTS (IDs numéricos)
INSERT INTO subjects (subject_id, subject_name, color_hex) VALUES 
(1, 'Matemáticas', '#FFC107'),
(2, 'Lectura Crítica', '#F44336'),
(3, 'Ciencias Sociales', '#4CAF50'),
(4, 'Ciencias Naturales', '#2196F3'),
(5, 'Inglés', '#9C27B0')
ON CONFLICT (subject_id) DO NOTHING;

-- 2. DIFFICULTY LEVELS
INSERT INTO difficulty_levels (difficulty_id, level_name, level_order, description) VALUES
(1, 'Principiante', 1, 'Preguntas de comprensión y reconocimiento básico'),
(2, 'Medio', 2, 'Preguntas de aplicación y análisis'),
(3, 'Profesional', 3, 'Preguntas de síntesis, evaluación y razonamiento complejo')
ON CONFLICT (difficulty_id) DO NOTHING;

-- 3. QUESTION ORIGINS
INSERT INTO question_origins (origin_id, origin_name, description) VALUES
(1, 'ICFES Anterior', 'Pregunta tomada de pruebas ICFES oficiales de años anteriores'),
(2, 'Material Inédito', 'Pregunta creada exclusivamente para esta plataforma'),
(3, 'Simulacro Externo', 'Pregunta adaptada de simulacros de otras instituciones')
ON CONFLICT (origin_id) DO NOTHING;

-- 4. QUIZZES
INSERT INTO quizzes (quiz_id, subject_id, difficulty_id, title, description, time_limit_min, passing_score, is_published) VALUES 
('500631cf-1244-4023-b58f-4612b6df8003', 1, 2, 'Simulacro Express #1 - General', 'Breve cuestionario general para diagnóstico inicial', 10, 70.00, TRUE),
('2be8ca3e-92b0-4907-9ad9-9f57d7b44dbb', 1, 1, 'Mini-Reto de Matemáticas', 'Cuestionario rápido de matemáticas básicas', 5, 60.00, TRUE)
ON CONFLICT (quiz_id) DO NOTHING;

-- 5. QUESTIONS
-- Matemáticas (subject_id 1)
INSERT INTO questions (question_id, subject_id, difficulty_id, origin_id, question_text, explanation) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 1, 1, 2, 'En una tienda, el precio de un artículo es $x. Si se aplica un descuento del 20%, ¿cuál es la expresión que representa el precio final?', 'El precio final se calcula como 80% del original, es decir, 0.80x.'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 1, 2, 2, 'Si el radio de un círculo se duplica, ¿cuántas veces aumenta su área?', 'El área de un círculo es proporcional al cuadrado del radio, por lo que si el radio se duplica, el área aumenta 4 veces.')
ON CONFLICT (question_id) DO NOTHING;

-- Opciones para q1
INSERT INTO answer_options (question_id, option_label, option_text, is_correct) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'A', '0.20x', FALSE),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'B', 'x - 20', FALSE),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'C', '0.80x', TRUE),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'D', 'x + 0.20x', FALSE)
ON CONFLICT (question_id, option_label) DO NOTHING;

-- Opciones para q2
INSERT INTO answer_options (question_id, option_label, option_text, is_correct) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'A', '2 veces', FALSE),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'B', '4 veces', TRUE),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'C', '8 veces', FALSE),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'D', 'Permanece igual', FALSE)
ON CONFLICT (question_id, option_label) DO NOTHING;

-- 6. VINCULAR AL QUIZ
INSERT INTO quiz_questions (quiz_id, question_id, order_index, points) VALUES 
('500631cf-1244-4023-b58f-4612b6df8003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 1, 1.00),
('500631cf-1244-4023-b58f-4612b6df8003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 2, 1.00)
ON CONFLICT (quiz_id, question_id) DO NOTHING;
