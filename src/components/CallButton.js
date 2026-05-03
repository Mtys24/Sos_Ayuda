import React, { useEffect, useRef, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, Linking, Alert, Animated, View, ActionSheetIOS, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { colors, fonts, spacing, radius, shadow } from '../theme';

const EMERGENCY_NUMBER = '131';

export function CallButton({ size = 'normal' }) {
  const [customContacts, setCustomContacts] = useState([]);
  const ring1 = useRef(new Animated.Value(1)).current;
  const ring2 = useRef(new Animated.Value(1)).current;
  const ring1Opacity = useRef(new Animated.Value(0.8)).current;
  const ring2Opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    loadContacts();
    // Tactical radar pulse
    const pulse = (scale, opacity, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scale, { toValue: 1.5, duration: 1000, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0, duration: 1000, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: delay === 0 ? 0.8 : 0.5, duration: 0, useNativeDriver: true }),
          ]),
        ])
      );

    const a1 = pulse(ring1, ring1Opacity, 0);
    const a2 = pulse(ring2, ring2Opacity, 500);
    a1.start();
    a2.start();
    return () => { a1.stop(); a2.stop(); };
  }, []);

  const loadContacts = async () => {
    try {
      const saved = await AsyncStorage.getItem('emergencyContacts');
      if (saved) {
        const parsed = JSON.parse(saved);
        setCustomContacts(parsed.filter(c => c.name && c.phone));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const makeCall = (number) => {
    const url = `tel:${number}`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
      else Alert.alert('Error', 'No se puede realizar la llamada.');
    });
  };

  const handleCall = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    if (customContacts.length === 0) {
      makeCall(EMERGENCY_NUMBER);
      return;
    }

    const options = ['Llamar al 131 (Ambulancia)', ...customContacts.map(c => `Llamar a ${c.name}`), 'Cancelar'];
    
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: options.length - 1,
          destructiveButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 0) makeCall(EMERGENCY_NUMBER);
          else if (buttonIndex < options.length - 1) makeCall(customContacts[buttonIndex - 1].phone);
        }
      );
    } else {
      Alert.alert(
        'Iniciar Llamada',
        'Seleccione el destinatario:',
        [
          { text: '131 (Ambulancia)', onPress: () => makeCall(EMERGENCY_NUMBER), style: 'destructive' },
          ...customContacts.map(c => ({ text: c.name, onPress: () => makeCall(c.phone) })),
          { text: 'Cancelar', style: 'cancel' }
        ]
      );
    }
  };

  const isSmall = size === 'small';

  return (
    <TouchableOpacity
      onPress={handleCall}
      activeOpacity={0.85}
      style={styles.wrapper}
      accessibilityLabel="Llamar a Emergencias"
      accessibilityRole="button"
    >
      <Animated.View
        style={[
          styles.ring,
          isSmall ? styles.ringSm : styles.ringLg,
          { transform: [{ scale: ring1 }], opacity: ring1Opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          isSmall ? styles.ringSm : styles.ringLg,
          { transform: [{ scale: ring2 }], opacity: ring2Opacity },
        ]}
      />

      <View style={[styles.buttonContainer, isSmall && styles.buttonContainerSm]}>
        <LinearGradient
          colors={['#110000', colors.dangerDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.borderGlow} />
        
        <Ionicons name="warning" size={isSmall ? 14 : 18} color={colors.white} />
        <Text style={[styles.text, isSmall && styles.textSm]}>
          {isSmall ? 'SOS' : 'LLAMADA DE EMERGENCIA'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  ringLg: {
    width: 220,
    height: 54,
    borderRadius: 4,
  },
  ringSm: {
    width: 110,
    height: 38,
    borderRadius: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.danger,
    overflow: 'hidden',
    gap: spacing.sm,
    ...shadow.glowDanger,
    minWidth: 220,
  },
  buttonContainerSm: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    minWidth: 110,
    borderWidth: 1,
  },
  borderGlow: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderColor: 'rgba(255, 42, 85, 0.5)',
    margin: 1,
  },
  text: {
    color: colors.white,
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: colors.danger,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  textSm: {
    fontSize: 10,
    letterSpacing: 1,
  },
});
