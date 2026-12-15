/**
 * TalentCore Unified Light Glassmorphism Design System Theme
 * Synchronized with frontend-candidates ecosystem tokens while preserving admin glassmorphism
 */
export const theme = {
  // TalentCore Ecosystem Palette (1:1 with frontend-candidates)
  cobalt: '#0052cc',
  cobaltDark: '#003d99',
  ocean: '#0284c7',
  cyan: '#06b6d4',
  skySoft: '#e0f2fe',
  iceSoft: '#eff8ff',
  violet: '#7c3aed',
  teal: '#14b8a6',

  // Brand Primary Aliases
  primary: '#0052cc',
  primaryDark: '#003d99',
  primaryLight: '#7dd3fc',
  primarySoft: '#e0f2fe',

  // Typography & Ink Hierarchy
  ink: '#0b1f3a',
  ink2: '#1e3a5f',
  body: '#3b526b',
  muted: '#5b728a',
  textPrimary: '#0b1f3a',
  textSecondary: '#3b526b',
  textMuted: '#5b728a',
  textDisabled: '#94a3b8',
  textOnAccent: '#ffffff',

  // Surfaces, Lines & Glassmorphism Layers
  surface: '#f2f7fc',
  surfaceCard: '#ffffff',
  line: '#dce8f5',
  lineStrong: '#c3daf2',
  lineHover: '#93c5fd',
  glassUltralight: 'rgba(255, 255, 255, 0.38)',
  glassLight: 'rgba(255, 255, 255, 0.58)',
  glassMedium: 'rgba(255, 255, 255, 0.68)',
  glassStrong: 'rgba(255, 255, 255, 0.84)',
  glassModal: 'rgba(255, 255, 255, 0.90)',
  borderGlass: 'rgba(255, 255, 255, 0.80)',
  borderGlassStrong: 'rgba(255, 255, 255, 0.92)',
  borderSubtle: 'rgba(11, 31, 58, 0.08)',
  overlay: 'rgba(11, 31, 58, 0.36)',

  // Semantic States
  success: '#10b981',
  successSoft: 'rgba(16, 185, 129, 0.14)',
  warning: '#f59e0b',
  warningSoft: 'rgba(245, 158, 11, 0.14)',
  error: '#ef4444',
  errorSoft: 'rgba(239, 68, 68, 0.14)',
  info: '#0284c7',
  infoSoft: 'rgba(2, 132, 199, 0.14)',

  // Data Visualization Palette (Harmonized with TalentCore Brand)
  chartPalette: ['#0052cc', '#0284c7', '#06b6d4', '#10b981', '#f59e0b', '#7c3aed', '#ef4444'],

  // Preset Gradients
  gradientPrimary: 'linear-gradient(115deg, #0052cc 0%, #0284c7 52%, #06b6d4 100%)',
  gradientSoft: 'linear-gradient(180deg, #eff8ff 0%, #f7fbff 50%, #eef4ff 100%)',
  gradientBackground:
    'radial-gradient(circle at 12% 16%, rgba(0, 82, 204, 0.15), transparent 46%),' +
    'radial-gradient(circle at 88% 12%, rgba(6, 182, 212, 0.22), transparent 50%),' +
    'radial-gradient(circle at 82% 88%, rgba(124, 58, 237, 0.08), transparent 48%),' +
    'radial-gradient(circle at 38% 100%, rgba(2, 132, 199, 0.15), transparent 55%),' +
    'linear-gradient(135deg, #dceefa 0%, #cfe6f7 45%, #b8daf2 100%)',
} as const;

export const BRAND_COLORS = {
  primary: {
    DEFAULT: '#0052cc',
    hover: '#003d99',
    ocean: '#0284c7',
    cyan: '#06b6d4',
    light: '#7dd3fc',
  },
  background: {
    DEFAULT: '#f2f7fc',
    surface: '#ffffff',
  },
} as const;
