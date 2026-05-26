import React from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

export function PetMascot({
  streak,
  level,
  xp,
}: {
  streak: number;
  level: number;
  xp: number;
}) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const glowAnim = React.useRef(new Animated.Value(1)).current;
  const prevLevel = React.useRef(level);
  const prevStreak = React.useRef(streak);

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  React.useEffect(() => {
    const levelChanged = prevLevel.current !== level;
    const streakChanged = prevStreak.current !== streak;

    if (levelChanged || streakChanged) {
      Animated.sequence([
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1.3,
            useNativeDriver: true,
            friction: 3,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.2,
            duration: 150,
            useNativeDriver: true,
          }),
        ]),

        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),

        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      prevLevel.current = level;
      prevStreak.current = streak;
    }
  }, [level, streak, scaleAnim, glowAnim]);

  // Determinar aspecto según nivel y racha
  let mascotEmoji = '🥚';
  let mascotName = 'Huevo Dormilón';
  let mascotDesc = '¡Completa tu primer día para que nazca!';

  // 🧠 NIVEL TIENE PRIORIDAD (evolución real)
  if (level >= 10) {
    mascotEmoji = '🧙‍♂️';
    mascotName = 'Maestro ICFES';
    mascotDesc = 'Has dominado el sistema de aprendizaje.';
  } else if (level >= 7) {
    mascotEmoji = '🦸‍♂️';
    mascotName = 'Genio Avanzado';
    mascotDesc = 'Tu conocimiento está en nivel experto.';
  } else if (level >= 4) {
    mascotEmoji = '🧠';
    mascotName = 'Estudiante Fuerte';
    mascotDesc = 'Tienes un rendimiento sólido.';
  } else if (level >= 2) {
    mascotEmoji = '🐥';
    mascotName = 'Aprendiz Activo';
    mascotDesc = 'Estás progresando rápido.';
  }

  // 🔥 STREAK MODIFICA ESTADO (overlay de energía)
  if (streak >= 7) {
    mascotDesc += ' 🔥 Racha legendaria activa';
  } else if (streak >= 3) {
    mascotDesc += ' ⚡ Buen ritmo de estudio';
  } else if (streak === 0) {
    mascotDesc = '⚠️ Retoma tu ritmo de estudio';
  }

  return (
    <View style={styles.mascotContainer}>
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
          opacity: glowAnim,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.mascotEmoji}>
            {streak >= 7 ? '✨' + mascotEmoji : mascotEmoji}
          </Text>
        </View>
      </Animated.View>
      <Text style={styles.mascotName}>{mascotName}</Text>
      <Text style={styles.mascotDesc}>{mascotDesc}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mascotContainer: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    marginBottom: Spacing.xl,
    ...Shadows.sm,
  },
  mascotEmoji: {
    fontSize: 42,
    marginBottom: Spacing.sm,
  },
  mascotName: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold as any,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  mascotDesc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.base * 1.3,
  },
});
