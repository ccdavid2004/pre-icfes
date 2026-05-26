import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  visible: boolean;
  onHide: () => void;
}

export const Toast = ({ message, type = 'success', visible, onHide }: ToastProps) => {
  const translateY = useRef(new Animated.Value(100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        hideToast();
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      hideToast();
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide();
    });
  };

  const opacityValue = opacity as any;
  if (!visible && typeof opacityValue.__getValue === 'function' && opacityValue.__getValue() === 0) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return 'checkmark-circle';
      case 'error': return 'alert-circle';
      case 'info': return 'information-circle';
      default: return 'information-circle';
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case 'success': return '#E8F5E9';
      case 'error': return '#FFEBEE';
      case 'info': return '#E3F2FD';
      default: return '#F5F5F5';
    }
  };

  const getColor = () => {
    switch (type) {
      case 'success': return '#2E7D32';
      case 'error': return '#C62828';
      case 'info': return '#1565C0';
      default: return '#616161';
    }
  };

  return (
    <Animated.View 
      style={[
        styles.container, 
        { 
          transform: [{ translateY }], 
          opacity,
          backgroundColor: getBackgroundColor(),
          borderColor: getColor() + '30',
        }
      ]}
    >
      <Ionicons name={getIcon()} size={20} color={getColor()} />
      <Text style={[styles.text, { color: getColor() }]}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    ...Shadows.md,
    zIndex: 9999,
  },
  text: {
    marginLeft: Spacing.sm,
    fontSize: Typography.sm,
    fontWeight: '600',
    flex: 1,
  },
});
