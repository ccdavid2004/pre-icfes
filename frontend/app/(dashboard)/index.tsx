import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { useAuthStore } from '../../store/auth.store';
import { dashboardService, type DashboardData } from '../../services/dashboard.service';

export default function DashboardMain() {
  const { user, logout } = useAuthStore();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const data = await dashboardService.getDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error('[Dashboard] Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)');
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>¡Hola, {user?.first_name}!</Text>
          <Text style={styles.subtext}>Nivel {dashboardData?.user.level || 1} • {dashboardData?.user.xp || 0} XP</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="exit" size={24} color={Colors.error} />
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStats}>
        <QuickStatItem
          icon="flame"
          label="Racha"
          value={`${dashboardData?.user.streak_count || 0} días`}
          color={Colors.error}
        />
        <QuickStatItem
          icon="star"
          label="Nivel"
          value={`${dashboardData?.user.level || 1}`}
          color={Colors.warning}
        />
        <QuickStatItem
          icon="zap"
          label="XP"
          value={`${dashboardData?.user.xp || 0}`}
          color={Colors.primary}
        />
      </View>

      {/* Plan Progress Card */}
      {dashboardData?.plan && (
        <View style={styles.planCard}>
          <View style={styles.planCardHeader}>
            <Text style={styles.planCardTitle}>Plan de 60 Días</Text>
            <Text style={styles.planCardPercent}>{dashboardData.plan.progress_percent}%</Text>
          </View>
          <Text style={styles.planCardDays}>
            Día <Text style={styles.planCardDaysBold}>{dashboardData.plan.current_day}</Text> de 60
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${dashboardData.plan.progress_percent}%` as any }
              ]}
            />
          </View>
          <Text style={styles.planCardDate}>
            Finaliza: {new Date(dashboardData.plan.end_date).toLocaleDateString('es-ES')}
          </Text>
        </View>
      )}

      {/* Top Subjects */}
      {dashboardData?.subjectStats && dashboardData.subjectStats.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tus Materias</Text>
          {dashboardData.subjectStats.slice(0, 3).map((subject) => (
            <View key={subject.subject_id} style={styles.subjectRow}>
              <View style={[styles.subjectDot, { backgroundColor: subject.color_hex }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.subjectRowName}>{subject.subject_name}</Text>
                <Text style={styles.subjectRowMeta}>{subject.accuracy_percent}% precisión</Text>
              </View>
              <Text style={styles.subjectRowValue}>{subject.total_attempts} intentos</Text>
            </View>
          ))}
        </View>
      )}

      {/* Recommendations */}
      {dashboardData?.recommendations && dashboardData.recommendations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Consejos para ti</Text>
          {dashboardData.recommendations.slice(0, 2).map((rec) => (
            <View key={rec.id} style={styles.tipCard}>
              <Text style={styles.tipIcon}>{rec.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.tipTitle}>{rec.title}</Text>
                <Text style={styles.tipMessage}>{rec.message}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push('/(tabs)/index')}
        >
          <Ionicons name="home" size={20} color={Colors.surface} />
          <Text style={styles.actionBtnText}>Ir a Inicio</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.actionBtnSecondary]}
          onPress={() => router.push('/(tabs)/analytics')}
        >
          <Ionicons name="bar-chart" size={20} color={Colors.primary} />
          <Text style={[styles.actionBtnText, { color: Colors.primary }]}>Más Estadísticas</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );
}

interface QuickStatItemProps {
  icon: string;
  label: string;
  value: string;
  color: string;
}

const QuickStatItem = ({ icon, label, value, color }: QuickStatItemProps) => (
  <View style={styles.quickStatItem}>
    <View style={[styles.quickStatIcon, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon as any} size={20} color={color} />
    </View>
    <Text style={styles.quickStatLabel}>{label}</Text>
    <Text style={styles.quickStatValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.md
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl
  },
  greeting: {
    fontSize: Typography.xxxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs
  },
  subtext: {
    fontSize: Typography.sm,
    color: Colors.textSecondary
  },
  logoutBtn: {
    padding: Spacing.md
  },
  quickStats: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl
  },
  quickStatItem: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant
  },
  quickStatIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs
  },
  quickStatLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs
  },
  quickStatValue: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary
  },
  planCard: {
    backgroundColor: Colors.surfaceElevated,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.primary + '40'
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md
  },
  planCardTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary
  },
  planCardPercent: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.primary
  },
  planCardDays: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md
  },
  planCardDaysBold: {
    fontWeight: Typography.bold,
    color: Colors.textPrimary
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.outlineVariant,
    borderRadius: Radius.full,
    overflow: 'hidden',
    marginBottom: Spacing.md
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full
  },
  planCardDate: {
    fontSize: Typography.xs,
    color: Colors.textSecondary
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
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant
  },
  subjectDot: {
    width: 12,
    height: 12,
    borderRadius: Radius.full,
    marginRight: Spacing.md
  },
  subjectRowName: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary
  },
  subjectRowMeta: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs
  },
  subjectRowValue: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.primary
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    borderWidth: 1,
    borderTopColor: Colors.outlineVariant,
    borderRightColor: Colors.outlineVariant,
    borderBottomColor: Colors.outlineVariant
  },
  tipIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
    marginTop: Spacing.xs
  },
  tipTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs
  },
  tipMessage: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    lineHeight: 16
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md
  },
  actionBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    gap: Spacing.sm
  },
  actionBtnSecondary: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.primary
  },
  actionBtnText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.surface
  }
});
