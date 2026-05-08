/**
 * ICFES Prep — Sistema de Diseño (Extraído de StitchMCP)
 * Tema: Academic Excellence System
 */

export const Colors = {
  // Fondos
  background:     '#f9f9fc',
  surface:        '#ffffff',
  surfaceDim:     '#dadadc',
  
  // Bordes
  outline:        '#737780',
  outlineVariant: '#c3c6d1',
  borderFocus:    '#003366',

  // Colores Principales (Deep Navy & Vibrant Yellow)
  primary:        '#003366',
  onPrimary:      '#ffffff',
  primaryContainer: '#d5e3ff',
  onPrimaryContainer: '#001b3c',

  secondary:      '#FFD700', // Vibrant Yellow
  onSecondary:    '#003366', // Deep Navy for text on yellow
  secondaryContainer: '#fcd400',

  // Texto
  textPrimary:    '#1a1c1e', // on-surface
  textSecondary:  '#43474f', // on-surface-variant
  textInverse:    '#f0f0f3',

  // Semánticos
  success:        '#2D9CDB',
  error:          '#ba1a1a',
  onError:        '#ffffff',

  // Overlays
  overlay:        'rgba(26, 28, 30, 0.5)',
} as const;

export const Typography = {
  // Tamaños
  xs:   12, // label-md
  sm:   14, // label-lg
  base: 16, // body-md
  md:   18, // body-lg
  lg:   20, // title-lg
  xl:   24, // display-md
  xxl:  32, // display-lg

  // Pesos
  regular:    '400' as const,
  medium:     '500' as const,
  semibold:   '600' as const,
  bold:       '700' as const,

  // Familias (requieren instalación de Google Fonts, usando fallbacks)
  headline:   'System', // Montserrat en diseño ideal
  body:       'System', // Inter en diseño ideal
} as const;

export const Spacing = {
  xs:   4,
  base: 8,
  sm:   12,
  md:   16, // gutter
  lg:   20, // margin
  xl:   24,
  xxl:  32,
} as const;

export const Radius = {
  sm:   4,
  base: 8,  // standard for cards/inputs
  md:   12,
  lg:   16, // buttons and tags
  xl:   24,
  full: 9999, // progress bars
} as const;
