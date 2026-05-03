import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors, fonts, spacing, radius, shadow } from '../theme';

export function VoiceControls({
  currentStep,
  totalSteps,
  isSpeaking,
  isEnabled,
  accentColor,
  onPrev,
  onNext,
  onRepeat,
  onToggleVoice,
}) {
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;
  const activeColor = accentColor || colors.info;

  const handlePrev = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPrev();
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onNext();
  };

  const handleRepeat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRepeat();
  };

  return (
    <View style={styles.dockContainer}>
      <BlurView intensity={60} tint="dark" style={styles.dockInner}>
        
        {/* Fila secundaria: Repetir / Voz (Estilo Panel de Control) */}
        <View style={styles.voiceRow}>
          <TouchableOpacity
            style={[styles.voiceBtn, styles.repeatBtn, !isEnabled && styles.btnDisabled]}
            onPress={handleRepeat}
            disabled={!isEnabled}
            accessibilityLabel={isSpeaking ? 'Detener voz' : 'Repetir instrucción'}
          >
            <Ionicons name={isSpeaking ? 'stop' : 'refresh'} size={16} color={!isEnabled ? colors.textMuted : colors.textPrimary} />
            <Text style={[styles.voiceBtnLabel, !isEnabled && styles.labelDisabled]}>
              {isSpeaking ? 'STOP' : 'RPT'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.voiceBtn, 
              styles.toggleBtn, 
              { 
                backgroundColor: isEnabled ? activeColor + '20' : colors.surfaceRaised,
                borderColor: isEnabled ? activeColor : colors.borderStrong
              }
            ]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onToggleVoice(); }}
            accessibilityLabel={isEnabled ? 'Desactivar voz' : 'Activar voz'}
          >
            <Ionicons name={isEnabled ? 'volume-high' : 'volume-mute'} size={18} color={isEnabled ? activeColor : colors.textMuted} />
            <Text style={[styles.voiceBtnLabel, { color: isEnabled ? activeColor : colors.textMuted }]}>
              {isEnabled ? 'AUDIO ON' : 'AUDIO OFF'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Fila principal: Anterior / Siguiente (Estilo Navegación Táctica) */}
        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navBtn, isFirst && styles.navBtnDisabled]}
            onPress={handlePrev}
            disabled={isFirst}
            accessibilityLabel="Paso anterior"
          >
            <Ionicons name="chevron-back" size={24} color={isFirst ? colors.textMuted : colors.textPrimary} style={styles.navChevron} />
            <Text style={[styles.navLabel, isFirst && styles.navLabelDisabled]}>PREV</Text>
          </TouchableOpacity>

          {/* Contador central */}
          <View style={[styles.counter, { borderColor: activeColor }]}>
            <Text style={[styles.counterNum, { color: activeColor }]}>
              {String(currentStep + 1).padStart(2, '0')}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.navBtn, styles.navBtnRight, isLast && styles.navBtnDisabled]}
            onPress={handleNext}
            disabled={isLast}
            accessibilityLabel="Siguiente paso"
          >
            <Text style={[styles.navLabel, isLast && styles.navLabelDisabled]}>NEXT</Text>
            <Ionicons name="chevron-forward" size={24} color={isLast ? colors.textMuted : colors.textPrimary} style={styles.navChevron} />
          </TouchableOpacity>
        </View>

      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  dockContainer: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    backgroundColor: 'transparent',
    ...shadow.md,
  },
  dockInner: {
    padding: spacing.sm,
    gap: spacing.sm,
    backgroundColor: 'rgba(9,9,14,0.6)', // Base muy oscura semitransparente
  },

  // Voice row
  voiceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  voiceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    height: 40,
  },
  repeatBtn: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
  },
  toggleBtn: {
    // Definido en el componente basado en estado
  },
  btnDisabled: {
    opacity: 0.5,
  },
  voiceBtnLabel: {
    fontFamily: 'monospace',
    fontSize: 10,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  labelDisabled: {
    color: colors.textMuted,
  },

  // Nav row
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    height: 50,
  },
  navBtnRight: {
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  navChevron: {
    fontFamily: 'monospace',
    fontSize: 20,
    color: colors.textPrimary,
    fontWeight: '600',
    marginTop: -2,
  },
  chevronDisabled: {
    color: colors.textMuted,
  },
  navLabel: {
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  navLabelDisabled: {
    color: colors.textMuted,
  },

  // Counter
  counter: {
    height: '100%',
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.02)'
  },
  counterNum: {
    fontFamily: 'monospace',
    fontSize: 16,
    fontWeight: '900',
  },
});
