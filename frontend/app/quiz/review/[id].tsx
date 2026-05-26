import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows, Gradients } from '../../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { quizService } from '../../../services/quiz.service';
import { ScreenContainer } from '../../../components/common/ScreenContainer';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState } from '../../../components/EmptyState';

export default function QuizReviewScreen() {
  const { id } = useLocalSearchParams();
  const [attempt, setAttempt] = useState<any>(null);
  const [details, setDetails] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [attemptData, detailsData] = await Promise.all([
        quizService.getAttemptResults(id as string),
        quizService.getAttemptDetailedAnswers(id as string)
      ]);
      setAttempt(attemptData);
      setDetails(detailsData);
    } catch (err: any) {
      console.error('Error fetching review data:', err);
      setError('No pudimos cargar el detalle de este intento. Por favor intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Cargando revisión...</Text>
      </View>
    );
  }

  if (error || !attempt) {
    return (
      <ScreenContainer backgroundColor={Colors.background}>
        <View style={styles.center}>
          <EmptyState
            icon="alert-circle"
            title="¡Ups!"
            description={error || "No se encontró información del intento."}
            actionLabel="Volver"
            onAction={() => router.back()}
          />
          <TouchableOpacity style={styles.retryBtn} onPress={fetchData}>
             <Text style={styles.retryBtnText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const scaledScore = Math.round(((attempt?.score || 0) / 100) * 500);
  const percentage = Math.round(attempt?.score || 0);
  const formattedDate = attempt?.finished_at 
    ? new Date(attempt.finished_at).toLocaleDateString('es-CO', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }) 
    : 'Fecha no disponible';

  return (
    <ScreenContainer withPadding={false} backgroundColor={Colors.background}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section with Score */}
        <LinearGradient colors={Gradients.primary} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.onPrimary} />
          </TouchableOpacity>
          
          <View style={styles.headerTitleRow}>
            <View>
              <Text style={styles.headerSubtitle}>Resultados de</Text>
              <Text style={styles.headerTitle}>{attempt?.quiz_title || 'Simulacro'}</Text>
            </View>
            <View style={styles.dateBadge}>
              <Ionicons name="calendar-outline" size={14} color={Colors.onPrimary} />
              <Text style={styles.dateText}>{attempt?.finished_at ? new Date(attempt.finished_at).toLocaleDateString() : '--'}</Text>
            </View>
          </View>

          <View style={styles.scoreContainer}>
            <View style={styles.scoreMain}>
              <Text style={styles.scoreValue}>{scaledScore}</Text>
              <Text style={styles.scoreMax}>/ 500</Text>
            </View>
            <View style={styles.scoreDivider} />
            <View style={styles.percentageBox}>
              <Text style={styles.percentageValue}>{percentage}%</Text>
              <Text style={styles.percentageLabel}>Precisión</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Detailed Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="book-outline" size={20} color="#1976D2" />
              </View>
              <View>
                <Text style={styles.summaryLabel}>Materia</Text>
                <Text style={styles.summaryValue}>{attempt?.subject_name || 'General'}</Text>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="checkmark-circle-outline" size={20} color="#2E7D32" />
              </View>
              <View>
                <Text style={styles.summaryLabel}>Correctas</Text>
                <Text style={styles.summaryValue}>{attempt?.correct_count || 0}</Text>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFEBEE' }]}>
                <Ionicons name="close-circle-outline" size={20} color="#C62828" />
              </View>
              <View>
                <Text style={styles.summaryLabel}>Incorrectas</Text>
                <Text style={styles.summaryValue}>{attempt?.incorrect_count || 0}</Text>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="time-outline" size={20} color="#E65100" />
              </View>
              <View>
                <Text style={styles.summaryLabel}>Tiempo</Text>
                <Text style={styles.summaryValue}>
                  {Math.floor((attempt?.duration_seconds || 0) / 60)}:
                  {((attempt?.duration_seconds || 0) % 60).toString().padStart(2, '0')}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.fullDateRow}>
            <Ionicons name="time-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.fullDateText}>Completado el {formattedDate}</Text>
          </View>

          {/* Pedagogical Insights Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Análisis por Pregunta</Text>
            <Text style={styles.sectionSubtitle}>Revisa tus respuestas para mejorar</Text>
          </View>

          {/* Questions Detail */}
          {details.map((item, index) => (
            <View key={index} style={[styles.questionCard, !item.is_correct && styles.questionCardError]}>
              <View style={styles.questionHeader}>
                <View style={[styles.numBadge, { backgroundColor: item.is_correct ? '#E8F5E9' : '#FFEBEE' }]}>
                  <Text style={[styles.numText, { color: item.is_correct ? '#2E7D32' : '#C62828' }]}>{index + 1}</Text>
                </View>
                <View style={styles.difficultyBadge}>
                  <Text style={styles.difficultyText}>{item.difficulty}</Text>
                </View>
                <View style={styles.statusBadge}>
                  <Ionicons 
                    name={item.is_correct ? "checkmark-circle" : "close-circle"} 
                    size={20} 
                    color={item.is_correct ? Colors.success : Colors.error} 
                  />
                  <Text style={[styles.statusText, { color: item.is_correct ? Colors.success : Colors.error }]}>
                    {item.is_correct ? 'Correcta' : 'Incorrecta'}
                  </Text>
                </View>
              </View>

              <Text style={styles.questionText}>{item.question_text}</Text>

              <View style={styles.answersContainer}>
                <View style={[styles.answerRow, item.is_correct ? styles.answerRowSuccess : styles.answerRowError]}>
                  <Text style={styles.answerLabel}>Tu respuesta:</Text>
                  <Text style={styles.answerText}>
                    <Text style={styles.labelBold}>({item.selected_label})</Text> {item.selected_text}
                  </Text>
                </View>

                {!item.is_correct && (
                  <View style={[styles.answerRow, styles.answerRowCorrect]}>
                    <Text style={styles.answerLabel}>Respuesta correcta:</Text>
                    <Text style={styles.answerText}>
                      <Text style={styles.labelBold}>({item.correct_label})</Text> — Opción Correcta
                    </Text>
                  </View>
                )}

                {item.explanation && (
                  <View style={styles.explanationBox}>
                    <View style={styles.explanationHeader}>
                      <Ionicons name="bulb" size={16} color={Colors.primary} />
                      <Text style={styles.explanationTitle}>¿Por qué esta respuesta?</Text>
                    </View>
                    <Text style={styles.explanationText}>{item.explanation}</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
        <View style={{ height: 60 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.xl,
  },
  loadingText: {
    marginTop: Spacing.md,
    color: Colors.textSecondary,
    fontSize: Typography.base,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.onPrimary,
    opacity: 0.8,
  },
  headerTitle: {
    fontSize: Typography.xl,
    fontWeight: 'bold',
    color: Colors.onPrimary,
    marginTop: 2,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    gap: 5,
  },
  dateText: {
    fontSize: 12,
    color: Colors.onPrimary,
    fontWeight: '500',
  },
  scoreContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  scoreMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  scoreMax: {
    fontSize: 16,
    color: Colors.onPrimary,
    opacity: 0.7,
    marginLeft: 4,
  },
  scoreDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.md,
  },
  percentageBox: {
    flex: 1,
    alignItems: 'center',
  },
  percentageValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.onPrimary,
  },
  percentageLabel: {
    fontSize: 10,
    color: Colors.onPrimary,
    opacity: 0.7,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  content: {
    paddingTop: Spacing.lg,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginTop: -30,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    ...Shadows.md,
  },
  summaryItem: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    gap: 10,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  fullDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
    gap: 6,
  },
  fullDateText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  questionCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  questionCardError: {
    borderColor: 'rgba(186, 26, 26, 0.2)',
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: 8,
  },
  numBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  difficultyBadge: {
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  difficultyText: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  questionText: {
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  answersContainer: {
    gap: Spacing.sm,
  },
  answerRow: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.background,
  },
  answerRowSuccess: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: 'rgba(46, 125, 50, 0.1)',
  },
  answerRowError: {
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: 'rgba(198, 40, 40, 0.1)',
  },
  answerRowCorrect: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.1)',
  },
  answerLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '700',
    marginBottom: 2,
  },
  answerText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  labelBold: {
    fontWeight: 'bold',
  },
  explanationBox: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: '#F8F9FA',
    borderRadius: Radius.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  explanationTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  explanationText: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  retryBtn: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  retryBtnText: {
    color: Colors.onPrimary,
    fontWeight: 'bold',
  }
});
