import React, { useEffect } from 'react';
import { View, StyleSheet, Animated, Easing, ViewStyle } from 'react-native';
import { Colors } from '../../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: ViewStyle;
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

export const Skeleton = ({ width, height, borderRadius, style }: SkeletonProps) => {
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  const widthStyle: number | string = width ?? '100%';
  const heightStyle: number | string = height ?? 20;
  const radiusStyle: number = borderRadius ?? 4;

  return (
    <View
      style={[
        styles.container,
        {
          width: widthStyle as any,
          height: heightStyle as any,
          borderRadius: radiusStyle,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View style={StyleSheet.absoluteFill}>
        <AnimatedLinearGradient
          colors={['transparent', 'rgba(255, 255, 255, 0.4)', 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [{ translateX }],
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.skeletonBase,
  },
});
