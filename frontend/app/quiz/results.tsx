import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Animated, Easing } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows, Gradients } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { quizService } from '../../services/quiz.service';
import { LinearGradient } from 'expo-linear-gradient';
import { useToast } from '../../context/ToastContext';
import { Confetti } from '../../components/Confetti';

export default function QuizResultsScreen() {
  const { attemptId, isDiagnostic, subjectName, taskId } = useLocalSearchParams();
  const { showToast } = useToast();
  const [attempt, setAttempt] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  // Animación de puntaje
  const animatedScore = useRef(new Animated.Value(0)).current;
  const [displayScore, setDisplayScore] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [comparison, setComparison] = useState<{ diff: number, trend: 'up' | 'down' | 'equal' } | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (!attemptId) return;

      try {
        const [data, history] = await Promise.all([
          quizService.getAttemptResults(attemptId as string),
          quizService.getUserAttempts()
        ]);
        
        setAttempt(data);

        // Sprint 5.3 - Marcar tarea con la "Regla del 50%"
        if (taskId) {
          try {
            const taskResult = await quizService.completeTask(taskId as string, data.score, 100);

            if (taskResult && !taskResult.passed) {
              showToast('❌ No superaste el reto. Debes repetirlo', 'error');
            } else if (taskResult && taskResult.dayCompleted) {
              // ACTIVAR ANIMACIÓN DE EVOLUCIÓN
              setShowLevelUp(true);
              setShowConfetti(true);
              
              // Esperar un momento para mostrar la animación antes del Alert
              setTimeout(() => {
                Alert.alert(
                  '¡DÍA COMPLETADO! 🏆',
                  '¡Felicidades! Has superado la meta de hoy y tu mascota ha evolucionado. ¿Quieres desbloquear los retos del siguiente día ahora mismo?',
                  [
                    {
                      text: 'Descansar por hoy',
                      onPress: () => {
                        Alert.alert(
                          '¡Buen trabajo!',
                          'Mañana te esperan nuevos retos. Si quieres seguir practicando, puedes hacer simulacros libres.',
                          [{ text: 'Entendido', onPress: () => router.replace('/(tabs)/quizzes') }]
                        );
                      },
                      style: 'cancel'
                    },
                    {
                      text: '¡Siguiente día! 🚀',
                      onPress: () => {
                        showToast('¡Esa es la actitud! Nuevos retos listos.', 'success');
                        router.replace('/(tabs)/ruta');
                      }
                    }
                  ],
                  { cancelable: false }
                );
              }, 3500);
            } else {
              showToast('✅ Reto completado', 'success');
            }
          } catch (e) {
            console.error('Error marking task as complete:', e);
            showToast('¡Simulacro completado! Revisa tu puntaje.', 'success');
          }
        } else {
          showToast('¡Simulacro completado! Revisa tu puntaje.', 'success');
        }

        // Comparación con el intento anterior
        if (history && history.length > 1) {
          const currentScore = Math.round((data.score / 100) * 500);
          const previousAttempt = history.find((h: any) => h.attempt_id !== attemptId && h.status === 'completed');
          
          if (previousAttempt) {
            const prevScore = Math.round((parseFloat(previousAttempt.score) / 100) * 500);
            const diff = currentScore - prevScore;
            setComparison({
              diff,
              trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'equal'
            });
          }
        }

        const score = data?.score || 0;
        const targetScore = Math.round((score / 100) * 500);

        Animated.timing(animatedScore, {
          toValue: targetScore,
          duration: 2500,
          easing: Easing.out(Easing.quad),
          useNativeDriver: false,
        }).start();

        animatedScore.addListener((v) => {
          const currentVal = Math.round(v.value);
          setDisplayScore(currentVal);
          if (currentVal >= 450 && !showConfetti) {
            setShowConfetti(true);
          }
        });

      } catch (error) {
        console.error('Error al cargar resultados:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
    return () => animatedScore.removeAllListeners();
  }, [attemptId]);

  const handleHome = async () => {
    if (isDiagnostic === 'true') {
      try {
        const { diagnosticService } = require('../../services/diagnostic.service');
        const status = await diagnosticService.getStatus();
        if (status.diagnostic_completed) {
          router.replace('/diagnostic/results');
        } else {
          router.replace('/diagnostic');
        }
      } catch (error) {
        router.replace('/diagnostic');
      }
    } else {
      router.replace('/(tabs)');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loaderText}>Calculando tus resultados...</Text>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header con Gradiente */}
        <LinearGradient colors={Gradients.primary} style={styles.header}>
          {showConfetti && <Confetti />}
          <SafeAreaView>
            <View style={styles.headerContent}>
              <View style={styles.successIconBadge}>
                <Ionicons name="trophy" size={32} color={Colors.secondary} />
              </View>
              <Text style={styles.headerTitle}>
                {displayScore >= 500 ? '¡LEGENDARIO!' : '¡Prueba Finalizada!'}
              </Text>
              <Text style={styles.headerSubtitle}>{attempt?.quiz_title}</Text>

              {/* Score Circular Look */}
              <View style={styles.scoreDisplay}>
                <Text style={styles.scoreValue}>{displayScore}</Text>
                <Text style={styles.scoreLabel}>Puntos ICFES</Text>
                
                {/* Comparison Badge */}
                {comparison && (
                  <View style={[
                    styles.comparisonBadge, 
                    { backgroundColor: comparison.trend === 'up' ? '#E8F5E9' : comparison.trend === 'down' ? '#FFEBEE' : '#F5F5F5' }
                  ]}>
                    <Ionicons 
                      name={comparison.trend === 'up' ? 'trending-up' : comparison.trend === 'down' ? 'trending-down' : 'remove'} 
                      size={14} 
                      color={comparison.trend === 'up' ? '#2E7D32' : comparison.trend === 'down' ? '#C62828' : '#757575'} 
                    />
                    <Text style={[
                      styles.comparisonText,
                      { color: comparison.trend === 'up' ? '#2E7D32' : comparison.trend === 'down' ? '#C62828' : '#757575' }
                    ]}>
                      {comparison.diff > 0 ? `+${comparison.diff}` : comparison.diff} pts
                    </Text>
                  </View>
                )}
              </View>

              {displayScore >= 500 && (
                <Animated.View style={styles.congratsBadge}>
                  <Text style={styles.congratsText}>¡ERES UN GENIO! 🏆</Text>
                </Animated.View>
              )}
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.contentCard}>
          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <StatItem
              icon="checkmark-circle"
              label="Correctas"
              value={attempt?.correct_count}
              color={Colors.success}
            />
            <StatItem
              icon="close-circle"
              label="Incorrectas"
              value={attempt?.incorrect_count}
              color={Colors.error}
            />
            <StatItem
              icon="time"
              label="Efectividad"
              value={`${Math.round(attempt?.score || 0)}%`}
              color={Colors.primary}
            />
          </View>

          <View style={styles.divider} />

          {/* Subject Detail */}
          <Text style={styles.sectionTitle}>Desempeño por Materia</Text>
          <SubjectResult
            name={attempt?.subject_name || "Materia Principal"}
            correct={attempt?.correct_count || 0}
            total={(attempt?.correct_count || 0) + (attempt?.incorrect_count || 0)}
            color={attempt?.color_hex || Colors.primary}
            icon="book"
          />

          <View style={styles.adviceBox}>
            <Ionicons 
              name={comparison?.trend === 'up' ? "trending-up" : comparison?.trend === 'down' ? "trending-down" : "bulb-outline"} 
              size={24} 
              color={comparison?.trend === 'up' ? Colors.success : comparison?.trend === 'down' ? Colors.error : Colors.secondary} 
            />
            <View style={styles.adviceContent}>
              <Text style={[
                styles.adviceTitle, 
                { color: comparison?.trend === 'up' ? Colors.success : comparison?.trend === 'down' ? Colors.error : '#827717' }
              ]}>
                {comparison?.trend === 'up' ? '¡Vas subiendo!' : comparison?.trend === 'down' ? 'Ojo aquí' : 'Recomendación del Tutor'}
              </Text>
              <Text style={[
                styles.adviceText,
                { color: comparison?.trend === 'up' ? Colors.success : comparison?.trend === 'down' ? Colors.error : '#9E9D24' }
              ]}>
                {comparison?.trend === 'up' 
                  ? `¡Increíble! Subiste ${comparison.diff} puntos respecto a tu simulacro anterior. Tu desempeño en ${attempt?.subject_name} ha mejorado.`
                  : comparison?.trend === 'down'
                  ? `Bajaste ${Math.abs(comparison.diff)} puntos. No te desanimes, revisa ${attempt?.subject_name} para reforzar conceptos clave.`
                  : `Tu desempeño en ${attempt?.subject_name} es sólido. Enfócate en practicar textos discontinuos para asegurar los 500 puntos.`}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Buttons */}
      <View style={styles.floatingFooter}>
        <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push(`/quiz/review/${attemptId}`)}>
          <Ionicons name="eye-outline" size={20} color={Colors.primary} />
          <Text style={styles.outlineBtnText}>Revisar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryBtn} onPress={handleHome}>
          <Text style={styles.primaryBtnText}>Continuar</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.onPrimary} />
        </TouchableOpacity>
      </View>

      {/* MODAL DE SUBIDA DE NIVEL */}
      {showLevelUp && (
        <View style={styles.levelUpOverlay}>
          <View style={styles.levelUpCard}>
            <Text style={styles.levelUpTitle}>¡DÍA SUPERADO! ✨</Text>
            <View style={styles.mascotCircle}>
               <Text style={styles.mascotEmojiLarge}>🧠</Text>
            </View>
            <Text style={styles.levelUpSubtitle}>¡Tu Cerebrito ha evolucionado!</Text>
            <Text style={styles.levelUpBonus}>Día Siguiente Desbloqueado</Text>
          </View>
        </View>
      )}
    </View>
  );
}

