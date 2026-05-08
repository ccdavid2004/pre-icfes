import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { useAuthStore, getApiError } from '../../store/auth.store';
import { Ionicons } from '@expo/vector-icons';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { forgotPassword } = useAuthStore();
  const [isFocusedEmail, setIsFocusedEmail] = useState(false);

  const handleReset = async () => {
    if (!email) {
      Alert.alert('Error', 'Por favor ingresa tu correo electrónico.');
      return;
    }

    setIsLoading(true);
    try {
      const message = await forgotPassword(email);
      setIsSent(true);
      Alert.alert('Éxito', message);
    } catch (error) {
      Alert.alert('Error', getApiError(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Recuperar Contraseña</Text>
          <Text style={styles.subtitle}>
            {isSent
              ? 'Revisa tu bandeja de entrada para continuar.'
              : 'Ingresa tu correo para recibir un enlace de recuperación.'}
          </Text>
        </View>

        {!isSent && (
          <View style={styles.form}>
            <Text style={styles.inputLabel}>Correo electrónico</Text>
            <View style={[styles.inputContainer, isFocusedEmail && styles.inputFocused]}>
              <Ionicons name="mail-outline" size={20} color={isFocusedEmail ? Colors.primary : Colors.outline} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="estudiante@colegio.edu.co"
                placeholderTextColor={Colors.outlineVariant}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                onFocus={() => setIsFocusedEmail(true)}
                onBlur={() => setIsFocusedEmail(false)}
              />
            </View>

            <TouchableOpacity
              style={[styles.buttonPrimary, isLoading && styles.buttonDisabled]}
              onPress={handleReset}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonTextPrimary}>
                {isLoading ? 'Enviando...' : 'Enviar enlace'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingTop: Spacing.xxxl + Spacing.xl,
  },
  backButton: {
    position: 'absolute',
    top: Spacing.xxxl,
    left: Spacing.lg,
    zIndex: 10,
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  header: {
    marginBottom: Spacing.xl,
    marginTop: Spacing.sm,
    alignItems: 'center',
  },
  title: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
  },
  form: {
    width: '100%',
  },
  inputLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.base,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  inputFocused: {
    borderColor: Colors.borderFocus,
    backgroundColor: Colors.surface,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    height: '100%',
  },
  buttonPrimary: {
    height: 56,
    backgroundColor: Colors.secondary,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonTextPrimary: {
    color: Colors.onSecondary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
});

