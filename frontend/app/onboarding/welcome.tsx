import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Gradients } from '../../constants/theme';

export default function OnboardingWelcome() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#001a3a', '#003366', '#005BB5']} style={styles.gradient}>

        {/* Logo / Branding */}
        <View style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="school" size={48} color={Colors.secondary} />
          </View>
          <Text style={styles.appName}>Prep ICFES</Text>
          <Text style={styles.tagline}>Tu entrenador personal para el Saber 11</Text>
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
          {[
            { icon: 'bulb', text: 'Diagnóstico personalizado de tu nivel' },
            { icon: 'trending-up', text: 'Plan de estudio de 60 días adaptativo' },
            { icon: 'trophy', text: 'Simulacros tipo ICFES reales' },
            { icon: 'flash', text: 'Retos diarios y sistema de logros' },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon as any} size={20} color={Colors.secondary} />
              </View>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.ctaButton}
            activeOpacity={0.85}
            onPress={() => router.push('/onboarding/goal')}
          >
            <Text style={styles.ctaText}>¡Comenzar mi preparación!</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.disclaimer}>
            Configuración rápida — menos de 2 minutos
          </Text>
        </View>

      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.xxl },
  logoSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,215,0,0.12)',
    borderWidth: 2,
    borderColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  appName: {
    fontSize: 36,
    fontWeight: Typography.bold,
    color: Colors.onPrimary,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: Typography.sm,
    color: Colors.onPrimary,
    opacity: 0.75,
    textAlign: 'center',
    lineHeight: Typography.base * 1.4,
    paddingHorizontal: Spacing.lg,
  },
  featuresSection: {
    gap: Spacing.md,
    marginVertical: Spacing.xxl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,215,0,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: Typography.sm,
    color: Colors.onPrimary,
    opacity: 0.9,
    flex: 1,
  },
  footer: {
    gap: Spacing.md,
    alignItems: 'center',
    paddingBottom: Spacing.lg,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    borderRadius: Radius.full,
    gap: Spacing.sm,
    width: '100%',
    justifyContent: 'center',
  },
  ctaText: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  disclaimer: {
    fontSize: Typography.xs,
    color: Colors.onPrimary,
    opacity: 0.5,
  },
});
