import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Colors, Typography, Spacing, Radius, Shadows, Gradients } from '../../constants/theme';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { quizService } from '../../services/quiz.service';

const STUDY_GUIDES = {
  'Matemáticas': [
    { title: 'Regla de Tres Simple', content: 'Si A equivale a B, entonces C equivale a D. Se resuelve multiplicando cruzado: (B * C) / A = D. Útil para porcentajes y proporciones.', icon: 'calculator' },
    { title: 'Teorema de Pitágoras', content: 'En un triángulo rectángulo, el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos: a² + b² = c².', icon: 'triangle' },
    { title: 'Probabilidad Básica', content: 'P(A) = Casos favorables / Casos posibles totales. Recuerda que la probabilidad siempre es un número entre 0 y 1.', icon: 'dice' }
  ],
  'Lectura Crítica': [
    { title: 'Identificar Tesis', content: 'Busca la idea principal que el autor intenta defender. Suele estar en el primer o último párrafo del texto.', icon: 'book' },
    { title: 'Inferencia', content: 'No te quedes con lo literal. Deduce conclusiones a partir de las pistas que el texto sugiere sin decirlas explícitamente.', icon: 'search' },
    { title: 'Conectores Lógicos', content: 'Presta atención a palabras como "Sin embargo", "Por lo tanto", "Además". Cambian completamente el sentido de la oración.', icon: 'link' }
  ],
  'Ciencias Naturales': [
    { title: 'Leyes de Newton', content: '1. Inercia (todo cuerpo se mantiene en reposo/movimiento). 2. Fuerza = masa * aceleración. 3. Acción y reacción.', icon: 'planet' },
    { title: 'Gases Ideales', content: 'PV = nRT (Presión * Volumen = moles * Constante * Temperatura). Si la temperatura sube y el volumen es fijo, la presión sube.', icon: 'flask' },
    { title: 'Flujo de Energía', content: 'En una red trófica, solo el 10% de la energía pasa de un eslabón al siguiente. Los productores (plantas) tienen la mayor energía.', icon: 'leaf' }
  ],
  'Sociales y Ciudadanas': [
    { title: 'Mecanismos de Participación', content: 'Voto, Plebiscito, Referendo, Consulta popular, Cabildo abierto, Iniciativa legislativa y Revocatoria del mandato.', icon: 'people' },
    { title: 'Ramas del Poder', content: 'Ejecutiva (Presidente/Alcaldes), Legislativa (Congreso/Asambleas), Judicial (Cortes/Jueces). Se controlan mutuamente.', icon: 'business' },
    { title: 'Acción de Tutela', content: 'Mecanismo rápido y efectivo para proteger los Derechos Fundamentales (vida, salud, libre desarrollo) cuando son vulnerados.', icon: 'shield-checkmark' }
  ],
  'Inglés': [
    { title: 'Tiempos Verbales', content: 'Present Simple (Rutinas/Hechos) vs Present Continuous (Acciones ocurriendo en el momento actual).', icon: 'time' },
    { title: 'Falsos Amigos', content: 'Actual = Real (no actual). Sensible = Sensato. Carpet = Alfombra (no carpeta). Exit = Salida (no éxito).', icon: 'language' },
    { title: 'Wh- Questions', content: 'Who (Quién), What (Qué), Where (Dónde), When (Cuándo), Why (Por qué), How (Cómo).', icon: 'help-circle' }
  ]
};

export default function ConceptStudyScreen() {
  const { taskId, subjectName } = useLocalSearchParams();
  const [concepts, setConcepts] = useState<any[]>([]);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    // Si no llega materia, asumimos que es matemáticas por defecto o para una prueba
    const guideName = subjectName ? (subjectName as string) : 'Matemáticas';
    setConcepts(STUDY_GUIDES[guideName as keyof typeof STUDY_GUIDES] || STUDY_GUIDES['Matemáticas']);
  }, [subjectName]);

  const handleComplete = async () => {
    setIsCompleting(true);
    if (taskId) {
      try {
        await quizService.completeTask(taskId as string);
      } catch (err) {
        console.error('Error completando tarea:', err);
      }
    }
    setIsCompleting(false);
    alert('¡Excelente repaso! Has dominado estos conceptos. 🧠');
    router.back();
  };

  return (
    <ScreenContainer withPadding={false} backgroundColor={Colors.background}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient colors={Gradients.primary} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={Colors.onPrimary} />
          </TouchableOpacity>
          <View style={styles.iconWrapper}>
            <Ionicons name="bulb" size={40} color={Colors.secondary} />
          </View>
          <Text style={styles.headerTitle}>Reto de Conceptos</Text>
          <Text style={styles.headerSubtitle}>
            Fórmulas y claves de {subjectName || 'Matemáticas'} basadas en tus puntos débiles.
          </Text>
        </LinearGradient>

        <View style={styles.content}>
          <Text style={styles.instructionText}>
            Lee atentamente estas tarjetas. Entender la lógica detrás de ellas mejorará tus puntajes exponencialmente.
          </Text>

          {concepts.map((concept, idx) => (
            <View key={idx} style={styles.conceptCard}>
              <View style={styles.conceptHeader}>
                <View style={styles.conceptIconBox}>
                  <Ionicons name={concept.icon} size={24} color={Colors.primary} />
                </View>
                <Text style={styles.conceptTitle}>{concept.title}</Text>
              </View>
              <Text style={styles.conceptBody}>{concept.content}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.completeBtn, isCompleting && styles.completeBtnDisabled]} 
            onPress={handleComplete}
            disabled={isCompleting}
          >
            <Ionicons name="checkmark-circle" size={20} color={Colors.onPrimary} />
            <Text style={styles.completeBtnText}>
              {isCompleting ? 'Guardando...' : 'Comprendido'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: Colors.onPrimary,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.onPrimary,
    textAlign: 'center',
    opacity: 0.8,
    marginTop: Spacing.sm,
    lineHeight: 20,
    paddingHorizontal: Spacing.md,
  },
  content: {
    padding: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  instructionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  conceptCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  conceptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: 12,
  },
  conceptIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  conceptTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    flex: 1,
  },
  conceptBody: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
  },
  completeBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: Radius.full,
    gap: 8,
    ...Shadows.md,
  },
  completeBtnDisabled: {
    opacity: 0.7,
  },
  completeBtnText: {
    color: Colors.onPrimary,
    fontSize: 16,
    fontWeight: 'bold',
  }
});
