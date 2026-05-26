import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors, Spacing, Radius, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlanStore } from '../../store/plan.store';

export default function PetStatusScreen() {
  const { planData, equipReward } = usePlanStore();
  
  if (!planData) return null;

  const currentDay = planData.plan.current_day || 1;
  const currentLevel = planData.user?.level || 1;
  const inventory = planData.user?.inventory || [];

  // Umbrales de evolución
  const thresholds = [
    { day: 1, emoji: '🥚', name: 'Huevo Dormilón' },
    { day: 5, emoji: '🐣', name: 'Recién Nacido' },
    { day: 15, emoji: '🐥', name: 'Polluelo Sabio' },
    { day: 30, emoji: '🧠', name: 'Cerebro Atleta' },
    { day: 45, emoji: '🦸‍♂️', name: 'Héroe del ICFES' },
  ];

  const currentEvo = [...thresholds].reverse().find(t => currentDay >= t.day) || thresholds[0];
  const nextEvo = thresholds.find(t => t.day > currentDay);
  const daysMissing = nextEvo ? nextEvo.day - currentDay : 0;

  const equipped = inventory.filter((i: any) => i.is_equipped);
  const accessories = equipped.filter((i: any) => i.type === 'accessory');
  const aura = equipped.find((i: any) => i.type === 'aura');

  const toggleReward = (rewardId: number, isEquipped: boolean) => {
    equipReward(rewardId, !isEquipped);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Estado de tu Mascota</Text>
          <Text style={styles.subtitle}>Evoluciona con tu constancia diaria</Text>
        </View>

        <View style={styles.mascotCard}>
          <LinearGradient 
            colors={aura ? (aura.icon === '🔥' ? ['#FFCCBC', '#FF5722'] as any : ['#B2EBF2', '#00BCD4'] as any) : ['#F5F7FA', '#E4E7EB'] as any} 
            style={styles.mascotCircle}
          >
            <Text style={styles.mascotEmoji}>{currentEvo.emoji}</Text>
            {accessories.map((acc: any, idx: number) => (
              <Text key={idx} style={[styles.accessoryOverlay, { top: 40 + idx * -20 }]}>
                {acc.icon}
              </Text>
            ))}
          </LinearGradient>
          <Text style={styles.mascotName}>{currentEvo.name}</Text>
          <Text style={styles.mascotStatus}>Nivel {currentLevel} • Día {currentDay}</Text>
          
          <View style={styles.nextStepBox}>
             {nextEvo ? (
               <>
                 <Ionicons name="sparkles" size={24} color={Colors.secondary} />
                 <Text style={styles.nextStepText}>
                   ¡Faltan <Text style={{fontWeight: 'bold', color: Colors.primary}}>{daysMissing} días</Text> para tu siguiente evolución!
                 </Text>
               </>
             ) : (
               <Text style={styles.nextStepText}>¡Has alcanzado la forma máxima! 🏆</Text>
             )}
          </View>
        </View>

        <View style={styles.inventorySection}>
          <Text style={styles.sectionTitle}>Mi Armario</Text>
          <View style={styles.inventoryGrid}>
            {inventory.length === 0 && (
              <Text style={styles.emptyText}>Aún no has desbloqueado accesorios. ¡Sube de nivel!</Text>
            )}
            {inventory.map((item: any) => (
              <TouchableOpacity 
                key={item.reward_id} 
                style={[styles.inventoryItem, item.is_equipped && styles.itemEquipped]}
                onPress={() => toggleReward(item.reward_id, item.is_equipped)}
              >
                <Text style={styles.itemIcon}>{item.icon}</Text>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.is_equipped && (
                  <View style={styles.equippedBadge}>
                    <Text style={styles.equippedText}>PUESTO</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.adviceCard}>
          <Ionicons name="bulb-outline" size={24} color={Colors.primary} />
          <Text style={styles.adviceText}>
            Cada 5 niveles desbloqueas nuevos objetos para tu Cerebrito. ¡Sigue ganando XP!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.xl,
  },
  backBtn: {
    marginBottom: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  mascotCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl * 2,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  mascotCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  mascotEmoji: {
    fontSize: 100,
  },
  accessoryOverlay: {
    position: 'absolute',
    fontSize: 40,
    zIndex: 10,
  },
  mascotName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  mascotStatus: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  inventorySection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  inventoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  inventoryItem: {
    width: '30%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    ...Shadows.sm,
  },
  itemEquipped: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '05',
    borderWidth: 2,
  },
  itemIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  itemName: {
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  equippedBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: Colors.primary,
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  equippedText: {
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
  },
  nextStepBox: {
    marginTop: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EAF6',
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    gap: 12,
  },
  nextStepText: {
    fontSize: 15,
    color: '#3F51B5',
    flex: 1,
    textAlign: 'center',
  },
  adviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9C4',
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    gap: 12,
    marginBottom: Spacing.xl,
  },
  adviceText: {
    fontSize: 14,
    color: '#827717',
    flex: 1,
    lineHeight: 20,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    width: '100%',
    padding: Spacing.xl,
  }
});
