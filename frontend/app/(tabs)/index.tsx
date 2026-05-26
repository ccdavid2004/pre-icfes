import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, StatusBar, ActivityIndicator, RefreshControl, Animated, Easing } from 'react-native';
import { Colors, Typography, Spacing, Radius, Gradients, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/auth.store';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { quizService } from '../../services/quiz.service';
import { diagnosticService } from '../../services/diagnostic.service';
import { planService } from '../../services/plan.service';
import { dashboardService } from '../../services/dashboard.service';
import { router, useFocusEffect } from 'expo-router';
import { Skeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { Toast } from '../../components/Toast';
import { FloatingPet } from '../../components/FloatingPet';
// Componente de Mascota Evolutiva
function PetMascot({ streak }: { streak: number }) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Determinar aspecto según racha
  let mascotEmoji = '🥚';
  let mascotName = 'Huevo Dormilón';
  let mascotDesc = '¡Completa tu primer día para que nazca!';

  if (streak >= 16) {
    mascotEmoji = '🦸‍♂️';
    mascotName = 'Cerebro Legendario';
    mascotDesc = '¡Nivel máximo alcanzado! Eres una eminencia.';
  } else if (streak >= 8) {
    mascotEmoji = '🧠';
    mascotName = 'Cerebro Atleta';
    mascotDesc = 'Tu mente está en su mejor forma.';
  } else if (streak >= 4) {
    mascotEmoji = '🐥';
    mascotName = 'Polluelo Sabio';
    mascotDesc = 'Está aprendiendo rápido, ¡sigue así!';
  } else if (streak >= 1) {
    mascotEmoji = '🐣';
    mascotName = 'Recién Nacido';
    mascotDesc = '¡Bienvenido al mundo del conocimiento!';
  }

  return (
    <View style={styles.mascotContainer}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Text style={styles.mascotEmoji}>
          {mascotEmoji}
        </Text>
      </Animated.View>
      <Text style={styles.mascotName}>{mascotName}</Text>
      <Text style={styles.mascotDesc}>{mascotDesc}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<{
    lastScore: number | null,
    avgScore: number,
    totalAttempts: number,
    diff?: number,
    weeklyGoal: number,
    simsThisWeek: number,
    streak: number,
    targetScore: number
  }>({
    lastScore: null,
    avgScore: 0,
    totalAttempts: 0,
    diff: 0,
    weeklyGoal: 5,
    simsThisWeek: 0,
    streak: 3, // Dummy for now
    targetScore: 400
  });
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [diagnosticStatus, setDiagnosticStatus] = useState<any>(null);
  const [recommendedQuiz, setRecommendedQuiz] = useState<any>(null);
  const [planData, setPlanData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [toast, setToast] = useState<{visible: boolean, message: string, type: 'error' | 'success' | 'info'}>({
    visible: false,
    message: '',
    type: 'info'
  });

  const [insights, setInsights] = useState<any[]>([]);

  const showToast = (message: string, type: 'error' | 'success' | 'info' = 'info') => {
    setToast({ visible: true, message, type });
  };

  const fetchDashboardData = async () => {
    try {
      const [attempts, quizzes, subjectStats, diagnosticStatus, currentPlan, dashboardData] = await Promise.all([
        quizService.getUserAttempts(),
        quizService.getQuizzes(),
        quizService.getSubjectStats(),
        diagnosticService.getStatus(),
        planService.getMyPlan(),
        dashboardService.getDashboard()
      ]);

      if (attempts && attempts.length > 0) {
        const last = parseFloat(attempts[0].score);
        const sum = attempts.reduce((acc: number, curr: any) => acc + parseFloat(curr.score), 0);
        const avg = sum / attempts.length;

        let diff = 0;
        if (attempts.length > 1) {
          const prev = parseFloat(attempts[1].score);
          diff = Math.round((last / 100) * 500) - Math.round((prev / 100) * 500);
        }

        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        startOfWeek.setHours(0, 0, 0, 0);

        const simsThisWeek = attempts.filter((a: any) =>
          new Date(a.started_at) >= startOfWeek && a.status === 'completed'
        ).length;

        const newStats = {
          lastScore: last ? Math.round((last / 100) * 500) : null,
          avgScore: Math.round((avg / 100) * 500),
          totalAttempts: attempts.length,
          diff: diff,
          weeklyGoal: (user as any)?.weekly_goal || 5,
          simsThisWeek: simsThisWeek,
          streak: 3,
          targetScore: (user as any)?.target_score || 400
        };

        setStats(newStats);
        setDiagnosticStatus(diagnosticStatus);
        setPlanData(currentPlan);
        setDashboardData(dashboardData);

        // Generar Insights (4.9)
        const newInsights = [];

        // 5. Generate AI Insights based on real data
        if (subjectStats && subjectStats.length > 0) {
          const sorted = [...subjectStats].sort((a: any, b: any) => parseFloat(b.average_score) - parseFloat(a.average_score));
          if (sorted[0]) {
            newInsights.push({
              type: 'strength',
              title: `Tu mejor materia es ${sorted[0].subject_name}`,
              desc: `Tienes un promedio de ${Math.round((parseFloat(sorted[0].average_score) / 100) * 500)} puntos aquí.`,
              icon: 'star'
            });
          }

          // Debilidad a mejorar
          const worst = sorted[sorted.length - 1];
          if (worst && sorted.length > 1) {
            newInsights.push({
              type: 'weakness',
              title: `Refuerza ${worst.subject_name}`,
              desc: `Es tu área con más oportunidad de mejora actualmente.`,
              icon: 'alert-circle'
            });
          }
        }

        // Tendencia general
        if (diff > 0) {
          newInsights.push({
            type: 'trend',
            title: '¡Estás en racha de mejora!',
            desc: `Subiste ${diff} puntos respecto a tu simulacro anterior.`,
            icon: 'trending-up'
          });
        }

        // Consistencia
        if (attempts.length >= 3) {
          newInsights.push({
            type: 'consistency',
            title: 'Estudiante constante',
            desc: 'Has completado 3 simulacros en tiempo récord. ¡Sigue así!',
            icon: 'calendar'
          });
        }

        setInsights(newInsights);
      }

      if (quizzes && quizzes.length > 0) {
        // Recomendar el primer simulacro que no esté en los intentos recientes (simplificado)
        setRecommendedQuiz(quizzes[0]);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setHasError(true);
      showToast("No se pudo cargar el dashboard", "error");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleTaskPress = async (task: any) => {
    if (task.is_completed) {
      alert('¡Esta misión ya está cumplida! 🌟');
      return;
    }

    if (task.type === 'quiz') {
      // Navegar a un quiz (específico o general)
      router.push({
        pathname: '/quiz/[id]',
        params: {
          id: 'custom',
          subjectId: task.subject_id || 'general',
          limit: task.quantity,
          title: task.title,
          taskId: task.task_id
        }
      });
    } else if (task.type === 'challenge') {
      router.push({
        pathname: '/quiz/[id]',
        params: {
          id: 'custom',
          challenge: 'true',
          limit: task.quantity,
          taskId: task.task_id,
          title: task.title || 'Reto Especial'
        }
      });
    } else if (task.type === 'review') {
      try {
        const { quizService } = require('../../services/quiz.service');
        const attempts = await quizService.getUserAttempts();
        const lastCompleted = attempts.find((a: any) => a.status === 'completed');

        if (lastCompleted) {
          await quizService.completeTask(task.task_id);
          fetchDashboardData();

          router.push({
            pathname: '/quiz/review/[id]',
            params: { id: lastCompleted.attempt_id }
          });
        } else {
          alert('Aún no tienes simulacros completados para revisar.');
        }
      } catch (error) {
        console.error('Error opening review:', error);
        alert('Hubo un error al abrir la revisión.');
      }
    } else {
      // Si es un reto o lección, abrir la pantalla de conceptos
      router.push({
        pathname: '/study/concepts',
        params: {
          taskId: task.task_id,
          // Pasamos el subjectId si lo tiene para identificar la materia
          subjectName: task.title.includes('Matemáticas') ? 'Matemáticas'
            : task.title.includes('Lectura') ? 'Lectura Crítica'
              : task.title.includes('Ciencias') ? 'Ciencias Naturales'
                : task.title.includes('Sociales') ? 'Sociales y Ciudadanas'
                  : task.title.includes('Inglés') ? 'Inglés'
                    : '' // Si no la encuentra, el screen por defecto pone Matemáticas
        }
      });
    }
  };

  const today = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const formattedDate = today.charAt(0).toUpperCase() + today.slice(1);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={{ padding: Spacing.lg, gap: Spacing.xl }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View>
              <Skeleton width={120} height={24} borderRadius={4} style={{ marginBottom: 8 }} />
              <Skeleton width={180} height={16} borderRadius={4} />
            </View>
            <Skeleton width={40} height={40} borderRadius={20} />
          </View>
          <Skeleton width="100%" height={160} borderRadius={16} />
          <Skeleton width="100%" height={120} borderRadius={16} />
        </View>
      </SafeAreaView>
    );
  }

  if (hasError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState 
          icon="cloud-offline" 
          title="Error de conexión" 
          description="No se pudo cargar la información de tu dashboard." 
          actionLabel="Reintentar" 
          onAction={() => {
            setHasError(false);
            setIsLoading(true);
            fetchDashboardData();
          }} 
        />
        <Toast 
          visible={toast.visible} 
          message={toast.message} 
          type={toast.type} 
          onHide={() => setToast({ ...toast, visible: false })} 
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Prep ICFES</Text>
            <Text style={styles.date}>{formattedDate}</Text>
          </View>
          <TouchableOpacity style={styles.profileAvatar} onPress={() => router.push('/profile')}>
            <Ionicons name="person" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Diagnostic Banner (Sprint 5.2) */}
        {diagnosticStatus && !diagnosticStatus.diagnostic_completed && (
          <TouchableOpacity
            style={styles.diagnosticBanner}
            activeOpacity={0.9}
            onPress={() => router.push('/diagnostic')}
          >
            <View style={styles.diagnosticBannerIcon}>
              <Ionicons name="compass" size={28} color={Colors.onPrimary} />
            </View>
            <View style={styles.diagnosticBannerText}>
              <Text style={styles.diagnosticBannerTitle}>Fase de Diagnóstico</Text>
              <Text style={styles.diagnosticBannerDesc}>
                Faltan {5 - (diagnosticStatus.diagnosed_subjects?.length || 0)} materias. ¡Mide tu nivel inicial!
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={Colors.onPrimary} />
          </TouchableOpacity>
        )}
        {/* Mascota Evolutiva */}
<PetMascot streak={stats.streak} />
        {/* Unified Hero Card (4.8 Optimization) */}
        <View style={styles.heroContainer}>
          <LinearGradient colors={Gradients.primary as any} style={styles.heroGradient}>
            <View style={styles.heroHeader}>
              <View style={styles.heroTextContainer}>
                <Text style={styles.heroGreeting}>¡Hola, {user?.first_name || 'Invitado'}!</Text>
                <Text style={styles.heroSub}>
                  {stats.totalAttempts === 0 ? '¿Listo para tu primer simulacro?' : 'Tu progreso va por buen camino.'}
                </Text>
              </View>
              <TouchableOpacity style={styles.heroAvatar} onPress={() => router.push('/profile')}>
                <Ionicons name="person-circle" size={44} color="rgba(255,255,255,0.3)" />
              </TouchableOpacity>
            </View>

            <View style={styles.heroStatsRow}>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{stats.lastScore || '--'}</Text>
                <Text style={styles.heroStatLabel}>Último Score</Text>
                {stats.diff !== 0 && (
                  <View style={[styles.heroDiffBadge, { backgroundColor: stats.diff && stats.diff > 0 ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)' }]}>
                    <Text style={styles.heroDiffText}>
                      {stats.diff && stats.diff > 0 ? `+${stats.diff}` : stats.diff}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.heroStatDivider} />

              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{stats.avgScore}</Text>
                <Text style={styles.heroStatLabel}>Promedio</Text>
              </View>

              <View style={styles.heroStatDivider} />

              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{Math.round((stats.avgScore / 500) * 100)}%</Text>
                <Text style={styles.heroStatLabel}>Precisión</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Mi Ruta ICFES (Sprint 5.5) - RETORNO AL PROGRESO GLOBAL */}
        {planData ? (
          <View style={styles.sectionContainer}>
            <View style={styles.planCardPremium}>
              <View style={styles.planHeaderRow}>
                <Text style={styles.metaTitle}>Mi Ruta ICFES</Text>
                <Text style={styles.dayCounterText}>Día {planData.plan.current_day} de 60</Text>
              </View>

              <View style={styles.progressWrapper}>
                <View style={styles.progressBarPremiumBg}>
                  <LinearGradient
                    colors={['#2196F3', '#64B5F6'] as any}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.progressBarPremiumFill,
                      { width: `${(planData.plan.current_day / 60) * 100}%` as any }
                    ]}
                  />
                </View>
                <Text style={styles.metaTaskStatus}>
                  Llevas el <Text style={styles.boldText}>{Math.round((planData.plan.current_day / 60) * 100)}%</Text> de tu preparación total
                </Text>
              </View>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push('/ruta')}
                activeOpacity={0.8}
              >
                <LinearGradient colors={Gradients.primary as any} style={styles.actionBtnGradient}>
                  <Text style={styles.actionBtnText}>Continuar Entrenamiento</Text>
                  <Ionicons name="chevron-forward" size={18} color={Colors.onPrimary} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Fallback simple */
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Metas Semanales</Text>
            <View style={styles.goalsCard}>
              {/* ... contenido simplificado ... */}
              <Text>Configura tu ruta en el perfil para empezar.</Text>
            </View>
          </View>
        )}

        {/* IA Insights Section (4.9) */}
        {insights.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Insights del Tutor IA</Text>
              <Ionicons name="sparkles" size={18} color={Colors.secondary} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.insightsScroll}>
              {insights.map((insight, index) => (
                <View key={index} style={[styles.insightCard, { borderLeftColor: insight.type === 'strength' ? Colors.success : insight.type === 'weakness' ? Colors.error : Colors.primary }]}>
                  <View style={styles.insightHeader}>
                    <Ionicons
                      name={insight.icon}
                      size={20}
                      color={insight.type === 'strength' ? Colors.success : insight.type === 'weakness' ? Colors.error : Colors.primary}
                    />
                    <Text style={styles.insightTitle}>{insight.title}</Text>
                  </View>
                  <Text style={styles.insightDesc}>{insight.desc}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recommended Section */}
        {recommendedQuiz && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recomendado para ti</Text>
            </View>
            <TouchableOpacity
              style={styles.recommendedCard}
              activeOpacity={0.9}
              onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: recommendedQuiz.quiz_id } })}
            >
              <View style={styles.recIconContainer}>
                <Ionicons name="rocket" size={32} color={Colors.secondary} />
              </View>
              <View style={styles.recInfo}>
                <Text style={styles.recTitle}>{recommendedQuiz.title}</Text>
                <Text style={styles.recDesc}>Basado en tu última actividad</Text>
                <View style={styles.recMeta}>
                  <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
                  <Text style={styles.recMetaText}>{Math.round(recommendedQuiz.duration_seconds / 60)} min</Text>
                </View>
              </View>
              <View style={styles.recArrow}>
                <Ionicons name="play" size={24} color={Colors.primary} />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.actionsScroll} contentContainerStyle={styles.actionsContainer}>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: Colors.primary }]} onPress={() => router.push('/quizzes')}>
            <Ionicons name="flash" size={24} color={Colors.onPrimary} />
            <Text style={styles.actionTitlePrimary}>Nuevo Simulacro</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/analytics')}>
            <Ionicons name="analytics-outline" size={24} color={Colors.primary} />
            <Text style={styles.actionTitle}>Analíticas</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/profile')}>
            <Ionicons name="settings-outline" size={24} color={Colors.primary} />
            <Text style={styles.actionTitle}>Mi Perfil</Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
      <Toast 
        visible={toast.visible} 
        message={toast.message} 
        type={toast.type} 
        onHide={() => setToast({ ...toast, visible: false })} 
      />
    </SafeAreaView>
  );
}

