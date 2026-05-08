import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { useAuthStore, getApiError } from '../../store/auth.store';
import { Ionicons } from '@expo/vector-icons';

export default function RegisterScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuthStore();

  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!firstName || !lastName || !email || !password) {
      Alert.alert('Error', 'Todos los campos son obligatorios.');
      return;
    }

    setIsLoading(true);
    try {
      await register({ firstName, lastName, email, password });
      router.replace('/(tabs)');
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
          <Text style={styles.title}>Crea tu cuenta</Text>
          <Text style={styles.subtitle}>Únete y comienza a prepararte para el ICFES</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: Spacing.xs }}>
              <Text style={styles.inputLabel}>Nombre</Text>
              <View style={[styles.inputContainer, focusedInput === 'first' && styles.inputFocused]}>
                <Ionicons name="person-outline" size={20} color={focusedInput === 'first' ? Colors.primary : Colors.outline} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Ej. Juan"
                  placeholderTextColor={Colors.outlineVariant}
                  value={firstName}
                  onChangeText={setFirstName}
                  onFocus={() => setFocusedInput('first')}
                  onBlur={() => setFocusedInput(null)}
                />
              </View>
            </View>
            <View style={{ flex: 1, marginLeft: Spacing.xs }}>
              <Text style={styles.inputLabel}>Apellido</Text>
              <View style={[styles.inputContainer, focusedInput === 'last' && styles.inputFocused]}>
                <TextInput
                  style={styles.input}
                  placeholder="Ej. Pérez"
                  placeholderTextColor={Colors.outlineVariant}
                  value={lastName}
                  onChangeText={setLastName}
                  onFocus={() => setFocusedInput('last')}
                  onBlur={() => setFocusedInput(null)}
                />
              </View>
            </View>
          </View>

          <Text style={styles.inputLabel}>Correo electrónico</Text>
          <View style={[styles.inputContainer, focusedInput === 'email' && styles.inputFocused]}>
            <Ionicons name="mail-outline" size={20} color={focusedInput === 'email' ? Colors.primary : Colors.outline} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="estudiante@colegio.edu.co"
              placeholderTextColor={Colors.outlineVariant}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              onFocus={() => setFocusedInput('email')}
              onBlur={() => setFocusedInput(null)}
            />
          </View>

          <Text style={styles.inputLabel}>Contraseña</Text>
          <View style={[styles.inputContainer, focusedInput === 'pass' && styles.inputFocused]}>
            <Ionicons name="lock-closed-outline" size={20} color={focusedInput === 'pass' ? Colors.primary : Colors.outline} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Crea una contraseña segura"
              placeholderTextColor={Colors.outlineVariant}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              onFocus={() => setFocusedInput('pass')}
              onBlur={() => setFocusedInput(null)}
            />
          </View>

          <TouchableOpacity
            style={[styles.buttonPrimary, isLoading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonTextPrimary}>
              {isLoading ? 'Creando cuenta...' : 'Regístrate'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>¿Ya tienes una cuenta? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.footerLink}>Inicia sesión</Text>
            </TouchableOpacity>
          </View>
        </View>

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
  },
  form: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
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
    marginBottom: Spacing.md,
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
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonTextPrimary: {
    color: Colors.onSecondary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: Colors.textSecondary,
    fontSize: Typography.base,
  },
  footerLink: {
    color: Colors.primary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
});