function StatItem({ icon, label, value, color }: any) {
  return (
    <View style={styles.statBox}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SubjectResult({ name, correct, total, color, icon }: any) {
  const percentage = total > 0 ? (correct / total) * 100 : 0;

  return (
    <View style={styles.subjectCard}>
      <View style={styles.subjectHeader}>
        <View style={[styles.subjectIcon, { backgroundColor: color + '15' }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.subjectName}>{name}</Text>
          <View style={styles.progressBarWrapper}>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${percentage}%`, backgroundColor: color }]} />
            </View>
            <Text style={styles.progressLabel}>{Math.round(percentage)}%</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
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
  header: {
    paddingBottom: 60,
    borderBottomLeftRadius: Radius.xl * 2,
    borderBottomRightRadius: Radius.xl * 2,
  },
  headerContent: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
  },
  successIconBadge: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.xl,
    fontWeight: 'bold',
    color: Colors.onPrimary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: Typography.base,
    color: Colors.onPrimary,
    opacity: 0.8,
    marginBottom: Spacing.xl,
  },
  scoreDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  scoreValue: {
    fontSize: 52,
    fontWeight: '900',
    color: Colors.onPrimary,
  },
  scoreLabel: {
    fontSize: 12,
    color: Colors.onPrimary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  comparisonBadge: {
    position: 'absolute',
    bottom: -15,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    gap: 4,
    ...Shadows.sm,
  },
  comparisonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  congratsBadge: {
    marginTop: Spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  congratsText: {
    color: Colors.onPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  contentCard: {
    marginTop: -40,
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    ...Shadows.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: Typography.lg,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.outlineVariant,
    marginVertical: Spacing.lg,
    opacity: 0.5,
  },
  sectionTitle: {
    fontSize: Typography.base,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  subjectCard: {
    marginBottom: Spacing.lg,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subjectIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  subjectName: {
    fontSize: Typography.sm,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  progressBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.outlineVariant,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.textSecondary,
    width: 35,
  },
  adviceBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF9C4',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  adviceContent: {
    flex: 1,
  },
  adviceTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#827717',
    marginBottom: 2,
  },
  adviceText: {
    fontSize: 12,
    color: '#9E9D24',
    lineHeight: 18,
  },
  floatingFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: Spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    gap: Spacing.md,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    gap: 8,
  },
  outlineBtnText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  primaryBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: Radius.full,
    gap: 8,
    ...Shadows.md,
  },
  primaryBtnText: {
    color: Colors.onPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  levelUpOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  levelUpCard: {
    backgroundColor: Colors.surface,
    padding: 40,
    borderRadius: Radius.xl * 2,
    alignItems: 'center',
    width: '85%',
    ...Shadows.xl,
  },
  levelUpTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primary,
    marginBottom: 20,
    letterSpacing: 2,
  },
  mascotCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: Colors.secondary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.secondary,
    marginBottom: 20,
  },
  mascotEmojiLarge: {
    fontSize: 80,
  },
  levelUpSubtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 10,
  },
  levelUpBonus: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.success,
  },
});
