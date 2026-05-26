import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useOnboardingStore } from '../../store/onboarding.store';

const SCORE_OPTIONS = [
  { value: 350, label: '350 pts', desc: 'Aprobar el examen', icon: 'checkmark-circle' },
  { value: 400, label: '400 pts', desc: 'Promedio nacional', icon: 'school' },
  { value: 450, label: '450 pts', desc: 'Acceso a U. pública', icon: 'business' },
  { value: 490, label: '490+ pts', desc: 'Top 10% del país', icon: 'trophy' },
];

export default function OnboardingGoal() {
  const router = useRouter();
  const { setGoalData, goalData } = useOnboardingStore();
  const [selected, setSelected] = useState<number>(goalData.targetScore || 400);

  const handleNext = () => {
    setGoalData({ targetScore: selected });
    router.push('/onboarding/time');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '25%' }]} />
        </View>
        <Text style={styles.stepLabel}>1 de 4</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Text style={styles.emoji}>🎯</Text>
          <Text style={styles.title}>¿Cuál es tu meta en el ICFES?</Text>
          <Text style={styles.subtitle}>
            Esto nos ayuda a personalizar tu plan de estudio
          </Text>
        </View>

        <View style={styles.optionsGrid}>
          {SCORE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.optionCard, selected === opt.value && styles.optionCardSelected]}
              onPress={() => setSelected(opt.value)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={opt.icon as any}
                size={28}
                color={selected === opt.value ? Colors.onPrimary : Colors.primary}
              />
              <Text style={[styles.optionScore, selected === opt.value && styles.optionTextSelected]}>
                {opt.label}
              </Text>
              <Text style={[styles.optionDesc, selected === opt.value && styles.optionDescSelected]}>
                {opt.desc}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={18} color={Colors.primary} />
          <Text style={styles.infoText}>
            El puntaje promedio nacional en el Saber 11 es de{' '}
            <Text style={styles.infoHighlight}>256 puntos</Text>. Tu meta de{' '}
            <Text style={styles.infoHighlight}>{selected} pts</Text> te ubica en el{' '}
            <Text style={styles.infoHighlight}>
              {selected >= 490 ? 'top 10%' : selected >= 450 ? 'top 25%' : selected >= 400 ? 'top 40%' : 'promedio'}
            </Text> del país.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
          <Text style={styles.nextText}>Siguiente</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  backBtn: { padding: Spacing.xs },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.outlineVariant,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  stepLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  content: { padding: Spacing.xl, paddingBottom: 120 },
  titleSection: { alignItems: 'center', marginBottom: Spacing.xxl },
  emoji: { fontSize: 52, marginBottom: Spacing.md },
  title: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.base * 1.4,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  optionCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  optionCardSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionScore: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  optionDesc: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  optionTextSelected: { color: Colors.onPrimary },
  optionDescSelected: { color: Colors.onPrimary, opacity: 0.8 },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: Colors.primaryContainer,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: Typography.xs,
    color: Colors.onPrimaryContainer,
    lineHeight: Typography.sm * 1.4,
  },
  infoHighlight: { fontWeight: Typography.bold, color: Colors.primary },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.xl,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.secondary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    gap: Spacing.sm,
  },
  nextText: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
});
