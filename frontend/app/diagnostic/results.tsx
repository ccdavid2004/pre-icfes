import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows, Gradients } from '../../constants/theme';
import { diagnosticService } from '../../services/diagnostic.service';
import { LinearGradient } from 'expo-linear-gradient';

export default function DiagnosticResultsScreen() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      const status = await diagnosticService.getStatus();
      if (!status.diagnostic_completed) {
        Alert.alert('Incompleto', 'Debes completar las 5 materias para ver los resultados.');
        router.replace('/diagnostic');
        return;
      }
      setData(status);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los resultados.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const profile = data?.adaptive_profile;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tu Perfil Inicial</Text>
        <TouchableOpacity style={styles.shareBtn}>
          <Ionicons name="share-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Baseline Hero */}
        <LinearGradient colors={Gradients.primary} style={styles.heroCard}>
          <Text style={styles.heroLabel}>Tu Baseline Score</Text>
          <Text style={styles.heroScore}>{profile?.baseline_score || 0}</Text>
          <Text style={styles.heroSub}>Escala ICFES (0 - 500)</Text>
          
          <View style={styles.heroStats}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatVal}>{profile?.global_precision}%</Text>
              <Text style={styles.heroStatLab}>Precisión</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatVal}>{profile?.total_time_minutes}m</Text>
              <Text style={styles.heroStatLab}>Tiempo Total</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Strengths & Weaknesses */}
        <View style={styles.row}>
          <View style={[styles.miniCard, { borderLeftColor: Colors.success }]}>
            <Ionicons name="trending-up" size={20} color={Colors.success} />
            <Text style={styles.miniCardLabel}>Fortaleza</Text>
            <Text style={styles.miniCardVal}>{profile?.top_subject}</Text>
          </View>
          <View style={[styles.miniCard, { borderLeftColor: Colors.error }]}>
            <Ionicons name="alert-circle" size={20} color={Colors.error} />
            <Text style={styles.miniCardLabel}>Debilidad</Text>
            <Text style={styles.miniCardVal}>{profile?.weakest_subject}</Text>
          </View>
        </View>

        {/* Patterns */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patrones Detectados</Text>
          {profile?.detected_patterns?.map((pattern: string, idx: number) => (
            <View key={idx} style={styles.patternItem}>
              <Ionicons name="bulb-outline" size={20} color={Colors.secondary} />
              <Text style={styles.patternText}>{pattern}</Text>
            </View>
          ))}
          {(!profile?.detected_patterns || profile.detected_patterns.length === 0) && (
            <Text style={styles.emptyText}>No se detectaron patrones inusuales. ¡Mantén la consistencia!</Text>
          )}
        </View>

        {/* Subject Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Desglose por Materia</Text>
          {profile?.subject_breakdown?.map((subj: any, idx: number) => (
            <View key={idx} style={styles.subjectRow}>
              <View style={styles.subjectInfo}>
                <Text style={styles.subjectName}>{subj.subject}</Text>
                <Text style={styles.subjectMeta}>{subj.score} pts • {subj.time_per_question}s / preg</Text>
              </View>
              <View style={styles.subjectProgress}>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${subj.precision}%`, backgroundColor: subj.precision > 70 ? Colors.success : subj.precision > 50 ? Colors.secondary : Colors.error }]} />
                </View>
                <Text style={styles.barPerc}>{subj.precision}%</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.actionBtn} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.actionBtnText}>Empezar Plan de 60 Días</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  backBtn: { padding: Spacing.xs },
  headerTitle: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary },
  shareBtn: { padding: Spacing.xs },
  content: { padding: Spacing.lg },
  heroCard: { padding: Spacing.xl, borderRadius: Radius.xl, alignItems: 'center', marginBottom: Spacing.lg, ...Shadows.lg },
  heroLabel: { color: Colors.onPrimary, fontSize: Typography.sm, opacity: 0.9, marginBottom: Spacing.xs },
  heroScore: { color: Colors.onPrimary, fontSize: 64, fontWeight: '900', marginBottom: 4 },
  heroSub: { color: Colors.onPrimary, fontSize: Typography.xs, opacity: 0.8, marginBottom: Spacing.xl },
  heroStats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: Radius.lg, paddingVertical: Spacing.md, width: '100%' },
  heroStatItem: { flex: 1, alignItems: 'center' },
  heroStatVal: { color: Colors.onPrimary, fontSize: Typography.lg, fontWeight: 'bold' },
  heroStatLab: { color: Colors.onPrimary, fontSize: Typography.caption, opacity: 0.7, marginTop: 2 },
  heroStatDivider: { width: 1, height: '60%', backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'center' },
  row: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  miniCard: { flex: 1, backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: Radius.lg, borderLeftWidth: 4, ...Shadows.sm },
  miniCardLabel: { fontSize: 10, color: Colors.textSecondary, textTransform: 'uppercase', marginBottom: 4 },
  miniCardVal: { fontSize: Typography.sm, fontWeight: 'bold', color: Colors.textPrimary },
  section: { backgroundColor: Colors.surface, padding: Spacing.lg, borderRadius: Radius.xl, marginBottom: Spacing.lg, ...Shadows.sm },
  sectionTitle: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  patternItem: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm, alignItems: 'flex-start' },
  patternText: { flex: 1, fontSize: Typography.sm, color: Colors.textSecondary, lineHeight: 20 },
  emptyText: { fontSize: Typography.sm, color: Colors.textSecondary, fontStyle: 'italic', textAlign: 'center' },
  subjectRow: { marginBottom: Spacing.md },
  subjectInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  subjectName: { fontSize: Typography.sm, fontWeight: 'bold', color: Colors.textPrimary },
  subjectMeta: { fontSize: 10, color: Colors.textSecondary },
  subjectProgress: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  barBg: { flex: 1, height: 6, backgroundColor: Colors.outlineVariant, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  barPerc: { fontSize: 10, fontWeight: 'bold', color: Colors.textPrimary, width: 30 },
  actionBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: Radius.full, alignItems: 'center', marginTop: Spacing.md, marginBottom: 40 },
  actionBtnText: { color: Colors.onPrimary, fontSize: Typography.base, fontWeight: 'bold' },
});
