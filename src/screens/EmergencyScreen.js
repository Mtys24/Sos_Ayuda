import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Text,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { emergencies } from '../data/emergencies';
import { useTTS } from '../hooks/useTTS';
import { StepCard } from '../components/StepCard';
import { VoiceControls } from '../components/VoiceControls';
import { CallButton } from '../components/CallButton';
import { ProgressBar } from '../components/ProgressBar';
import { RCPTimer } from '../components/RCPTimer';
import { useTheme } from '../context/ThemeContext';
import { darkColors, lightColors, fonts, spacing, radius, shadow } from '../theme';

// ─── Pantalla de completado HUD ───────────────────────────────────────────────
function Completed({ onRestart, neonColor, isPractice, colors, isDark }) {
  const scale   = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale,   { toValue: 1,  useNativeDriver: true, tension: 80, friction: 6 }),
      Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const styles = useMemo(() => mainStyles(colors, isDark), [colors, isDark]);

  return (
    <Animated.View style={[styles.completed, { opacity, transform: [{ scale }], borderColor: neonColor, backgroundColor: isDark ? 'rgba(0, 255, 157, 0.05)' : 'rgba(0, 163, 100, 0.05)' }]}>
      <BlurView intensity={isDark ? 20 : 5} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
      
      <View style={styles.completedInner}>
        <View style={[styles.completedEmojiWrapper, { borderColor: neonColor, backgroundColor: colors.surface }]}>
          <Ionicons name="checkmark-circle" size={50} color={neonColor} />
        </View>
        <Text style={[styles.completedTitle, { color: neonColor }]}>
          {isPractice ? 'ENTRENAMIENTO FINALIZADO' : 'SECUENCIA COMPLETADA'}
        </Text>
        <Text style={[styles.completedBody, { color: colors.textPrimary }]}>
          {isPractice 
            ? 'HAS COMPLETADO EL SIMULACRO.\nRECUERDA ESTOS PASOS PARA\nUNA EMERGENCIA REAL.'
            : 'MANTENGA LA CALMA.\nESPERE ASISTENCIA MÉDICA.\nSIGA INSTRUCCIONES DEL OPERADOR.'
          }
        </Text>

        <View style={styles.completedActions}>
          {!isPractice && <CallButton size="normal" />}
          <TouchableOpacity style={styles.restartBtn} onPress={onRestart}>
            <View style={[styles.restartBorder, { borderColor: neonColor + '80', backgroundColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)' }]}>
              <Text style={[styles.restartText, { color: neonColor }]}>&gt; REINICIAR PROTOCOLO</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

// ─── Pantalla de emergencia HUD ───────────────────────────────────────────────
export function EmergencyScreen({ route, navigation }) {
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const styles = useMemo(() => mainStyles(colors, isDark), [colors, isDark]);

  const { emergencyId, neonColor: paramColor, isPractice } = route.params;
  const emergency = emergencies.find(e => e.id === emergencyId);
  
  const neonColor = isPractice ? colors.success : (paramColor || colors.info);

  useKeepAwake();

  const [step, setStep]           = useState(0);
  const [completed, setCompleted] = useState(false);
  const { speak, stop, isSpeaking, isEnabled, toggleEnabled } = useTTS();
  const scrollRef   = useRef(null);
  const mountedRef  = useRef(false);

  const speakStep = useCallback((i) => {
    if (emergency) speak(emergency.steps[i].speech);
  }, [emergency, speak]);

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    const t = setTimeout(() => speakStep(0), 650);
    return () => { clearTimeout(t); stop(); };
  }, []);

  const goTo = useCallback((i) => {
    setStep(i);
    speakStep(i);
    setTimeout(() => scrollRef.current?.scrollTo({ y: i * 115, animated: true }), 60);
  }, [speakStep]);

  const handleNext = () => {
    if (step < emergency.steps.length - 1) {
      goTo(step + 1);
    } else {
      stop();
      setCompleted(true);
    }
  };

  const handleRestart = () => {
    setCompleted(false);
    setStep(0);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setTimeout(() => speakStep(0), 300);
  };

  if (!emergency) {
    return (
      <View style={[styles.err, { backgroundColor: colors.background }]}>
        <Text style={[styles.errText, { color: colors.danger }]}>ERROR 404: PROTOCOLO NO ENCONTRADO.</Text>
      </View>
    );
  }

  const currentStepData = emergency.steps[step];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      {isPractice && (
        <View style={[styles.practiceBanner, { backgroundColor: colors.success }]}>
          <Text style={[styles.practiceBannerText, { color: isDark ? colors.black : '#FFFFFF' }]}>MODO ENTRENAMIENTO - NO ES UNA EMERGENCIA</Text>
        </View>
      )}

      {/* ── Header HUD ── */}
      <View style={[styles.headerWrapper, { borderBottomColor: neonColor, backgroundColor: colors.surface }]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
              <Ionicons name="close-outline" size={28} color={colors.textPrimary} />
            </TouchableOpacity>
            <View style={styles.headerTexts}>
              <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
                {isPractice ? 'SIMULACRO EN CURSO:' : 'PROTOCOLO ACTIVO:'}
              </Text>
              <Text style={[styles.headerTitle, { color: neonColor }]}>{emergency.title.toUpperCase()}</Text>
            </View>
          </View>
          {!isPractice && <CallButton size="small" />}
        </View>
      </View>

      {!completed && (
        <ProgressBar
          current={step}
          total={emergency.steps.length}
          accentColor={neonColor}
        />
      )}

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {completed ? (
          <Completed onRestart={handleRestart} neonColor={neonColor} isPractice={isPractice} colors={colors} isDark={isDark} />
        ) : (
          <>
            {emergency.steps.map((s, i) => (
              <StepCard
                key={i}
                step={s}
                index={i}
                isActive={i === step}
                isDone={i < step}
                accentColor={neonColor}
                onPress={() => goTo(i)}
              />
            ))}

            {currentStepData?.showTimer && <RCPTimer />}

            {!isPractice && (
              <View style={[styles.callCard, { borderColor: colors.danger + '80', backgroundColor: colors.danger + '10' }]}>
                <Text style={[styles.callCardTitle, { color: colors.danger }]}>&gt; ALERTA: ASISTENCIA PROFESIONAL REQUERIDA</Text>
                <Text style={[styles.callCardSub, { color: colors.textSecondary }]}>CONTACTE A OPERADOR INMEDIATAMENTE</Text>
                <CallButton size="normal" />
              </View>
            )}

            {isPractice && (
              <TouchableOpacity style={[styles.exitPracticeBtn, { borderColor: colors.success, backgroundColor: isDark ? 'rgba(0, 255, 157, 0.05)' : 'rgba(0, 163, 100, 0.05)' }]} onPress={() => navigation.goBack()}>
                <Text style={[styles.exitPracticeText, { color: colors.success }]}>FINALIZAR ENTRENAMIENTO</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>

      {!completed && (
        <VoiceControls
          currentStep={step}
          totalSteps={emergency.steps.length}
          isSpeaking={isSpeaking}
          isEnabled={isEnabled}
          accentColor={neonColor}
          onNext={handleNext}
          onPrev={() => { if (step > 0) goTo(step - 1); }}
          onRepeat={() => { isSpeaking ? stop() : speakStep(step); }}
          onToggleVoice={toggleEnabled}
        />
      )}
    </SafeAreaView>
  );
}

const mainStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1 },
  practiceBanner: {
    paddingVertical: 4,
    alignItems: 'center',
  },
  practiceBannerText: {
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },

  headerWrapper: {
    borderBottomWidth: 2,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  backBtn: {
    borderRadius: radius.sm,
    padding: spacing.xs,
    borderWidth: 1,
  },
  headerTexts: { flex: 1 },
  headerSub:   { fontSize: 9, fontWeight: '800', fontFamily: 'monospace', letterSpacing: 1 },
  headerTitle: { fontSize: fonts.subtitle, fontWeight: '900', letterSpacing: 1 },

  scroll: { flex: 1 },
  scrollContent: { padding: spacing.md, paddingBottom: 150 },

  callCard: {
    borderRadius: radius.sm,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
    borderWidth: 1,
  },
  callCardTitle: { fontSize: fonts.small, fontWeight: '900', textAlign: 'center', fontFamily: 'monospace' },
  callCardSub:   { fontSize: 10, textAlign: 'center', marginTop: -spacing.xs, fontFamily: 'monospace' },

  exitPracticeBtn: {
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  exitPracticeText: {
    fontWeight: '900',
    fontSize: fonts.small,
    fontFamily: 'monospace',
  },

  completed: {
    borderRadius: radius.md,
    marginTop: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  completedInner: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  completedEmojiWrapper: {
    borderRadius: radius.sm,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  completedTitle: { fontSize: fonts.subtitle, fontWeight: '900', letterSpacing: 2, fontFamily: 'monospace', textAlign: 'center' },
  completedBody: {
    fontSize: fonts.small,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'monospace',
  },
  completedActions: { alignItems: 'center', gap: spacing.lg, marginTop: spacing.lg, width: '100%' },
  restartBtn: {
    width: '100%',
  },
  restartBorder: {
    borderWidth: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 2,
  },
  restartText: { fontSize: fonts.small, fontWeight: '800', fontFamily: 'monospace', letterSpacing: 1 },

  err: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errText: { fontSize: fonts.small, fontFamily: 'monospace' },
});
