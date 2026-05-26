import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface QuizCardProps {
  title: string;
  description: string;
  subject: string;
  questionsCount: number;
  timeLimit: number;
  difficulty: string;
  color?: string;
  onPress: () => void;
  isRecommended?: boolean;
}

export function QuizCard({
  title,
  description,
  subject,
  questionsCount,
  timeLimit,
  difficulty,
  color = Colors.primary,
  onPress,
  isRecommended = false,
}: QuizCardProps) {
  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        isRecommended && { backgroundColor: color, ...Shadows.lg }
      ]} 
      activeOpacity={0.9} 
      onPress={onPress}
    >
      <View style={styles.content}>
        {isRecommended && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>RECOMENDADO</Text>
          </View>
        )}
        
        <Text style={[styles.title, isRecommended && styles.whiteText]}>
          {title}
        </Text>
        
        <Text style={[styles.desc, isRecommended && styles.whiteTextOpacity]} numberOfLines={2}>
          {description || `${questionsCount} preguntas • ${timeLimit} minutos`}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.infoRow}>
            <Ionicons 
              name="book-outline" 
              size={14} 
              color={isRecommended ? Colors.onPrimary : Colors.textSecondary} 
            />
            <Text style={[styles.infoText, isRecommended && styles.whiteTextOpacity]}>
              {subject}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons 
              name="stats-chart-outline" 
              size={14} 
              color={isRecommended ? Colors.onPrimary : Colors.textSecondary} 
            />
            <Text style={[styles.infoText, isRecommended && styles.whiteTextOpacity]}>
              {difficulty}
            </Text>
          </View>

          {isRecommended && (
            <View style={styles.startBtn}>
               <Ionicons name="play" size={14} color={color} />
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  content: {
    flexDirection: 'column',
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    marginBottom: Spacing.sm,
  },
  badgeText: {
    color: Colors.onPrimary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  title: {
    fontSize: Typography.lg,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  desc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  whiteText: {
    color: Colors.onPrimary,
  },
  whiteTextOpacity: {
    color: Colors.onPrimary,
    opacity: 0.8,
  },
  startBtn: {
    marginLeft: 'auto',
    backgroundColor: Colors.secondary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
