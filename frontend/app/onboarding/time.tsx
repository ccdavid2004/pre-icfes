import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useOnboardingStore } from '../../store/onboarding.store';

const DAILY_HOURS_OPTIONS = [
  { value: 0.5, label: '30 min/día', desc: 'Poco tiempo, aprovecha bien' },
  { value: 1, label: '1 hora/día', desc: 'Ritmo equilibrado' },
  { value: 1.5, label: '1.5 horas/día', desc: 'Muy buena dedicación' },
  { value: 2, label: '2+ horas/día', desc: 'Intensivo, máximo avance' },
];

const MONTHS_OPTIONS = [
  { value: 1, label: '1 mes', urgent: true },
  { value: 2, label: '2 meses', urgent: false },
  { value: 3, label: '3 meses', urgent: false },
  { value: 6, label: '6 meses', urgent: false },
];

export default function OnboardingTime() {
  const router = useRouter();
  const { setGoalData, goalData } = useOnboardingStore();
  const [hours, setHours] = useState<number>(goalData.dailyHours || 1.5);
  const [months, setMonths] = useState<number>(goalData.monthsToExam || 3);

  const handleNext = () => {
    setGoalData({ dailyHours: hours, monthsToExam: months });
    router.push('/onboarding/subjects');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '50%' }]} />
        </View>
        <Text style={styles.stepLabel}>2 de 4</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Text style={styles.emoji}>⏰</Text>
          <Text style={styles.title}>¿Cuánto tiempo tienes para estudiar?</Text>
          <Text style={styles.subtitle}>Adaptamos tu ruta según tu disponibilidad real</Text>
        </View>

        <Text style={styles.sectionLabel}>Tiempo de estudio por día</Text>
        <View style={styles.optionsList}>
          {DAILY_HOURS_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.optionRow, hours === opt.value && styles.optionRowSelected]}
              onPress={() => setHours(opt.value)}
              activeOpacity={0.8}
            >
              <View>
                <Text style={[styles.optionLabel, hours === opt.value && styles.selectedText]}>{opt.label}</Text>
                <Text style={[styles.optionDesc, hours === opt.value && styles.selectedDescText]}>{opt.desc}</Text>
              </View>
              {hours === opt.value && <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { marginTop: Spacing.xl }]}>¿Cuánto tiempo falta para tu examen?</Text>
        <View style={styles.monthsGrid}>
          {MONTHS_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.monthCard, months === opt.value && styles.monthCardSelected]}
              onPress={() => setMonths(opt.value)}
              activeOpacity={0.8}
            >
              <Text style={[styles.monthLabel, months === opt.value && styles.selectedText]}>{opt.label}</Text>
              {opt.urgent && <Text style={styles.urgentTag}>¡Urgente!</Text>}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.summaryBox}>
          <Ionicons name="flash" size={20} color={Colors.secondary} />
          <Text style={styles.summaryText}>
            Con <Text style={styles.summaryBold}>{hours}h/día</Text> y <Text style={styles.summaryBold}>{months} {months === 1 ? 'mes' : 'meses'}</Text>, completarás aproximadamente <Text style={styles.summaryBold}>{Math.round(hours * 30 * months)} horas</Text> de preparación.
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
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md },
  backBtn: { padding: Spacing.xs },
  progressBar: { flex: 1, height: 6, backgroundColor: Colors.outlineVariant, borderRadius: Radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: Radius.full },
  stepLabel: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: Typography.medium },
  content: { padding: Spacing.xl, paddingBottom: 120 },
  titleSection: { alignItems: 'center', marginBottom: Spacing.xxl },
  emoji: { fontSize: 52, marginBottom: Spacing.md },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center', lineHeight: Typography.base * 1.4 },
  sectionLabel: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  optionsList: { gap: Spacing.sm },
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 2, borderColor: Colors.outlineVariant, ...Shadows.sm },
  optionRowSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryContainer },
  optionLabel: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.textPrimary },
  optionDesc: { fontSize: Typography.xs, color: Colors.textSecondary },
  selectedText: { color: Colors.primary },
  selectedDescText: { color: Colors.primary, opacity: 0.75 },
  monthsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  monthCard: { flex: 1, minWidth: '45%', backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center', borderWidth: 2, borderColor: Colors.outlineVariant, ...Shadows.sm },
  monthCardSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryContainer },
  monthLabel: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary },
  urgentTag: { fontSize: Typography.xs, color: Colors.error, marginTop: 2, fontWeight: Typography.semibold },
  summaryBox: { flexDirection: 'row', backgroundColor: Colors.primary + '10', padding: Spacing.md, borderRadius: Radius.lg, gap: Spacing.sm, alignItems: 'flex-start', marginTop: Spacing.xl },
  summaryText: { flex: 1, fontSize: Typography.sm, color: Colors.textPrimary, lineHeight: Typography.base * 1.4 },
  summaryBold: { fontWeight: Typography.bold, color: Colors.primary },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: Spacing.xl, backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.outlineVariant },
  nextBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, paddingVertical: Spacing.md, borderRadius: Radius.full, gap: Spacing.sm },
  nextText: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.primary },
});
