import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Gradients, Shadows } from '../../constants/theme';

interface HeroCardProps {
  user: any;
  stats: {
    totalAttempts: number;
    lastScore: number | null;
    diff?: number;
    avgScore: number;
    level?: number;
    xp?: number;
  };
  onProfilePress: () => void;
}

export function HeroCard({ user, stats, onProfilePress }: HeroCardProps) {
  return (
    <View style={styles.heroContainer}>
      <LinearGradient colors={Gradients.primary as any} style={styles.heroGradient}>
        <View style={styles.heroHeader}>
          <View style={styles.heroTextContainer}>
            <Text style={styles.heroGreeting}>¡Hola, {user?.first_name || 'Invitado'}!</Text>
            <Text style={styles.heroSub}>
              {stats.totalAttempts === 0 ? '¿Listo para tu primer simulacro?' : 'Tu progreso va por buen camino.'}
            </Text>
          </View>
          <TouchableOpacity style={styles.heroAvatar} onPress={onProfilePress}>
            <Ionicons name="person-circle" size={44} color="rgba(255,255,255,0.3)" />
          </TouchableOpacity>
        </View>

        <View style={styles.heroStatsRow}>

          {/* Último Score */}
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{stats.lastScore || '--'}</Text>
            <Text style={styles.heroStatLabel}>Último Score</Text>
            {stats.diff !== 0 && (
              <View
                style={[
                  styles.heroDiffBadge,
                  {
                    backgroundColor:
                      stats.diff && stats.diff > 0
                        ? 'rgba(76, 175, 80, 0.2)'
                        : 'rgba(244, 67, 54, 0.2)',
                  },
                ]}
              >
                <Text style={styles.heroDiffText}>
                  {stats.diff && stats.diff > 0 ? `+${stats.diff}` : stats.diff}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.heroStatDivider} />

          {/* Promedio */}
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{stats.avgScore}</Text>
            <Text style={styles.heroStatLabel}>Promedio</Text>
          </View>

          <View style={styles.heroStatDivider} />

          {/* Precisión */}
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>
              {Math.round((stats.avgScore / 500) * 100)}%
            </Text>
            <Text style={styles.heroStatLabel}>Precisión</Text>
          </View>

          {/* 🆕 NUEVO: NIVEL */}
          <View style={styles.heroStatDivider} />

          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{stats.level ?? 1}</Text>
            <Text style={styles.heroStatLabel}>Nivel</Text>
          </View>

          {/* 🆕 NUEVO: XP */}
          <View style={styles.heroStatDivider} />

          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>
              {(stats.xp ?? 0).toLocaleString()}
            </Text>
            <Text style={styles.heroStatLabel}>XP</Text>
          </View>

        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
    ...Shadows.lg,
    elevation: 8,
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
});
