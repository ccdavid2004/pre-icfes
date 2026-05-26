import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ViewStyle, 
  TextStyle,
  View
} from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'error';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'normal' | 'small' | 'large';
}

export function PrimaryButton({
  title,
  onPress,
  isLoading = false,
  disabled = false,
  variant = 'primary',
  icon,
  style,
  textStyle,
  size = 'normal',
}: PrimaryButtonProps) {
  
  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return { backgroundColor: Colors.secondary, borderBlockColor: 'transparent' };
      case 'outline':
        return { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary };
      case 'error':
        return { backgroundColor: Colors.error, borderBlockColor: 'transparent' };
      default:
        return { backgroundColor: Colors.primary, borderBlockColor: 'transparent' };
    }
  };

  const getTextColor = () => {
    if (variant === 'outline') return Colors.primary;
    if (variant === 'secondary') return Colors.onSecondary;
    return Colors.onPrimary;
  };

  const sizeStyles = {
    small: { paddingVertical: 8, paddingHorizontal: 16 },
    normal: { paddingVertical: 14, paddingHorizontal: 24 },
    large: { paddingVertical: 18, paddingHorizontal: 32 },
  };

  const textSizes = {
    small: { fontSize: 14 },
    normal: { fontSize: 16 },
    large: { fontSize: 18 },
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || isLoading}
      style={[
        styles.button,
        getVariantStyles(),
        sizeStyles[size],
        (disabled || isLoading) && styles.disabled,
        variant === 'primary' && Shadows.md,
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <View style={styles.content}>
          <Text style={[
            styles.text, 
            { color: getTextColor() },
            textSizes[size],
            textStyle
          ]}>
            {title}
          </Text>
          {icon && (
            <Ionicons 
              name={icon} 
              size={size === 'small' ? 16 : 20} 
              color={getTextColor()} 
              style={styles.icon}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  icon: {
    marginLeft: 8,
  },
  disabled: {
    opacity: 0.5,
  },
});
