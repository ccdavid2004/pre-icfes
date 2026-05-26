import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { dashboardService, type DashboardData, type SubjectStat, type Recommendation } from '../../services/dashboard.service';

export default function AnalyticsScreen() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setIsLoading(true);
      const data = await dashboardService.getDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error('[AnalyticsScreen] Error fetching dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!dashboardData) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No se pudo cargar el dashboard</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDashboard}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tu Progreso</Text>
        <Text style={styles.headerSubtitle}>Nivel {dashboardData.user.level} · {dashboardData.user.xp} XP</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <StatCard
          icon="flame"
          label="Racha"
          value={`${dashboardData.user.streak_count}`}
          color={Colors.error}
        />
        <StatCard
          icon="trending-up"
          label="Precisión Gral"
          value={`${dashboardData.subjectStats.length > 0 ? Math.round(dashboardData.subjectStats.reduce((a, s) => a + (s.accuracy_percent || 0), 0) / dashboardData.subjectStats.length) : 0}%`}
          color={Colors.primary}
        />
        <StatCard
          icon="checkmark-circle"
          label="Intentos"
          value={`${dashboardData.subjectStats.reduce((a, s) => a + s.total_attempts, 0)}`}
          color={Colors.success}
        />
      </View>

      {/* Plan Progress */}
      {dashboardData.plan && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plan de 60 Días</Text>
          <View style={styles.planCard}>
            <View style={styles.planHeader}>
              <Text style={styles.planDay}>Día {dashboardData.plan.current_day} de 60</Text>
              <Text style={styles.planPercent}>{dashboardData.plan.progress_percent}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${dashboardData.plan.progress_percent}%` as any,
                    backgroundColor: dashboardData.plan.progress_percent >= 70 ? Colors.success : Colors.primary
                  }
                ]}
              />
            </View>
            <Text style={styles.planDate}>Finaliza: {new Date(dashboardData.plan.end_date).toLocaleDateString('es-ES')}</Text>
          </View>
        </View>
      )}

      {/* Subject Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Desempeño por Materia</Text>
        {dashboardData.subjectStats.map((subject) => (
          <SubjectCard key={subject.subject_id} subject={subject} />
        ))}
      </View>

      {/* Recommendations */}
      {dashboardData.recommendations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recomendaciones</Text>
          {dashboardData.recommendations.map((rec) => (
            <RecommendationCard key={rec.id} recommendation={rec} />
          ))}
        </View>
      )}

      {/* Recent Attempts */}
      {dashboardData.recentAttempts.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Últimos Intentos</Text>
          {dashboardData.recentAttempts.map((attempt) => (
            <RecentAttemptCard key={attempt.attempt_id} attempt={attempt} />
          ))}
        </View>
      )}

      <View style={{ height: Spacing.xxxl }} />
    </ScrollView>
  );
}

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  color: string;
}

const StatCard = ({ icon, label, value, color }: StatCardProps) => (
  <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
    <Ionicons name={icon as any} size={24} color={color} />
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

interface SubjectCardProps {
  subject: SubjectStat;
}

const SubjectCard = ({ subject }: SubjectCardProps) => (
  <View style={styles.subjectCard}>
    <View style={styles.subjectHeader}>
      <View>
        <Text style={styles.subjectName}>{subject.subject_name}</Text>
        <Text style={styles.subjectMeta}>
          {subject.correct_answers}/{subject.total_questions} correctas
        </Text>
      </View>
      <View
        style={[
          styles.accuracyBadge,
          {
            backgroundColor:
              subject.accuracy_percent >= 80
                ? 'rgba(76, 175, 80, 0.1)'
                : subject.accuracy_percent >= 60
                ? 'rgba(255, 193, 7, 0.1)'
                : 'rgba(244, 67, 54, 0.1)'
          }
        ]}
      >
        <Text
          style={[
            styles.accuracyValue,
            {
              color:
                subject.accuracy_percent >= 80
                  ? Colors.success
                  : subject.accuracy_percent >= 60
                  ? Colors.warning
                  : Colors.error
            }
          ]}
        >
          {subject.accuracy_percent || 0}%
        </Text>
      </View>
    </View>
    <View style={styles.progressBarBg}>
      <View
        style={[
          styles.progressBarFill,
          {
            width: `${subject.accuracy_percent || 0}%` as any,
            backgroundColor: subject.color_hex || Colors.primary
          }
        ]}
      />
    </View>
    <View style={styles.subjectStats}>
      <Text style={styles.subjectStat}>Mejor: {subject.best_score}%</Text>
      <Text style={styles.subjectStat}>Promedio: {subject.average_score}%</Text>
      <Text style={styles.subjectStat}>Intentos: {subject.total_attempts}</Text>
    </View>
  </View>
);

interface RecommendationCardProps {
  recommendation: Recommendation;
}

const RecommendationCard = ({ recommendation }: RecommendationCardProps) => {
  const bgColor =
    recommendation.type === 'warning'
      ? 'rgba(244, 67, 54, 0.1)'
      : recommendation.type === 'success'
      ? 'rgba(76, 175, 80, 0.1)'
      : 'rgba(25, 103, 210, 0.1)';

  const borderColor =
    recommendation.type === 'warning'
      ? Colors.error
      : recommendation.type === 'success'
      ? Colors.success
      : Colors.primary;

  return (
    <View style={[styles.recommendationCard, { backgroundColor: bgColor, borderLeftColor: borderColor }]}>
      <View style={styles.recHeader}>
        <Text style={styles.recIcon}>{recommendation.icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.recTitle}>{recommendation.title}</Text>
          <Text style={styles.recMessage}>{recommendation.message}</Text>
        </View>
      </View>
      <TouchableOpacity style={[styles.recAction, { borderColor }]}>
        <Text style={[styles.recActionText, { color: borderColor }]}>{recommendation.action}</Text>
      </TouchableOpacity>
    </View>
  );
};

interface RecentAttemptCardProps {
  attempt: any;
}

const RecentAttemptCard = ({ attempt }: RecentAttemptCardProps) => {
  const score = attempt.score || 0;
  const scoreColor = score >= 70 ? Colors.success : score >= 50 ? Colors.warning : Colors.error;

  return (
    <View style={styles.attemptCard}>
      <View style={styles.attemptHeader}>
        <View>
          <Text style={styles.attemptTitle}>{attempt.quiz_title}</Text>
          <Text style={styles.attemptMeta}>
            {attempt.subject_name} · {attempt.difficulty}
          </Text>
        </View>
        <View style={[styles.scoreBadge, { backgroundColor: scoreColor + '20', borderColor: scoreColor }]}>
          <Text style={[styles.scoreText, { color: scoreColor }]}>{score}%</Text>
        </View>
      </View>
      <View style={styles.attemptStats}>
        <Text style={styles.attemptStat}>✓ {attempt.correct_count} correctas</Text>
        <Text style={styles.attemptStat}>✗ {attempt.incorrect_count} incorrectas</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.md
  },
  header: {
    marginBottom: Spacing.xl
  },
  headerTitle: {
    fontSize: Typography.xxxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs
  },
  headerSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center'
  },
  statLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs
  },
  statValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.xs
  },
  section: {
    marginBottom: Spacing.xl
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md
  },
  planCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md
  },
  planDay: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary
  },
  planPercent: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.primary
  },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.outlineVariant,
    borderRadius: Radius.full,
    overflow: 'hidden',
    marginBottom: Spacing.md
  },
  progressBarFill: {
    height: '100%',
    borderRadius: Radius.full,
    backgroundColor: Colors.primary
  },
  planDate: {
    fontSize: Typography.xs,
    color: Colors.textSecondary
  },
  subjectCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant
  },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md
  },
  subjectName: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary
  },
  subjectMeta: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs
  },
  accuracyBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full
  },
  accuracyValue: {
    fontSize: Typography.md,
    fontWeight: Typography.bold
  },
  subjectStats: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant
  },
  subjectStat: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    flex: 1
  },
  recommendationCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    borderRightWidth: 1,
    borderRightColor: Colors.outlineVariant,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant
  },
  recHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md
  },
  recIcon: {
    fontSize: 24
  },
  recTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary
  },
  recMessage: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs
  },
  recAction: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center'
  },
  recActionText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold
  },
  attemptCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant
  },
  attemptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md
  },
  attemptTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary
  },
  attemptMeta: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs
  },
  scoreBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 2
  },
  scoreText: {
    fontSize: Typography.md,
    fontWeight: Typography.bold
  },
  attemptStats: {
    flexDirection: 'row',
    gap: Spacing.md
  },
  attemptStat: {
    fontSize: Typography.xs,
    color: Colors.textSecondary
  },
  errorText: {
    fontSize: Typography.base,
    color: Colors.error,
    marginBottom: Spacing.md
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full
  },
  retryButtonText: {
    color: Colors.surface,
    fontSize: Typography.md,
    fontWeight: Typography.bold
  }
});

