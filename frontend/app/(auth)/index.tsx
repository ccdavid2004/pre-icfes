import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { useAuthStore, getApiError } from '../../store/auth.store';
import { Ionicons } from '@expo/vector-icons';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [isFocusedEmail, setIsFocusedEmail] = useState(false);
  const [isFocusedPassword, setIsFocusedPassword] = useState(false);
  const { login, loginWithGoogle, loginWithApple } = useAuthStore();

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '',
    expoClientId: process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID || undefined,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || undefined,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
  });

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor ingresa tu correo y contraseña.');
      return;
    }

    setIsLoading(true);
    try {
      await login({ email, password });
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Error', getApiError(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    try {
      await login({ email: 'invitado@icfes.com', password: '123456' });
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Error', getApiError(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleResponse = async (idToken: string) => {
    try {
      await loginWithGoogle(idToken);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Error', getApiError(error));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const googleConfigured = Boolean(
    process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ||
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
    process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID
  );

  const isExpoGo = Constants.appOwnership === 'expo';

  const handleGoogleSignIn = async () => {
    if (!googleConfigured) {
      Alert.alert('Error', 'Falta configurar Google Sign-In en el archivo .env del frontend.');
      return;
    }

    if (!request) {
      Alert.alert('Error', 'No se pudo inicializar Google Sign-In. Verifica la configuración de los client IDs.');
      return;
    }

    setIsGoogleLoading(true);
    try {
      await promptAsync({ useProxy: true });
    } catch (error) {
      Alert.alert('Error', getApiError(error));
      setIsGoogleLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    if (isExpoGo) {
      Alert.alert(
        'Apple Sign-In en Expo Go',
        'Apple Sign-In no funciona correctamente en Expo Go. Usa un cliente personalizado o una app nativa construida con tu bundle ID.'
      );
      return;
    }

    try {
      const available = await AppleAuthentication.isAvailableAsync();
      if (!available) {
        Alert.alert('Apple Sign In no está disponible en este dispositivo.');
        return;
      }

      setIsAppleLoading(true);
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        throw new Error('No se recibió token de Apple.');
      }

      await loginWithApple({
        identityToken: credential.identityToken,
        firstName: credential.fullName?.givenName,
        lastName: credential.fullName?.familyName,
      });
      router.replace('/(tabs)');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'code' in error && (error as any).code === 'ERR_CANCELED') {
        return;
      }
      Alert.alert('Error', getApiError(error));
    } finally {
      setIsAppleLoading(false);
    }
  };

  useEffect(() => {
    if (!response) return;

    if (response.type === 'success') {
      const idToken = response.params?.id_token || response.authentication?.idToken;
      if (idToken) {
        handleGoogleResponse(idToken);
      } else {
        setIsGoogleLoading(false);
        Alert.alert('Error', 'No se recibió token de Google.');
      }
    } else if (response.type === 'error') {
      setIsGoogleLoading(false);
      Alert.alert('Error', 'No se pudo iniciar sesión con Google.');
    } else if (response.type === 'dismiss' || response.type === 'cancel') {
      setIsGoogleLoading(false);
    }
  }, [response]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">

        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="school" size={48} color={Colors.primary} />
          </View>
          <Text style={styles.brand}>Prep ICFES</Text>
          <Text style={styles.title}>Tu futuro comienza hoy</Text>
          <Text style={styles.subtitle}>La mejor preparación para el ICFES en la palma de tu mano.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.inputLabel}>Correo electrónico</Text>
          <View style={[styles.inputContainer, isFocusedEmail && styles.inputFocused]}>
            <Ionicons name="mail-outline" size={20} color={isFocusedEmail ? Colors.primary : Colors.outline} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Ej. estudiante@colegio.edu.co"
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

          <Text style={styles.inputLabel}>Contraseña</Text>
          <View style={[styles.inputContainer, isFocusedPassword && styles.inputFocused]}>
            <Ionicons name="lock-closed-outline" size={20} color={isFocusedPassword ? Colors.primary : Colors.outline} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Ingresa tu contraseña"
              placeholderTextColor={Colors.outlineVariant}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              onFocus={() => setIsFocusedPassword(true)}
              onBlur={() => setIsFocusedPassword(false)}
            />
          </View>

          <TouchableOpacity style={styles.forgotPassword} onPress={() => router.push('/forgot-password')}>
            <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonPrimary, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonTextPrimary}>
              {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonSecondary, isLoading && styles.buttonDisabled]}
            onPress={handleGuestLogin}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonTextSecondary}>Ingresar como invitado</Text>
          </TouchableOpacity>

          <View style={styles.ssoContainer}>
            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.ssoText}>O ingresa con</Text>
              <View style={styles.divider} />
            </View>

            <View style={styles.ssoButtons}>
              <TouchableOpacity
                style={[styles.ssoButton, (isGoogleLoading || isLoading) && styles.buttonDisabled]}
                activeOpacity={0.7}
                onPress={handleGoogleSignIn}
                disabled={isGoogleLoading || isLoading}
              >
                <Ionicons name="logo-google" size={20} color={Colors.textPrimary} />
                <Text style={styles.ssoButtonText}>{isGoogleLoading ? 'Iniciando...' : 'Google'}</Text>
              </TouchableOpacity>
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  style={[styles.ssoButton, (isAppleLoading || isLoading) && styles.buttonDisabled]}
                  activeOpacity={0.7}
                  onPress={handleAppleSignIn}
                  disabled={isAppleLoading || isLoading}
                >
                  <Ionicons name="logo-apple" size={20} color={Colors.textPrimary} />
                  <Text style={styles.ssoButtonText}>{isAppleLoading ? 'Iniciando...' : 'Apple'}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>¿No tienes una cuenta? </Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.footerLink}>Regístrate</Text>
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
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xxl,
    alignItems: 'center',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: Radius.xl,
    backgroundColor: Colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  brand: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.primary,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.primary, // Deep Navy
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: Spacing.lg,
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.xl,
    marginTop: -Spacing.xs,
  },
  forgotPasswordText: {
    color: Colors.primary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  buttonPrimary: {
    height: 56,
    backgroundColor: Colors.secondary, // Vibrant Yellow
    borderRadius: Radius.lg, // 16px as per guidelines
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  buttonSecondary: {
    height: 56,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    marginBottom: Spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonTextPrimary: {
    color: Colors.onSecondary, // Deep Navy text on yellow
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  buttonTextSecondary: {
    color: Colors.primary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  ssoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.outlineVariant,
  },
  ssoText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    paddingHorizontal: Spacing.md,
  },
  ssoButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  ssoButton: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  ssoButtonText: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    marginLeft: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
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
