import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, ActivityIndicator, Alert } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { quizService, QuizSummary } from '../../services/quiz.service';

export default function QuizConfigScreen() {
  const { quizId, mode } = useLocalSearchParams();
  const [quiz, setQuiz] = useState<QuizSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Configuration States
  const [duration, setDuration] = useState(20);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const ALL_SUBJECTS = ['Matemáticas', 'Lectura Crítica', 'Sociales y Ciudadanas', 'Ciencias Naturales', 'Inglés'];

  useEffect(() => {
    if (quizId) {
      quizService.getQuizById(quizId as string)
        .then(setQuiz)
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
      // Pre-config based on mode
      if (mode === 'easy') {
        setDuration(15);
      } else if (mode === 'medium') {
        setDuration(60);
      } else if (mode === 'hard') {
        setDuration(540); // 9 hours
        setSelectedSubjects(ALL_SUBJECTS);
      }
    }
  }, [quizId, mode]);

  const toggleSubject = (subj: string) => {
    if (mode === 'hard') return; // Cannot change subjects in real ICFES mode
    if (selectedSubjects.includes(subj)) {
      setSelectedSubjects(prev => prev.filter(s => s !== subj));
    } else {
      setSelectedSubjects(prev => [...prev, subj]);
    }
  };

  const handleStart = () => {
    if (quizId) {
      router.replace(`/quiz/${quizId}`);
      return;
    }

    // Validations based on mode
    if (mode === 'medium' && selectedSubjects.length < 3) {
      Alert.alert('Faltan materias', 'Para el nivel de Entrenamiento, debes seleccionar al menos 3 materias.');
      return;
    }
    if (mode === 'easy' && selectedSubjects.length < 1) {
      Alert.alert('Falta materia', 'Debes seleccionar al menos 1 materia para tu simulacro rápido.');
      return;
    }

    // Pass parameters to the quiz interface which will trigger generateCustomQuiz
    router.replace({
      pathname: '/quiz/[id]',
      params: {
        id: 'custom',
        mode: mode as string || 'easy',
        duration: duration.toString(),
        subjects: selectedSubjects.join(',')
      }
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // Define time options based on mode
  const timeOptions = mode === 'easy' ? [10, 15, 20, 30] : [60, 90, 120];
  
  // Titles and descriptions based on mode
  const getHeaderInfo = () => {
    if (quiz) return { title: quiz.title, desc: quiz.description, color: Colors.primary };
    if (mode === 'easy') return { title: 'Simulacro Rápido', desc: 'Práctica corta para calentar y reforzar puntos débiles.', color: '#4CAF50' };
    if (mode === 'medium') return { title: 'Entrenamiento Medio', desc: 'Acostúmbrate a mezclar materias y resistir por más tiempo.', color: '#FF9800' };
    if (mode === 'hard') return { title: 'ICFES Real', desc: 'Estructura oficial 2026. 254 preguntas. Máxima presión.', color: '#F44336' };
    return { title: 'Simulacro', desc: 'Configura tu prueba', color: Colors.primary };
  };

  const headerInfo = getHeaderInfo();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configuración</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        <View style={styles.titleSection}>
          <Text style={[styles.title, { color: headerInfo.color }]}>{headerInfo.title}</Text>
          <Text style={styles.subtitle}>{headerInfo.desc}</Text>
        </View>

        {/* Info Quiz Section (If predefined quiz) */}
        {quiz && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons name="information-circle" size={20} color={Colors.primary} />
              <Text style={styles.summaryTitle}>Detalles del Simulacro</Text>
            </View>
            <View style={styles.summaryStats}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{quiz.total_questions}</Text>
                <Text style={styles.statLabel}>Preguntas</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{quiz.time_limit_min}</Text>
                <Text style={styles.statLabel}>Minutos</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{quiz.difficulty}</Text>
                <Text style={styles.statLabel}>Dificultad</Text>
              </View>
            </View>
          </View>
        )}

        {/* Dynamic Config if no predefined quiz */}
        {!quiz && (
          <>
            {mode === 'hard' ? (
              <View style={[styles.infoBox, { borderColor: '#F44336', backgroundColor: 'rgba(244, 67, 54, 0.05)' }]}>
                <Ionicons name="warning" size={24} color="#F44336" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 'bold', color: '#F44336', marginBottom: 4 }}>Estructura Oficial Bloqueada</Text>
                  <Text style={styles.infoBoxText}>
                    El formato ICFES real evalúa 5 materias con 254 preguntas calificables en un lapso de 9 horas. No puedes modificar estos parámetros en este nivel de dificultad.
                  </Text>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    Duración de la Sesión
                  </Text>
                  <View style={styles.optionsRow}>
                    {timeOptions.map((mins) => (
                      <TouchableOpacity 
                        key={mins} 
                        style={[styles.pill, duration === mins && { borderColor: headerInfo.color, backgroundColor: headerInfo.color + '15' }]}
                        onPress={() => setDuration(mins)}
                      >
                        <Text style={[styles.pillText, duration === mins && { color: headerInfo.color, fontWeight: 'bold' }]}>
                          {mins} min
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    Materias a Evaluar {mode === 'medium' ? '(Mínimo 3)' : '(Mínimo 1)'}
                  </Text>
                  <View style={styles.optionsRow}>
                    {ALL_SUBJECTS.map((subj) => {
                      const isSelected = selectedSubjects.includes(subj);
                      return (
                        <TouchableOpacity 
                          key={subj} 
                          style={[
                            styles.pill, 
                            isSelected && { borderColor: headerInfo.color, backgroundColor: headerInfo.color + '20' }
                          ]}
                          onPress={() => toggleSubject(subj)}
                        >
                          <Text style={[styles.pillText, isSelected && { color: headerInfo.color, fontWeight: 'bold' }]}>
                            {subj}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </>
            )}
          </>
        )}

        {/* Disclaimer / Helpful Note */}
        {mode !== 'hard' && (
          <View style={styles.infoBox}>
            <Ionicons name="bulb-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoBoxText}>
              Recuerda que puedes pausar el simulacro en cualquier momento y retomarlo después desde el Dashboard.
            </Text>
          </View>
        )}

      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>Iniciar Simulacro</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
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
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  container: {
    padding: Spacing.lg,
  },
  titleSection: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surface,
  },
  pillActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryContainer,
  },
  pillText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  pillTextActive: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  summaryCard: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  summaryTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.primary,
    marginLeft: Spacing.sm,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.md,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceDim,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  infoBoxText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  startButton: {
    backgroundColor: Colors.secondary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radius.full,
    gap: Spacing.sm,
  },
  startButtonText: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
});
