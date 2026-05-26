import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

interface InsightsListProps {
  insights: any[];
}

export function InsightsList({ insights }: InsightsListProps) {
  if (!insights || insights.length === 0) return null;

  return (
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
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginBottom: Spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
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
