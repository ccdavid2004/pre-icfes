import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useOnboardingStore } from '../../store/onboarding.store';
import api from '../../services/api';

const ALL_SUBJECTS = [
  { id: 'matematicas', label: 'Matemáticas', icon: 'calculator', color: '#2196F3' },
  { id: 'lectura', label: 'Lectura Crítica', icon: 'book', color: '#9C27B0' },
  { id: 'ciencias', label: 'Ciencias Naturales', icon: 'flask', color: '#4CAF50' },
  { id: 'sociales', label: 'Sociales & Ciudadanas', icon: 'earth', color: '#FF9800' },
  { id: 'ingles', label: 'Inglés', icon: 'language', color: '#00BCD4' },
];

export default function OnboardingSubjects() {
  const router = useRouter();
  const { goalData } = useOnboardingStore();
  const [strengths, setStrengths] = useState<string[]>([]);
  const [weaknesses, setWeaknesses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleStrength = (id: string) => {
    setWeaknesses(prev => prev.filter(w => w !== id));
    setStrengths(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const toggleWeakness = (id: string) => {
    setStrengths(prev => prev.filter(s => s !== id));
    setWeaknesses(prev => prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]);
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await api.post('/goals', {
        target_score: goalData.targetScore || 400,
        daily_hours: goalData.dailyHours || 1.5,
        weak_subjects: weaknesses,
        strong_subjects: strengths,
      });
      router.replace('/(tabs)');
    } catch (err: any) {
      Alert.alert('Error', 'No se pudieron guardar tus metas. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const getSubjectState = (id: string) => {
    if (strengths.includes(id)) return 'strength';
    if (weaknesses.includes(id)) return 'weakness';
    return 'neutral';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '100%' }]} />
        </View>
        <Text style={styles.stepLabel}>4 de 4</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Text style={styles.emoji}>📚</Text>
          <Text style={styles.title}>¿En qué materias estás mejor y peor?</Text>
          <Text style={styles.subtitle}>Sé honesto — esto ajusta tu plan de estudio para maximizar tu puntaje</Text>
        </View>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.success }]} />
            <Text style={styles.legendText}>Fortaleza</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: Colors.error }]} />
            <Text style={styles.legendText}>A mejorar</Text>
          </View>
        </View>

        <View style={styles.subjectsList}>
          {ALL_SUBJECTS.map((subj) => {
            const state = getSubjectState(subj.id);
            return (
              <View key={subj.id} style={[styles.subjectRow, state === 'strength' && styles.subjectStrength, state === 'weakness' && styles.subjectWeakness]}>
                <View style={[styles.subjectIcon, { backgroundColor: subj.color + '20' }]}>
                  <Ionicons name={subj.icon as any} size={22} color={subj.color} />
                </View>
                <Text style={styles.subjectLabel}>{subj.label}</Text>
                <View style={styles.subjectActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, strengths.includes(subj.id) && styles.actionBtnGreen]}
                    onPress={() => toggleStrength(subj.id)}
                  >
                    <Ionicons name="thumbs-up" size={16} color={strengths.includes(subj.id) ? '#fff' : Colors.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, weaknesses.includes(subj.id) && styles.actionBtnRed]}
                    onPress={() => toggleWeakness(subj.id)}
                  >
                    <Ionicons name="thumbs-down" size={16} color={weaknesses.includes(subj.id) ? '#fff' : Colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {weaknesses.length > 0 && (
          <View style={styles.insightBox}>
            <Ionicons name="bulb" size={18} color={Colors.secondary} />
            <Text style={styles.insightText}>
              Enfocaremos el <Text style={styles.insightBold}>60%</Text> de tu plan en {weaknesses.map(w => ALL_SUBJECTS.find(s => s.id === w)?.label).join(', ')}.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.finishBtn, loading && { opacity: 0.7 }]} onPress={handleFinish} disabled={loading} activeOpacity={0.85}>
          <Ionicons name="rocket" size={20} color={Colors.primary} />
          <Text style={styles.finishText}>{loading ? 'Creando tu plan...' : '¡Crear mi plan personalizado!'}</Text>
        </TouchableOpacity>
        <Text style={styles.footerNote}>Siempre podrás cambiar esto desde tu perfil</Text>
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
  content: { padding: Spacing.xl, paddingBottom: 140 },
  titleSection: { alignItems: 'center', marginBottom: Spacing.xl },
  emoji: { fontSize: 52, marginBottom: Spacing.md },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center', lineHeight: Typography.base * 1.4 },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.xl, marginBottom: Spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: Typography.xs, color: Colors.textSecondary },
  subjectsList: { gap: Spacing.sm },
  subjectRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 2, borderColor: Colors.outlineVariant, gap: Spacing.md, ...Shadows.sm },
  subjectStrength: { borderColor: Colors.success + '80', backgroundColor: '#F0FAF0' },
  subjectWeakness: { borderColor: Colors.error + '80', backgroundColor: '#FFF5F5' },
  subjectIcon: { width: 42, height: 42, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  subjectLabel: { flex: 1, fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.textPrimary },
  subjectActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.outlineVariant + '50', alignItems: 'center', justifyContent: 'center' },
  actionBtnGreen: { backgroundColor: Colors.success },
  actionBtnRed: { backgroundColor: Colors.error },
  insightBox: { flexDirection: 'row', backgroundColor: Colors.secondary + '20', padding: Spacing.md, borderRadius: Radius.lg, gap: Spacing.sm, alignItems: 'flex-start', marginTop: Spacing.xl, borderWidth: 1, borderColor: Colors.secondary + '50' },
  insightText: { flex: 1, fontSize: Typography.sm, color: Colors.textPrimary, lineHeight: Typography.base * 1.4 },
  insightBold: { fontWeight: Typography.bold, color: Colors.primary },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: Spacing.xl, backgroundColor: Colors.background, borderTopWidth: 1, borderTopColor: Colors.outlineVariant, gap: Spacing.sm },
  finishBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, paddingVertical: Spacing.md, borderRadius: Radius.full, gap: Spacing.sm },
  finishText: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.primary },
  footerNote: { fontSize: Typography.xs, color: Colors.textSecondary, textAlign: 'center' },
});
