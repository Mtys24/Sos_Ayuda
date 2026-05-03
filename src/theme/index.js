export const darkColors = {
  danger:       '#FF2A55',
  dangerDark:   '#991933',
  dangerLight:  'rgba(255, 42, 85, 0.15)',
  dangerMid:    '#FF4D70',
  warning:      '#FFD600',
  warningLight: 'rgba(255, 214, 0, 0.15)',
  success:      '#00FF9D',
  successLight: 'rgba(0, 255, 157, 0.15)',
  info:         '#00D0FF',
  infoLight:    'rgba(0, 208, 255, 0.15)',
  background:   '#09090E',
  surface:      '#111116',
  surfaceRaised:'#1A1A24',
  textPrimary:   '#FFFFFF',
  textSecondary: '#A0A0B0',
  textMuted:     '#5A5A6E',
  border:        '#222230',
  borderStrong:  '#3D3D50',
  black: '#000000',
  white: '#FFFFFF',
};

export const lightColors = {
  danger:       '#D30035', // Darker neon for light bg
  dangerDark:   '#991933',
  dangerLight:  'rgba(211, 0, 53, 0.1)',
  dangerMid:    '#FF4D70',
  warning:      '#B29500',
  warningLight: 'rgba(178, 149, 0, 0.1)',
  success:      '#00A364',
  successLight: 'rgba(0, 163, 100, 0.1)',
  info:         '#0086A3',
  infoLight:    'rgba(0, 134, 163, 0.1)',
  background:   '#F2F4F7', // Soft white tech bg
  surface:      '#FFFFFF',
  surfaceRaised:'#E5E9F0',
  textPrimary:   '#09090E',
  textSecondary: '#4A4A5E',
  textMuted:     '#8A8A9E',
  border:        '#D1D9E6',
  borderStrong:  '#B8C4D9',
  black: '#000000',
  white: '#FFFFFF',
};

// For backward compatibility and default usage
export const colors = darkColors;

export const fonts = {
  hero:       40,
  title:      26,
  subtitle:   18,
  stepText:   20,
  stepNumber: 42,
  button:     18,
  badge:      12,
  small:      13,
  micro:      11,
};

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const radius = {
  sm:   4,
  md:   8,
  lg:   12,
  xl:   20,
  full: 9999,
};

export const shadow = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  glowActive: {
    shadowColor: '#00D0FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  glowDanger: {
    shadowColor: '#FF2A55',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
  glowSuccess: {
    shadowColor: '#00FF9D',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  }
};
