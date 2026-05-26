import React, { useRef, useEffect } from 'react';
import { 
  Animated, 
  PanResponder, 
  StyleSheet, 
  Text, 
  View, 
  Dimensions,
  Easing
} from 'react-native';
import { Colors, Shadows } from '../../constants/theme';
import { router } from 'expo-router';
import { usePlanStore } from '../../store/plan.store';

const { width, height } = Dimensions.get('window');

export const FloatingPet = () => {
  const { planData } = usePlanStore();
  const pan = useRef(new Animated.ValueXY({ x: width - 80, y: height - 150 })).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const startTime = useRef(0);

  useEffect(() => {
    // Animación de respiración constante
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
      },
      onPanResponderGrant: () => {
        startTime.current = Date.now();
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value
        });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (e, gestureState) => {
        pan.flattenOffset();
        const duration = Date.now() - startTime.current;
        const distance = Math.sqrt(gestureState.dx ** 2 + gestureState.dy ** 2);

        if (distance < 5 && duration < 200) {
          router.push({
            pathname: '/pet/status',
            params: { day: (planData?.plan?.current_day || 1).toString() }
          });
          return;
        }

        let newX = (pan.x as any)._value;
        let newY = (pan.y as any)._value;
        if (newX < 0) newX = 10;
        if (newX > width - 60) newX = width - 70;
        if (newY < 50) newY = 60;
        if (newY > height - 100) newY = height - 110;

        Animated.spring(pan, {
          toValue: { x: newX, y: newY },
          useNativeDriver: false,
          friction: 5
        }).start();
      }
    })
  ).current;

  const day = planData?.plan?.current_day || 1;
const inventory = planData?.user?.inventory || [];
const equipped = inventory.filter((i: any) => i.is_equipped); 
  const aura = equipped.find((i: any) => i.type === 'aura');
  const accessories = equipped.filter((i: any) => i.type === 'accessory');

  let mascotEmoji = '🥚';
  if (day >= 45) mascotEmoji = '🦸‍♂️';
  else if (day >= 30) mascotEmoji = '🧠';
  else if (day >= 15) mascotEmoji = '🐥';
  else if (day >= 5) mascotEmoji = '🐣';

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateX: pan.x }, { translateY: pan.y }, { scale: pulseAnim }] }
      ]}
      {...panResponder.panHandlers}
    >
      <View style={[
        styles.petCircle, 
        aura && { borderColor: aura.icon === '🔥' ? '#FF5722' : '#00D4FF', shadowColor: aura.icon === '🔥' ? '#FF5722' : '#00D4FF', shadowOpacity: 0.8, shadowRadius: 10 }
      ]}>
        <Text style={styles.emoji}>{mascotEmoji}</Text>
        
        {/* Accesorios Equipados */}
        {accessories.map((acc: any, idx: number) => (
          <Text key={idx} style={[styles.accessoryIcon, { top: idx * -10 - 5 }]}>
            {acc.icon}
          </Text>
        ))}

        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>Día {day}</Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 9999,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.md,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  emoji: {
    fontSize: 28,
  },
  accessoryIcon: {
    position: 'absolute',
    fontSize: 16,
    zIndex: 10,
  },
  streakBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: Colors.secondary,
    borderRadius: 10,
    paddingHorizontal: 6,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'white',
  },
  streakText: {
    color: 'white',
    fontSize: 9,
    fontWeight: 'bold',
  }
});