// Subcomponente local para materias
function SubjectCard({ title, desc, icon, color }: { title: string, desc: string, icon: any, color: string }) {
  return (
    <TouchableOpacity style={styles.subjectCard} activeOpacity={0.7}>
      <View style={[styles.subjectIconContainer, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={styles.subjectInfo}>
        <Text style={styles.subjectTitle}>{title}</Text>
        <Text style={styles.subjectDesc}>{desc}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.outlineVariant} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  brand: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  date: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mascotContainer: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    marginBottom: Spacing.xl,
    ...Shadows.sm,
  },
  mascotEmoji: {
    fontSize: 42,
    marginBottom: Spacing.sm,
  },
  mascotName: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  mascotDesc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.base * 1.3,
  },
  heroGradient: {
    padding: Spacing.xl,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
  },
  heroTextContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  heroGreeting: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.onPrimary,
    marginBottom: Spacing.xs,
  },
  diagnosticBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1', // Indigo elegante
    marginHorizontal: Spacing.lg,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  diagnosticBannerIcon: {
    marginRight: Spacing.md,
  },
  diagnosticBannerText: {
    flex: 1,
  },
  diagnosticBannerTitle: {
    color: '#ffffff',
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  diagnosticBannerDesc: {
    color: '#ffffff',
    opacity: 0.9,
    fontSize: Typography.xs,
  },
  heroContainer: {
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
    ...Shadows.lg,
    elevation: 8,
  },
  heroSub: {
    fontSize: Typography.sm,
    color: Colors.onPrimary,
    opacity: 0.85,
    lineHeight: Typography.base * 1.25,
  },
  heroAvatar: {
    marginTop: Spacing.xs,
  },
  heroStatsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroStatValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.onPrimary,
  },
  heroStatLabel: {
    fontSize: Typography.caption,
    color: Colors.onPrimary,
    opacity: 0.7,
    textTransform: 'uppercase',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  heroStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  heroDiffBadge: {
    position: 'absolute',
    top: -Spacing.sm,
    right: '10%',
    paddingHorizontal: Spacing.base,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  heroDiffText: {
    fontSize: Typography.xs - 2,
    fontWeight: Typography.bold,
    color: Colors.onPrimary,
  },
  sectionContainer: {
    marginBottom: Spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  sectionAction: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  goalsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  goalProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  goalInfo: {
    flex: 1,
  },
  goalValue: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  goalLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.full,
    gap: 4,
  },
  streakText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: '#E65100',
  },
  mainProgressBarBg: {
    height: 12,
    backgroundColor: Colors.outlineVariant,
    borderRadius: Radius.full,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  mainProgressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  targetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  targetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  targetText: {
    fontSize: Typography.sm - 1,
    color: Colors.textSecondary,
  },
  bold: {
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  motivationText: {
    fontSize: Typography.xs,
    color: Colors.primary,
    fontWeight: Typography.semibold,
    fontStyle: 'italic',
  },
  planCardPremium: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl * 1.2,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.md,
  },
  planHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: Spacing.xl,
  },
  metaTitle: {
    fontSize: Typography.lg,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  dayCounterText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  progressWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  progressBarPremiumBg: {
    width: '100%',
    height: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressBarPremiumFill: {
    height: '100%',
    borderRadius: 5,
  },
  metaTaskStatus: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  boldText: {
    fontWeight: 'bold',
    color: Colors.primary,
  },
  actionBtn: {
    width: '100%',
    borderRadius: Radius.full,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  actionBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: 8,
  },
  actionBtnText: {
    color: Colors.onPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  planCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  planProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: Spacing.sm,
  },
  dayText: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  progressPerc: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  tasksTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  taskCheck: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.outlineVariant,
    marginRight: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskCheckDone: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  taskInfo: {
    flex: 1,
  },
  taskName: {
    fontSize: Typography.sm,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  taskTextDone: {
    textDecorationLine: 'line-through',
    color: Colors.textSecondary,
    opacity: 0.7,
  },
  taskDesc: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  subjectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  subjectIconContainer: {
    width: 52,
    height: 52,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subjectDesc: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  recommendedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  recIconContainer: {
    width: 60,
    height: 60,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  recInfo: {
    flex: 1,
  },
  recTitle: {
    fontSize: Typography.base,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  recDesc: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  recMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  recMetaText: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  recArrow: {
    padding: Spacing.sm,
  },
  actionsScroll: {
    marginHorizontal: -Spacing.lg,
    marginBottom: Spacing.xl,
  },
  actionsContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  actionCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    width: 140,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    ...Shadows.sm,
  },
  actionTitle: {
    fontSize: Typography.sm,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  actionTitlePrimary: {
    fontSize: Typography.sm,
    fontWeight: 'bold',
    color: Colors.onPrimary,
    textAlign: 'center',
  },
  // Styles for 4.9 - Insights Automáticos
  insightsScroll: {
    paddingRight: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  insightCard: {
    backgroundColor: Colors.surface,
    width: 240,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderLeftWidth: 4,
    ...Shadows.sm,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  insightTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    flex: 1,
  },
  insightDesc: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    lineHeight: Typography.sm * 1.3,
  },
});
