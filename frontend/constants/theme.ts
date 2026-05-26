/**
 * ICFES Prep — Sistema de Diseño (Extraído de StitchMCP)
 * Tema: Academic Excellence System
 */

export const Colors = {
  // Fondos
  background: '#f9f9fc',
  surface: '#ffffff',
  surfaceDim: '#dadadc',
  surfaceElevated: '#f5f7fb',

  // Bordes
  outline: '#737780',
  outlineVariant: '#c3c6d1',
  border: '#d1d5db',
  borderFocus: '#003366',

  // Colores Principales (Deep Navy & Vibrant Yellow)
  primary: '#003366',
  onPrimary: '#ffffff',
  primaryContainer: '#d5e3ff',
  onPrimaryContainer: '#001b3c',

  secondary: '#FFD700', // Vibrant Yellow
  onSecondary: '#003366', // Deep Navy for text on yellow
  secondaryContainer: '#fcd400',

  // Texto
  textPrimary: '#1a1c1e', // on-surface
  textSecondary: '#43474f', // on-surface-variant
  textTertiary: '#6b7280',
  textInverse: '#f0f0f3',

  // Semánticos
  success: '#2D9CDB',
  warning: '#FFC107',
  error: '#ba1a1a',
  onError: '#ffffff',

  // Skeleton
  skeletonBase: '#e5e7eb',

  // Overlays
  overlay: 'rgba(26, 28, 30, 0.5)',
} as const;

export const Typography = {
  // Tamaños
  xs: 12, // label-md
  sm: 14, // label-lg
  base: 16, // body-md
  md: 18, // body-lg
  lg: 20, // title-lg
  xl: 24, // display-md
  xxl: 32, // display-lg
  xxxl: 40, // display-xl
  caption: 13,

  // Pesos
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,

  // Familias (requieren instalación de Google Fonts, usando fallbacks)
  headline: 'System', // Montserrat en diseño ideal
  body: 'System', // Inter en diseño ideal
} as const;

export const Spacing = {
  xs: 4,
  base: 8,
  sm: 12,
  md: 16, // gutter
  lg: 20, // margin
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radius = {
  sm: 4,
  base: 8,  // standard for cards/inputs
  md: 12,
  lg: 16, // buttons and tags
  xl: 24,
  full: 9999, // progress bars
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 7.5,
    elevation: 12,
  },
} as const;

export const Gradients = {
  primary: ['#003366', '#004C99'] as readonly [string, string],
  secondary: ['#FFD700', '#FCD400'] as readonly [string, string],
  accent: ['#2D9CDB', '#1565C0'] as readonly [string, string],
  surface: ['#ffffff', '#f9f9fc'] as readonly [string, string],
} as const;
