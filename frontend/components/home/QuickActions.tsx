import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { router } from 'expo-router';

export function QuickActions() {
  return (
    <>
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
    </>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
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
});
