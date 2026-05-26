import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const COLORS = ['#FFD700', '#FF69B4', '#00BFFF', '#32CD32', '#FF4500', '#9400D3'];
const NUM_CONFETTI = 50;

export function Confetti() {
  const pieces = useRef([...Array(NUM_CONFETTI)].map(() => ({
    x: Math.random() * width,
    size: Math.random() * 10 + 5,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    anim: new Animated.Value(0),
    rotation: Math.random() * 360,
    speed: Math.random() * 2000 + 3000,
  }))).current;

  useEffect(() => {
    const animations = pieces.map(piece => 
      Animated.sequence([
        Animated.delay(Math.random() * 2000),
        Animated.timing(piece.anim, {
          toValue: 1,
          duration: piece.speed,
          useNativeDriver: true,
        })
      ])
    );

    Animated.parallel(animations).start();
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((piece, i) => {
        const translateY = piece.anim.interpolate({
          inputRange: [0, 1],
          outputRange: [-100, height + 100],
        });

        const rotate = piece.anim.interpolate({
          inputRange: [0, 1],
          outputRange: [`${piece.rotation}deg`, `${piece.rotation + 720}deg`],
        });

        const translateX = piece.anim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, Math.sin(i) * 50, 0],
        });

        return (
          <Animated.View
            key={i}
            style={[
              styles.piece,
              {
                backgroundColor: piece.color,
                width: piece.size,
                height: piece.size,
                left: piece.x,
                transform: [{ translateY }, { translateX }, { rotate }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    borderRadius: 2,
  },
});
