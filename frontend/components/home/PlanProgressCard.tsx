import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadows, Gradients } from '../../constants/theme';
import { router } from 'expo-router';

interface PlanProgressCardProps {
  planData: any;
}

export function PlanProgressCard({ planData }: PlanProgressCardProps) {
  if (!planData) {
    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Metas Semanales</Text>
        <View style={styles.goalsCard}>
          <Text>Configura tu ruta en el perfil para empezar.</Text>
        </View>
      </View>
    );
  }

  return (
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
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  goalsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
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
});
