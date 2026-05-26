import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { quizService, Question } from '../../services/quiz.service';
import { useAuthStore } from '../../store/auth.store';
import { useToast } from '../../context/ToastContext';

export default function QuizSessionScreen() {
  const { id: quizId, isDiagnostic, mode, duration, subjects, title, taskId, subjectName } = useLocalSearchParams();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [attemptId, setAttemptId] = useState<string | null>(null);

  const currentQuestion = questions[currentIdx];

  useEffect(() => {
    const initQuiz = async () => {
      try {
        if (!user) {
          showToast('Debes iniciar sesión para continuar.', 'error');
          router.replace('/(auth)');
          return;
        }

        let questionData = [];
        let timeLimit = 20;

        if (quizId === 'custom') {
          const subjectsList = subjects ? (subjects as string).split(',') : [];
          const res = await quizService.generateCustomQuiz(mode as string, parseInt(duration as string), subjectsList);
          questionData = res.questions;
          timeLimit = res.quiz.duration_seconds / 60;
          setAttemptId(res.attemptId);
        } else {
          const [quizData, qData] = await Promise.all([
            quizService.getQuizById(quizId as string),
            quizService.getQuizQuestions(quizId as string)
          ]);
          questionData = qData;
          timeLimit = quizData.time_limit_min;
          const attempt = await quizService.startAttempt(quizId as string);
          setAttemptId(attempt.attempt_id);
        }

        setQuestions(questionData);
        setTimeLeft(timeLimit * 60);

      } catch (error) {
        console.error('Error al cargar simulacro:', error);
        showToast('No se pudo cargar el simulacro.', 'error');
        router.back();
      } finally {
        setIsLoading(false);
      }
    };

    initQuiz();
  }, [quizId]);

  useEffect(() => {
    if (isLoading || timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isLoading, timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelect = async (optionId: string) => {
    setSelectedOption(optionId);
    setAnswers({ ...answers, [currentQuestion.question_id]: optionId });
    
    if (attemptId) {
      try {
        await quizService.saveAnswer(attemptId, currentQuestion.question_id, optionId);
      } catch (error) {
        console.error('Error al guardar respuesta:', error);
        showToast('Error de conexión al guardar.', 'error');
      }
    }
  };

  const handleFinish = async () => {
    if (!attemptId) return;
    
    setIsLoading(true);
    try {
      await quizService.finishAttempt(attemptId);
      showToast('¡Simulacro finalizado con éxito!', 'success');

      // Sprint 5.2 - Marcar como diagnosticado si es prueba de diagnóstico
      if (isDiagnostic === 'true' && subjectName) {
        const { diagnosticService } = require('../../services/diagnostic.service');
        await diagnosticService.markDone(subjectName as string);
      }

      router.replace({ 
        pathname: '/quiz/results', 
        params: { 
          attemptId,
          isDiagnostic,
          subjectName,
          taskId: taskId as string
        } 
      });
    } catch (error) {
      console.error('Error al finalizar simulacro:', error);
      showToast('Error al procesar resultados.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setSelectedOption(answers[questions[nextIdx].question_id] || null);
    } else {
      Alert.alert(
        "Finalizar Prueba",
        "¿Estás seguro que deseas enviar tus respuestas?",
        [
          { text: "Revisar", style: "cancel" },
          { text: "Enviar", style: "default", onPress: handleFinish }
        ]
      );
    }
  };

  const handlePrevious = () => {
    if (currentIdx > 0) {
      const prevIdx = currentIdx - 1;
      setCurrentIdx(prevIdx);
      setSelectedOption(answers[questions[prevIdx].question_id] || null);
    }
  };

  if (isLoading && questions.length === 0) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loaderText}>Preparando tu simulacro...</Text>
      </View>
    );
  }

  const progress = questions.length > 0 ? ((currentIdx + 1) / questions.length) * 100 : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Pregunta {currentIdx + 1} de {questions.length}</Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
          </View>
        </View>

        <View style={styles.timerContainer}>
          <Ionicons name="time-outline" size={16} color={timeLeft < 60 ? Colors.error : Colors.textSecondary} />
          <Text style={[styles.timerText, timeLeft < 60 && { color: Colors.error }]}>{formatTime(timeLeft)}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {currentQuestion && (
          <>
            <View style={styles.subjectBadge}>
              <Text style={styles.subjectText}>{currentQuestion.subject_name}</Text>
            </View>

            <Text style={styles.questionText}>{currentQuestion.question_text}</Text>

            <View style={styles.optionsContainer}>
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOption === opt.option_id;
                return (
                  <TouchableOpacity
                    key={opt.option_id}
                    style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                    onPress={() => handleSelect(opt.option_id)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.optionLetterBox, isSelected && styles.optionLetterBoxSelected]}>
                      <Text style={[styles.optionLetter, isSelected && styles.optionLetterSelected]}>{opt.option_label}</Text>
                    </View>
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{opt.option_text}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Ionicons name="bulb" size={20} color={Colors.secondary} />
                <Text style={styles.tipTitle}>Tip de Estudio</Text>
              </View>
              <Text style={styles.tipText}>
                Identifica el contexto global del texto antes de elegir una opción. La coherencia local es clave en {currentQuestion.subject_name}.
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.navBtn, currentIdx === 0 && styles.navBtnDisabled]} 
          onPress={handlePrevious}
          disabled={currentIdx === 0}
        >
          <Ionicons name="chevron-back" size={20} color={currentIdx === 0 ? Colors.outline : Colors.primary} />
          <Text style={[styles.navBtnText, currentIdx === 0 && { color: Colors.outline }]}>Anterior</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.nextBtn, !selectedOption && styles.nextBtnDisabled]} 
          onPress={handleNext}
          disabled={!selectedOption}
        >
          <Text style={styles.nextBtnText}>
            {currentIdx === questions.length - 1 ? 'Finalizar' : 'Siguiente'}
          </Text>
          {currentIdx !== questions.length - 1 && (
            <Ionicons name="chevron-forward" size={20} color={Colors.onPrimary} />
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loaderText: {
    marginTop: 16,
    color: Colors.textSecondary,
    fontSize: Typography.base,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
  },
  iconBtn: {
    padding: Spacing.xs,
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: Spacing.md,
    alignItems: 'center',
  },
  progressText: {
    fontSize: Typography.xs,
    fontWeight: 'bold',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  progressBarBg: {
    height: 8,
    width: '100%',
    backgroundColor: Colors.outlineVariant,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceDim,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.md,
  },
  timerText: {
    fontSize: Typography.sm,
    fontWeight: 'bold',
    color: Colors.textSecondary,
    marginLeft: 4,
    fontVariant: ['tabular-nums'],
  },
  container: {
    padding: Spacing.lg,
  },
  subjectBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    marginBottom: Spacing.md,
  },
  subjectText: {
    color: Colors.primary,
    fontSize: Typography.xs,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  questionText: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 28,
    marginBottom: Spacing.xl,
  },
  optionsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  optionCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryContainer + '20',
    ...Shadows.md,
    borderWidth: 2,
  },
  optionLetterBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.md,
    backgroundColor: Colors.outlineVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  optionLetterBoxSelected: {
    backgroundColor: Colors.primary,
  },
  optionLetter: {
    fontSize: Typography.base,
    fontWeight: 'bold',
    color: Colors.textSecondary,
  },
  optionLetterSelected: {
    color: Colors.onPrimary,
  },
  optionText: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  optionTextSelected: {
    fontWeight: '600',
    color: Colors.primary,
  },
  tipCard: {
    backgroundColor: '#FFF8E1',
    borderLeftWidth: 4,
    borderLeftColor: Colors.secondary,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.xl,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  tipTitle: {
    fontSize: Typography.sm,
    fontWeight: 'bold',
    color: '#B8860B',
    marginLeft: Spacing.xs,
  },
  tipText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  navBtnDisabled: {
    opacity: 0.5,
  },
  navBtnText: {
    fontSize: Typography.base,
    color: Colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    gap: 4,
  },
  nextBtnDisabled: {
    backgroundColor: Colors.outline,
  },
  nextBtnText: {
    fontSize: Typography.base,
    color: Colors.onPrimary,
    fontWeight: 'bold',
  },
});
