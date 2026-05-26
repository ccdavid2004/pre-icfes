import api from './api';

export interface QuizSummary {
  quiz_id: string;
  title: string;
  description: string;
  time_limit_min: number;
  passing_score: number;
  subject_id: number;
  subject_name: string;
  color_hex: string;
  difficulty: string;
  difficulty_id: number;
  total_questions: number;
  created_by_name: string;
}

export interface Question {
  question_id: string;
  question_text: string;
  image_url: string | null;
  source_year: number | null;
  subject_name: string;
  difficulty: string;
  origin: string;
  options: {
    option_id: string;
    option_label: string;
    option_text: string;
  }[];
}

export const quizService = {
  /**
   * Obtiene la lista de cuestionarios disponibles.
   */
  async getQuizzes() {
    const { data } = await api.get('/quiz/list');
    return data.data as QuizSummary[];
  },

  /**
   * Obtiene un cuestionario específico por ID.
   */
  async getQuizById(quizId: string) {
    const { data } = await api.get(`/quiz/${quizId}`);
    return data.data as QuizSummary;
  },

  /**
   * Obtiene las preguntas preservando el order_index.
   */
  async getQuizQuestions(quizId: string) {
    const { data } = await api.get(`/quiz/${quizId}/questions`);
    return data.data as Question[];
  },

  /**
   * Inicia un nuevo intento de cuestionario.
   */
  async startAttempt(quizId: string) {
    const { data } = await api.post('/quiz/start', { quizId });
    return data.data;
  },

  /**
   * Guarda una respuesta.
   */
  async saveAnswer(attemptId: string, questionId: string, selectedOptionId: string) {
    const { data } = await api.post('/quiz/answer', {
      attemptId,
      questionId,
      selectedOptionId,
    });
    return data.data;
  },

  /**
   * Finaliza el intento y actualiza estadísticas.
   */
  async finishAttempt(attemptId: string) {
    const { data } = await api.post('/quiz/finish', { attemptId });
    return data.data;
  },

  /**
   * Obtiene los resultados detallados de un intento.
   */
  async getAttemptResults(attemptId: string) {
    const { data } = await api.get(`/quiz/attempt/${attemptId}`);
    return data.data;
  },

  /**
   * Obtiene todos los intentos del usuario logueado.
   */
  async getUserAttempts() {
    const { data } = await api.get('/quiz/my-attempts');
    return data.data;
  },

  /**
   * Obtiene el desglose detallado de un intento.
   */
  async getAttemptDetailedAnswers(attemptId: string) {
    const { data } = await api.get(`/quiz/attempt/${attemptId}/answers`);
    return data.data;
  },

  /**
   * Obtiene estadísticas por materia.
   */
  async getSubjectStats() {
    const { data } = await api.get('/quiz/my-subject-stats');
    return data.data;
  },

  /**
   * Genera un simulacro personalizado inteligente.
   */
  async generateCustomQuiz(mode: string, duration: number, subjectsList: string[]) {
    const { data } = await api.post('/quiz/generate-custom', { mode, duration, subjectsList });
    return data.data;
  },

  /**
   * Marca una tarea diaria como completada (con validación de 50%).
   */
  async completeTask(taskId: string, score: number = 100, maxScore: number = 100) {
    const { data } = await api.post('/plan/task/complete', { taskId, score, maxScore });
    return data.data;
  }
};
