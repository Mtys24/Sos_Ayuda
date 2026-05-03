import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, spacing, radius, shadow } from '../theme';

export function ProgressBar({ current, total, accentColor }) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const accent = accentColor ?? colors.info;

  useEffect(() => {
    const pct = total > 1 ? current / (total - 1) : 1;
    Animated.timing(widthAnim, {
      toValue: pct,
      duration: 350,
      useNativeDriver: false,
    }).start();
  }, [current, total]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: accent }]}>
          SEQ. PRG
        </Text>
        <Text style={styles.countText}>
          [ {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} ]
        </Text>
      </View>

      {/* Barra de progreso continua (Láser) */}
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: accent,
              width: widthAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
              shadowColor: accent,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
    zIndex: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  track: {
    height: 2,
    backgroundColor: colors.borderStrong,
    overflow: 'visible', // Permite que el resplandor salga
  },
  fill: {
    height: '100%',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
    elevation: 4,
  },
  label: {
    fontFamily: 'monospace',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  countText: {
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 1,
  },
});
