import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/auth.store';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { user } = useAuthStore();

  const today = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  
  // Formatear primera letra mayúscula (ej: lunes -> Lunes)
  const formattedDate = today.charAt(0).toUpperCase() + today.slice(1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Prep ICFES</Text>
            <Text style={styles.date}>{formattedDate}</Text>
          </View>
          <TouchableOpacity style={styles.profileAvatar}>
            <Ionicons name="person" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>¡Hola, {user?.first_name || 'Estudiante'}!</Text>
          <Text style={styles.greetingSub}>Estás a solo un paso de tu meta. Sigue así.</Text>
        </View>

        {/* Progress Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Tu Nivel General</Text>
          <Text style={styles.cardDescription}>
            Has completado el 75% de tu preparación para el ICFES. Tu desempeño es superior al promedio en Lectura Crítica.
          </Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: '75%' }]} />
            </View>
            <Text style={styles.progressText}>75%</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.actionsScroll} contentContainerStyle={styles.actionsContainer}>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: Colors.primary }]}>
            <Ionicons name="flash" size={24} color={Colors.onPrimary} />
            <Text style={styles.actionTitlePrimary}>Nuevo Simulacro</Text>
            <Text style={styles.actionDescPrimary}>Crea una sesión</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionCard}>
            <Ionicons name="timer-outline" size={24} color={Colors.primary} />
            <Text style={styles.actionTitle}>Simulacro Rápido</Text>
            <Text style={styles.actionDesc}>15 pregs, 20 min</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <Ionicons name="analytics-outline" size={24} color={Colors.primary} />
            <Text style={styles.actionTitle}>Análisis IA</Text>
            <Text style={styles.actionDesc}>Revisa debilidades</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Subjects */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Materias de Estudio</Text>
        </View>

        <View style={styles.subjectsGrid}>
          <SubjectCard 
            title="Matemáticas" 
            desc="Geometría, Álgebra y Estadística." 
            icon="calculator-outline" 
            color="#4361EE" 
          />
          <SubjectCard 
            title="Lectura Crítica" 
            desc="Análisis textual y comprensión." 
            icon="book-outline" 
            color="#F72585" 
          />
          <SubjectCard 
            title="Ciencias Naturales" 
            desc="Física, Química y Biología." 
            icon="leaf-outline" 
            color="#06D6A0" 
          />
          <SubjectCard 
            title="Sociales" 
            desc="Historia, Geografía y Ciudadanas." 
            icon="globe-outline" 
            color="#7209B7" 
          />
          <SubjectCard 
            title="Inglés" 
            desc="Gramática y Comprensión Lectora." 
            icon="language-outline" 
            color="#3A86FF" 
          />
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// Subcomponente local para materias
function SubjectCard({ title, desc, icon, color }: { title: string, desc: string, icon: any, color: string }) {
  return (
    <TouchableOpacity style={styles.subjectCard} activeOpacity={0.7}>
      <View style={[styles.subjectIconContainer, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={styles.subjectInfo}>
        <Text style={styles.subjectTitle}>{title}</Text>
        <Text style={styles.subjectDesc}>{desc}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.outlineVariant} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  brand: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  date: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greetingSection: {
    marginBottom: Spacing.xl,
  },
  greetingTitle: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  greetingSub: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    marginBottom: Spacing.xl,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1,
  },
  cardTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  cardDescription: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceDim,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.secondary, // Vibrant Yellow
    borderRadius: Radius.full,
  },
  progressText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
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
    height: 120,
    justifyContent: 'space-between',
  },
  actionTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  actionDesc: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  actionTitlePrimary: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.onPrimary,
  },
  actionDescPrimary: {
    fontSize: Typography.xs,
    color: Colors.onPrimary,
    opacity: 0.8,
  },
  subjectsGrid: {
    gap: Spacing.md,
  },
  subjectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  subjectIconContainer: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  subjectDesc: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
});
