import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { diagnosticService } from '../../services/diagnostic.service';

const ALL_SUBJECTS = [
  { id: 'Matemáticas', label: 'Matemáticas', icon: 'calculator', color: '#FFC107' },
  { id: 'Lectura Crítica', label: 'Lectura Crítica', icon: 'book', color: '#F44336' },
  { id: 'Ciencias Naturales', label: 'Ciencias Naturales', icon: 'flask', color: '#2196F3' },
  { id: 'Sociales y Ciudadanas', label: 'Sociales y Ciudadanas', icon: 'earth', color: '#4CAF50' },
  { id: 'Inglés', label: 'Inglés', icon: 'language', color: '#9C27B0' },
];

export default function DiagnosticScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState<string | null>(null);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    setIsLoading(true);
    try {
      const data = await diagnosticService.getStatus();
      setStatus(data);
      if (data.diagnostic_completed) {
        router.replace('/diagnostic/results');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el estado del diagnóstico.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStart = async (subjectName: string) => {
    if (isStarting) return;
    setIsStarting(subjectName);
    try {
      const { quiz_id } = await diagnosticService.startDiagnostic(subjectName);
      router.push({
        pathname: '/quiz/[id]',
        params: { 
          id: quiz_id, 
          isDiagnostic: 'true',
          subjectName: subjectName 
        }
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo generar la prueba de diagnóstico.');
    } finally {
      setIsStarting(null);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const doneCount = status?.diagnosed_subjects?.length || 0;
  const progress = (doneCount / ALL_SUBJECTS.length) * 100;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fase de Diagnóstico</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Text style={styles.heroEmoji}>🎯</Text>
          <Text style={styles.title}>Evaluemos tu nivel actual</Text>
          <Text style={styles.subtitle}>
            Para crear tu plan de 60 días, necesitamos medir tus conocimientos con pruebas de 20 preguntas por materia.
          </Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progreso general</Text>
              <Text style={styles.progressValue}>{doneCount} de {ALL_SUBJECTS.length}</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress}%` as any }]} />
            </View>
          </View>
        </View>

        <View style={styles.subjectsList}>
          {ALL_SUBJECTS.map((subj) => {
            const isDone = status?.diagnosed_subjects?.includes(subj.id);
            return (
              <View key={subj.id} style={[styles.subjectCard, isDone && styles.subjectCardDone]}>
                <View style={[styles.iconContainer, { backgroundColor: subj.color + '20' }]}>
                  <Ionicons name={subj.icon as any} size={24} color={subj.color} />
                </View>
                
                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectTitle}>{subj.label}</Text>
                  <Text style={styles.subjectDesc}>
                    {isDone ? 'Prueba completada' : '20 preguntas • ~20 min'}
                  </Text>
                </View>

                {isDone ? (
                  <View style={styles.doneBadge}>
                    <Ionicons name="checkmark" size={16} color={Colors.onPrimary} />
                  </View>
                ) : (
                  <TouchableOpacity 
                    style={styles.startBtn} 
                    onPress={() => handleStart(subj.id)}
                    disabled={isStarting !== null}
                  >
                    {isStarting === subj.id ? (
                      <ActivityIndicator size="small" color={Colors.primary} />
                    ) : (
                      <Text style={styles.startBtnText}>Empezar</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>

        {status?.diagnostic_completed && (
          <View style={styles.completedBox}>
            <Ionicons name="trophy" size={32} color="#6366f1" />
            <Text style={styles.completedTitle}>¡Diagnóstico Completado!</Text>
            <Text style={styles.completedDesc}>
              Hemos ajustado tu plan de estudio con base en estos resultados.
            </Text>
            <TouchableOpacity 
              style={styles.returnBtn} 
              onPress={() => router.replace('/diagnostic/results')}
            >
              <Text style={styles.returnBtnText}>Ver Resultados</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant },
  backBtn: { padding: Spacing.xs },
  headerTitle: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary },
  content: { padding: Spacing.lg, paddingBottom: 60 },
  heroSection: { alignItems: 'center', marginBottom: Spacing.xxl },
  heroEmoji: { fontSize: 48, marginBottom: Spacing.sm },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.xs },
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center', lineHeight: Typography.base * 1.4, marginBottom: Spacing.xl },
  progressContainer: { width: '100%', backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.outlineVariant, ...Shadows.sm },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  progressLabel: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.textPrimary },
  progressValue: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.primary },
  progressBarBg: { height: 8, backgroundColor: Colors.outlineVariant, borderRadius: Radius.full, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: Radius.full },
  subjectsList: { gap: Spacing.md },
  subjectCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.outlineVariant, ...Shadows.sm },
  subjectCardDone: { backgroundColor: Colors.surfaceDim, opacity: 0.8 },
  iconContainer: { width: 48, height: 48, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  subjectInfo: { flex: 1 },
  subjectTitle: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: 2 },
  subjectDesc: { fontSize: Typography.xs, color: Colors.textSecondary },
  startBtn: { backgroundColor: Colors.primaryContainer, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: Radius.full },
  startBtnText: { color: Colors.primary, fontSize: Typography.sm, fontWeight: Typography.bold },
  doneBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.success, justifyContent: 'center', alignItems: 'center' },
  completedBox: { marginTop: Spacing.xxl, backgroundColor: '#EEF2FF', padding: Spacing.xl, borderRadius: Radius.lg, alignItems: 'center', borderWidth: 2, borderColor: '#6366f130' },
  completedTitle: { fontSize: Typography.lg, fontWeight: Typography.bold, color: '#4338ca', marginTop: Spacing.sm, marginBottom: Spacing.xs },
  completedDesc: { fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.lg },
  returnBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: Radius.full },
  returnBtnText: { color: Colors.onPrimary, fontSize: Typography.base, fontWeight: Typography.bold },
});
