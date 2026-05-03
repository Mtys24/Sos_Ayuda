import { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, fonts, spacing, radius, shadow } from '../theme';

const BPM_INTERVAL = 600;       // 100 bpm = 600ms por compresión
const TOTAL = 30;
const BREATHE_MS = 4000;        // 4 segundos para dar 2 respiraciones

export function RCPTimer() {
  const [isRunning, setIsRunning] = useState(false);
  const [count, setCount]         = useState(0);
  const [phase, setPhase]         = useState('idle'); // idle | compress | breathe
  const [cycle, setCycle]         = useState(1);
  const [breatheLeft, setBreatheLeft] = useState(4);

  // Refs para acceso seguro dentro de callbacks sin stale closure
  const isRunningRef  = useRef(false);
  const phaseRef      = useRef('idle');
  const countRef      = useRef(0);
  const breatheTimerRef  = useRef(null);
  const breatheTickRef   = useRef(null);

  const scaleAnim  = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;

  const pulse = useCallback(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleAnim,   { toValue: 1.22, duration: 130, useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 1,    duration: 130, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(scaleAnim,   { toValue: 1,    duration: 380, useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 0,    duration: 380, useNativeDriver: true }),
      ]),
    ]).start();
  }, [scaleAnim, glowOpacity]);

  const startBreathePhase = useCallback(() => {
    phaseRef.current = 'breathe';
    setPhase('breathe');
    setBreatheLeft(4);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Cuenta regresiva visual 4-3-2-1
    let remaining = 4;
    breatheTickRef.current = setInterval(() => {
      remaining -= 1;
      setBreatheLeft(remaining);
      if (remaining <= 0) {
        clearInterval(breatheTickRef.current);
      }
    }, 1000);

    // Al terminar la respiración, vuelve a compresiones
    breatheTimerRef.current = setTimeout(() => {
      if (!isRunningRef.current) return;
      clearInterval(breatheTickRef.current);
      countRef.current = 0;
      phaseRef.current = 'compress';
      setCount(0);
      setPhase('compress');
      setCycle(c => c + 1);
    }, BREATHE_MS);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    isRunningRef.current = true;
    countRef.current = 0;
    phaseRef.current = 'compress';
    setCount(0);
    setPhase('compress');

    // El interval corre TODO el tiempo — durante la fase de respiración
    // simplemente ignora los ticks sin hacer nada
    const interval = setInterval(() => {
      if (!isRunningRef.current)         return;
      if (phaseRef.current !== 'compress') return;

      countRef.current += 1;
      const c = countRef.current;
      setCount(c);
      pulse();
      Haptics.impactAsync(
        c === TOTAL
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Medium
      );

      if (c >= TOTAL) {
        startBreathePhase();
      }
    }, BPM_INTERVAL);

    return () => {
      clearInterval(interval);
      clearTimeout(breatheTimerRef.current);
      clearInterval(breatheTickRef.current);
      isRunningRef.current = false;
    };
  }, [isRunning, pulse, startBreathePhase]);

  const toggle = () => {
    if (isRunning) {
      isRunningRef.current = false;
      clearTimeout(breatheTimerRef.current);
      clearInterval(breatheTickRef.current);
      setIsRunning(false);
      setPhase('idle');
      setCount(0);
      setCounterAnim();
    } else {
      setCycle(1);
      setIsRunning(true);
    }
  };

  // Pequeña animación del contador al resetear
  const setCounterAnim = () => scaleAnim.setValue(1);

  const isBreathe = phase === 'breathe';
  const isIdle    = phase === 'idle';

  const circleColor = isBreathe ? '#00C853' : '#C62828';
  const centerContent = isIdle
    ? '▶'
    : isBreathe
    ? String(breatheLeft)
    : String(count).padStart(2, '0');

  return (
    <View style={styles.card}>
      {/* Título */}
      <View style={styles.titleRow}>
        <Text style={styles.title}>Metrónomo RCP</Text>
        <View style={styles.bpmBadge}>
          <Text style={styles.bpmText}>100 BPM</Text>
        </View>
        {!isIdle && (
          <View style={styles.cycleBadge}>
            <Text style={styles.cycleText}>Ciclo {cycle}</Text>
          </View>
        )}
      </View>

      {/* Instrucción actual */}
      <Text style={[styles.instruction, isBreathe && styles.instructionBreathe]}>
        {isIdle
          ? 'Toca el círculo o el botón para iniciar'
          : isBreathe
          ? '💨 DAR 2 RESPIRACIONES'
          : '💪 COMPRIMIR — fuertes y rápidas'}
      </Text>

      {/* Círculo principal */}
      <TouchableOpacity onPress={toggle} activeOpacity={0.85} style={styles.circleWrapper}>
        <Animated.View style={[styles.glow, { backgroundColor: circleColor, opacity: glowOpacity }]} />
        <Animated.View style={[styles.circle, { backgroundColor: circleColor, transform: [{ scale: scaleAnim }] }]}>
          <Text style={[styles.centerNum, (isIdle || isBreathe) && styles.centerNumSm]}>
            {centerContent}
          </Text>
          {!isIdle && !isBreathe && (
            <Text style={styles.centerLabel}>/ {TOTAL}</Text>
          )}
          {isBreathe && (
            <Text style={styles.centerLabel}>seg</Text>
          )}
        </Animated.View>
      </TouchableOpacity>

      {/* Grid de 30 puntos para compresiones */}
      {!isIdle && !isBreathe && (
        <View style={styles.dotGrid}>
          {Array.from({ length: TOTAL }).map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i < count && styles.dotDone]}
            />
          ))}
        </View>
      )}

      {isBreathe && (
        <View style={styles.breatheSteps}>
          <Text style={styles.breatheStep}>1. Inclina la cabeza hacia atrás</Text>
          <Text style={styles.breatheStep}>2. Cierra la nariz · sopla 1 segundo</Text>
          <Text style={styles.breatheStep}>3. Repite · el pecho debe elevarse</Text>
        </View>
      )}

      {/* Botón */}
      <TouchableOpacity
        style={[styles.btn, isRunning && styles.btnStop]}
        onPress={toggle}
      >
        <Text style={styles.btnText}>
          {isRunning ? '⏹  Detener' : '▶  Iniciar metrónomo'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0D0D1A',
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    ...shadow.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
  },
  title: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: fonts.subtitle,
    fontWeight: '800',
  },
  bpmBadge: {
    backgroundColor: '#C62828',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  bpmText: {
    color: '#fff',
    fontSize: fonts.micro,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  cycleBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  cycleText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: fonts.micro,
    fontWeight: '700',
  },
  instruction: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: fonts.small,
    fontWeight: '600',
    textAlign: 'center',
  },
  instructionBreathe: {
    color: '#69F0AE',
    fontSize: fonts.subtitle,
    fontWeight: '800',
  },
  circleWrapper: {
    width: 170,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
  },
  circle: {
    width: 148,
    height: 148,
    borderRadius: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  centerNum: {
    color: '#fff',
    fontSize: 68,
    fontWeight: '900',
    lineHeight: 72,
    letterSpacing: -2,
  },
  centerNumSm: {
    fontSize: 52,
    lineHeight: 56,
    letterSpacing: 0,
  },
  centerLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: fonts.small,
    fontWeight: '700',
    marginTop: -4,
  },
  dotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 5,
    maxWidth: 260,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  dotDone: {
    backgroundColor: '#C62828',
    borderColor: '#FF5252',
  },
  breatheSteps: {
    alignSelf: 'stretch',
    backgroundColor: 'rgba(0, 200, 83, 0.1)',
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 200, 83, 0.3)',
    gap: spacing.xs,
  },
  breatheStep: {
    color: '#69F0AE',
    fontSize: fonts.small,
    fontWeight: '600',
  },
  btn: {
    alignSelf: 'stretch',
    backgroundColor: '#C62828',
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    alignItems: 'center',
    ...shadow.md,
    shadowColor: '#C62828',
  },
  btnStop: {
    backgroundColor: '#37474F',
    shadowColor: '#000',
  },
  btnText: {
    color: '#fff',
    fontSize: fonts.subtitle,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
