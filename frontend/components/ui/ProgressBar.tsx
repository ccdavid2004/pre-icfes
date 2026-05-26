import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { Colors, Radius } from '../../constants/theme';

interface ProgressBarProps {
  progress: number; // 0 to 1
  color?: string;
  height?: number;
  style?: ViewStyle;
  animated?: boolean;
}

export function ProgressBar({
  progress,
  color = Colors.primary,
  height = 8,
  style,
  animated = true,
}: ProgressBarProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      Animated.spring(animatedValue, {
        toValue: Math.max(0, Math.min(1, progress)),
        useNativeDriver: false,
        friction: 8,
        tension: 40,
      }).start();
    }
  }, [progress]);

  const width = animated 
    ? animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
      })
    : `${progress * 100}%`;

  const widthStyle = animated
    ? width as Animated.AnimatedInterpolation<string | number>
    : `${progress * 100}%` as `${number}%`;

  return (
    <View style={[styles.container, { height, borderRadius: height / 2 }, style]}>
      <Animated.View 
        style={[
          styles.fill, 
          { 
            backgroundColor: color, 
            width: widthStyle,
            borderRadius: height / 2 
          }
        ]} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.outlineVariant,
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
