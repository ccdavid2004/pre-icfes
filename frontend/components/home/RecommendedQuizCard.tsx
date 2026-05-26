import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { router } from 'expo-router';

interface RecommendedQuizCardProps {
  quiz: any;
}

export function RecommendedQuizCard({ quiz }: RecommendedQuizCardProps) {
  if (!quiz) return null;

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recomendado para ti</Text>
      </View>
      <TouchableOpacity
        style={styles.recommendedCard}
        activeOpacity={0.9}
        onPress={() => router.push({ pathname: '/quiz/[id]', params: { id: quiz.quiz_id } })}
      >
        <View style={styles.recIconContainer}>
          <Ionicons name="rocket" size={32} color={Colors.secondary} />
        </View>
        <View style={styles.recInfo}>
          <Text style={styles.recTitle}>{quiz.title}</Text>
          <Text style={styles.recDesc}>Basado en tu última actividad</Text>
          <View style={styles.recMeta}>
            <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.recMetaText}>{Math.round(quiz.duration_seconds / 60)} min</Text>
          </View>
        </View>
        <View style={styles.recArrow}>
          <Ionicons name="play" size={24} color={Colors.primary} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    marginBottom: Spacing.md,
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
});
