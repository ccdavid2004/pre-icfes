import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows, Gradients } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useAuthStore } from '../../store/auth.store';
import { LinearGradient } from 'expo-linear-gradient';
import { planService } from '../../services/plan.service';

export default function RutaScreen() {
  const { user } = useAuthStore();
  const [planData, setPlanData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPlanData = async () => {
    try {
      const activePlan = await planService.getMyPlan();
      setPlanData(activePlan);
    } catch (error) {
      console.error('Error fetching plan data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchPlanData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchPlanData();
  };

  const handleTaskPress = async (task: any) => {
    if (task.is_completed) {
      alert('¡Esta misión ya está cumplida! 🌟');
      return;
    }

    const subjectMap: Record<number, string> = {
      1: 'Matemáticas',
      2: 'Lectura Crítica',
      3: 'Sociales y Ciudadanas',
      4: 'Ciencias Naturales',
      5: 'Inglés'
    };

    if (task.type === 'quiz') {
      // Extraer dificultad de la descripción [MODO: HARD]
      let detectedMode = 'easy';
      if (task.description?.includes('[MODO: MEDIUM]')) detectedMode = 'medium';
      if (task.description?.includes('[MODO: HARD]')) detectedMode = 'hard';

      router.push({
        pathname: '/quiz/[id]',
        params: { 
          id: 'custom', 
          mode: detectedMode,
          duration: ((task.quantity || 10) * 2).toString(),
          subjects: subjectMap[task.subject_id] || 'Matemáticas',
          title: task.title,
          taskId: task.task_id
        }
      });
    } else if (task.type === 'challenge') {
      let detectedMode = 'hard';
      router.push({
        pathname: '/quiz/[id]',
        params: { 
          id: 'custom', 
          challenge: 'true',
          mode: detectedMode,
          duration: ((task.quantity || 10) * 1.5).toString(),
          subjects: subjectMap[task.subject_id] || 'Matemáticas',
          title: task.title,
          taskId: task.task_id
        }
      });
    } else if (task.type === 'review') {
      try {
        const { quizService } = require('../../services/quiz.service');
        const attempts = await quizService.getUserAttempts();
        const lastCompleted = attempts.find((a: any) => a.status === 'completed');
        
        if (lastCompleted) {
          await quizService.completeTask(task.task_id);
          fetchPlanData();
          router.push({
            pathname: '/quiz/review/[id]',
            params: { id: lastCompleted.attempt_id }
          });
        } else {
          alert('Aún no tienes simulacros completados para revisar.');
        }
      } catch (error) {
        console.error('Error opening review:', error);
      }
    } else {
      router.push({
        pathname: '/study/concepts',
        params: { 
          taskId: task.task_id,
          subjectName: task.title.includes('Matemáticas') ? 'Matemáticas' 
                       : task.title.includes('Lectura') ? 'Lectura Crítica'
                       : task.title.includes('Ciencias') ? 'Ciencias Naturales'
                       : task.title.includes('Sociales') ? 'Sociales y Ciudadanas'
                       : task.title.includes('Inglés') ? 'Inglés'
                       : ''
        }
      });
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // Fallback si no hay plan activo
  if (!planData) {
    return (
      <View style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center', padding: Spacing.xl }]}>
        <Ionicons name="map-outline" size={64} color={Colors.outline} />
        <Text style={styles.emptyTitle}>Tu Ruta comienza aquí</Text>
        <Text style={styles.emptyDesc}>Termina la fase de diagnóstico en el Inicio para generar tu plan personalizado de 60 días.</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/')}>
          <Text style={styles.primaryBtnText}>Ir al Inicio</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const progressPercent = Math.round((planData.plan.current_day / 60) * 100);

  return (
    <View style={styles.safeArea}>
      {/* Header Fijo */}
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Mi Ruta ICFES</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Progreso de la Ruta */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconBadge}>
              <Ionicons name="calendar" size={16} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.statLabel}>Día {planData.plan.current_day} de 60</Text>
              <Text style={styles.statValue}>{progressPercent}%</Text>
            </View>
          </View>
          
          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: 'rgba(255, 152, 0, 0.15)' }]}>
              <Ionicons name="flame" size={16} color="#FF9800" />
            </View>
            <View>
              <Text style={styles.statLabel}>Racha</Text>
              <Text style={styles.statValue}>{planData.progress?.streak_count || 0} días</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: 'rgba(33, 150, 243, 0.15)' }]}>
              <Ionicons name="flag" size={16} color="#2196F3" />
            </View>
            <View>
              <Text style={styles.statLabel}>Meta</Text>
              <Text style={styles.statValue}>{planData.plan.target_score} pts</Text>
            </View>
          </View>
        </View>

        {/* Barra de Progreso Principal */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` as any }]} />
          </View>
        </View>

        {/* BARRA DE PROGRESO DE RETOS */}
        {planData && planData.progress && (
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressStatus}>
                Progreso del Día: <Text style={{ fontWeight: 'bold', color: Colors.primary }}>{planData.progress.completed}/{planData.progress.total}</Text>
              </Text>
              <Text style={styles.progressSub}>
                {planData.progress.completed >= 6 
                  ? '¡Día desbloqueado! 🔓 Ya puedes avanzar.' 
                  : `Faltan ${6 - planData.progress.completed} retos para desbloquear el siguiente día.`}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <LinearGradient
                colors={planData.progress.completed >= 6 ? ['#4CAF50', '#81C784'] : [Colors.primary, '#64B5F6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${(planData.progress.completed / (planData.progress.total || 1)) * 100}%` }]}
              />
            </View>
            <View style={styles.milestoneMarker}>
              <View style={[styles.dot, planData.progress.completed >= 6 && styles.dotActive]} />
              <Text style={[styles.milestoneText, planData.progress.completed >= 6 && styles.milestoneTextActive]}>Meta: 6 retos</Text>
            </View>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Misiones del Día {planData?.plan?.current_day || 1}</Text>
          <Text style={styles.sectionSubtitle}>Supera al menos 6 retos para avanzar de nivel.</Text>
        </View>

        {/* Lista de Misiones del Día */}
        <View style={styles.missionsSection}>
          {planData.tasks?.map((task: any, idx: number) => (
            <TouchableOpacity 
              key={idx} 
              style={[styles.taskCard, task.is_completed && styles.taskCardCompleted]}
              onPress={() => handleTaskPress(task)}
              activeOpacity={0.8}
            >
              <View style={[styles.taskCheckbox, task.is_completed && styles.taskCheckboxDone]}>
                {task.is_completed ? (
                  <Ionicons name="checkmark" size={18} color={Colors.onPrimary} />
                ) : (
                  <Ionicons name="play" size={16} color={Colors.primary} style={{ marginLeft: 3 }} />
                )}
              </View>
              
              <View style={styles.taskInfoCentered}>
                <Text style={[styles.taskTitleCentered, task.is_completed && styles.taskTextDone]}>
                  {task.title}
                </Text>
                <Text style={styles.taskDescCentered}>
                  {task.description}
                </Text>
              </View>

              {task.is_completed && (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedBadgeText}>¡COMPLETADA!</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topHeader: {
    paddingTop: 60,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  container: {
    padding: Spacing.lg,
  },
  progressSection: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  progressHeader: {
    marginBottom: Spacing.sm,
  },
  progressStatus: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  progressSub: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  progressTrack: {
    height: 10,
    backgroundColor: Colors.outlineVariant,
    borderRadius: 5,
    overflow: 'hidden',
    marginVertical: Spacing.sm,
  },
  progressBarBg: {
    width: '100%',
    height: 10,
    backgroundColor: Colors.outlineVariant,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  milestoneMarker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.outline,
  },
  dotActive: {
    backgroundColor: '#4CAF50',
  },
  milestoneText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  milestoneTextActive: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    marginTop: 4,
  },
  progressContainer: {
    width: '100%',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  missionsSection: {
    marginTop: Spacing.sm,
  },
  taskCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center', // Centrado horizontal
    justifyContent: 'center',
    ...Shadows.md,
  },
  taskCardCompleted: {
    backgroundColor: '#F1F8E9', // Verde muy tenue para completados
    borderColor: '#C8E6C9',
  },
  taskCheckbox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
  },
  taskCheckboxDone: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  taskInfoCentered: {
    alignItems: 'center',
  },
  taskTitleCentered: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  taskDescCentered: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Spacing.md,
  },
  emptyTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: Typography.base * 1.5,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
  },
  primaryBtnText: {
    color: Colors.onPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  taskTextDone: {
    color: '#2E7D32',
    opacity: 0.7,
  },
  completedBadge: {
    marginTop: Spacing.md,
    backgroundColor: Colors.success,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  completedBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
    gap: 8,
  },
  statIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginTop: 2,
  }
});
