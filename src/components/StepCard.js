import { useRef, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { darkColors, lightColors, fonts, spacing, radius, shadow } from '../theme';

export function StepCard({ step, index, isActive, isDone, accentColor, onPress }) {
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);

  const scaleAnim = useRef(new Animated.Value(isActive ? 1 : 0.98)).current;
  const fadeAnim  = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isActive ? 1.02 : 1,
      useNativeDriver: true,
      tension: 180,
      friction: 6,
    }).start();
  }, [isActive]);

  const activeColor = accentColor || colors.info;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: fadeAnim, marginVertical: isActive ? spacing.sm : 0 }}>
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          isActive ? { borderColor: activeColor, borderWidth: 1, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', shadowColor: activeColor, shadowOffset: {width:0, height:0}, shadowOpacity: 0.6, shadowRadius: 15, elevation: 5 } :
          isDone ? { backgroundColor: colors.background, borderColor: colors.borderStrong, opacity: 0.6, borderWidth: 1 } : 
          { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background }
        ]}
        onPress={() => {
          if (!isActive) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Paso ${index + 1}: ${step.text}`}
        accessibilityState={{ selected: isActive }}
      >
        {/* Número / check (HUD Box) */}
        <View style={[
          styles.numBox,
          { borderColor: colors.borderStrong },
          isActive ? { backgroundColor: activeColor + '20', borderColor: activeColor } : isDone ? { borderColor: colors.success } : null,
        ]}>
          {isDone && !isActive
            ? <Ionicons name="checkmark-sharp" size={24} color={colors.success} />
            : <Text style={[styles.numText, isActive ? { color: activeColor } : { color: colors.textMuted }]}>
                {String(index + 1).padStart(2, '0')}
              </Text>
          }
        </View>

        {/* Contenido */}
        <View style={styles.body}>
          <Text style={[
            styles.stepText,
            { color: colors.textPrimary },
            isActive ? { fontWeight: '700' } :
            isDone ? { color: colors.textSecondary, textDecorationLine: 'line-through' } :
            { color: colors.textMuted },
          ]}>
            {step.text}
          </Text>

          {/* Badges solo en paso activo */}
          {isActive && (step.timing || step.warning) && (
            <View style={styles.badges}>
              {step.timing && (
                <View style={[styles.timingBadge, { borderColor: colors.info, backgroundColor: isDark ? 'rgba(0, 208, 255, 0.1)' : 'rgba(0, 134, 163, 0.05)' }]}>
                  <Text style={[styles.timingText, { color: colors.info }]}>&gt; TMR: {step.timing}</Text>
                </View>
              )}
              {step.warning && (
                <View style={[styles.warnBadge, { borderColor: colors.warning, backgroundColor: isDark ? 'rgba(255, 214, 0, 0.1)' : 'rgba(178, 149, 0, 0.05)' }]}>
                  <Text style={[styles.warnText, { color: colors.warning }]}><Ionicons name="alert-circle" size={10} color={colors.warning} /> {step.warning}</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Ícono derecho HUD */}
        {isActive && (
          <View style={[styles.rightIcon, { borderColor: activeColor, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}>
            <Ionicons name="volume-medium" size={16} color={activeColor} />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  numBox: {
    width: 40,
    height: 40,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    flexShrink: 0,
    marginTop: 2,
  },
  numText: {
    fontFamily: 'monospace',
    fontSize: 14,
    fontWeight: '900',
  },
  body: {
    flex: 1,
    gap: spacing.sm,
  },
  stepText: {
    fontSize: fonts.small,
    lineHeight: 22,
    fontWeight: '500',
  },
  badges: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  timingBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  timingText: {
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: '800',
  },
  warnBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  warnText: {
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: '800',
  },
  rightIcon: {
    marginLeft: spacing.sm,
    marginTop: 2,
    width: 32,
    height: 32,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
