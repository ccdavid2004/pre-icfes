import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface ResultCardProps {
  title: string;
  date: string;
  score: number;
  status: 'completed' | 'in_progress' | 'abandoned';
  onPress: () => void;
}

export function ResultCard({
  title,
  date,
  score,
  status,
  onPress,
}: ResultCardProps) {
  const isPerfect = score >= 450;
  const isRegular = score >= 300 && score < 450;
  const isLow = score < 300;

  const getScoreColor = () => {
    if (isPerfect) return '#2E7D32'; // Verde Perfecto
    if (isRegular) return Colors.primary; // Azul Regular
    if (isLow) return Colors.error; // Rojo Mal
    return Colors.outline;
  };

  const getScoreBg = () => {
    if (isPerfect) return '#E8F5E9';
    if (isRegular) return 'rgba(0, 51, 102, 0.05)';
    if (isLow) return '#FFEBEE';
    return '#f5f5f5';
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={[styles.scoreBadge, { backgroundColor: getScoreBg() }]}>
        <Text style={[styles.scoreValue, { color: getScoreColor() }]}>
          {status === 'completed' ? score : '—'}
        </Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <View style={styles.meta}>
          <Text style={styles.date}>{date}</Text>
          <View style={styles.dot} />
          <Text style={[
            styles.status,
            { color: status === 'completed' ? Colors.textSecondary : Colors.error }
          ]}>
            {status === 'completed' ? 'Finalizado' : 'Incompleto'}
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={Colors.outlineVariant} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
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
  scoreBadge: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: Typography.base,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.outlineVariant,
    marginHorizontal: 8,
  },
  status: {
    fontSize: 11,
    fontWeight: '600',
  },
});
