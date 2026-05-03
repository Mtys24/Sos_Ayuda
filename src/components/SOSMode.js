import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { darkColors, lightColors, fonts, spacing, radius, shadow } from '../theme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export function SOSMode({ visible, onClose }) {
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const [permission, requestPermission] = useCameraPermissions();
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [sound, setSound] = useState(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  const intervalRef = useRef(null);

  useEffect(() => {
    if (visible) {
      if (permission && !permission.granted) {
        requestPermission();
      }
      startSOS();
    } else {
      stopSOS();
    }
    return () => stopSOS();
  }, [visible, permission]);

  const startSOS = async () => {
    // Start Alarma - Quitamos el require si el archivo no existe para evitar errores de Metro
    // Cuando el usuario agregue 'assets/siren.mp3', podrá descomentar esto.
    /*
    try {
      const { sound: alarmSound } = await Audio.Sound.createAsync(
        require('../../assets/siren.mp3'),
        { isLooping: true, volume: 1.0 }
      );
      setSound(alarmSound);
      await alarmSound.playAsync();
    } catch (e) {
      console.log('Siren asset missing');
    }
    */

    // Start Flash Screen Animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 1, duration: 250, useNativeDriver: false }),
        Animated.timing(flashAnim, { toValue: 0, duration: 250, useNativeDriver: false }),
      ])
    ).start();

    // Flashlight & Vibration Interval
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      setIsFlashOn(prev => !prev);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 500);
  };

  const stopSOS = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (sound) {
      try {
        await sound.stopAsync();
        await sound.unloadAsync();
      } catch (e) {}
      setSound(null);
    }

    flashAnim.stopAnimation();
    flashAnim.setValue(0);
    setIsFlashOn(false);
  };

  const backgroundColor = flashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [isDark ? colors.background : '#FFFFFF', '#FF0000'],
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Animated.View style={[styles.container, { backgroundColor }]}>
        {visible && permission?.granted && (
          <View style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}>
             <CameraView
                style={{ flex: 1 }}
                enableTorch={isFlashOn}
                facing="back"
              />
          </View>
        )}
        
        <View style={styles.header}>
          <Text style={[styles.emergencyText, { color: '#FFFFFF' }]}>ALERTA SOS ACTIVA</Text>
        </View>

        <View style={styles.iconContainer}>
          <Ionicons name="warning" size={120} color="#FFFFFF" />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.instructionText, { color: '#FFFFFF' }]}>EMITIENDO SEÑAL DE AUXILIO</Text>
          <TouchableOpacity style={styles.stopBtn} onPress={onClose}>
            <Text style={styles.stopBtnText}>DETENER SOS</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xxl,
  },
  header: {
    marginTop: spacing.xl,
  },
  emergencyText: {
    fontSize: 24,
    fontWeight: '900',
    fontFamily: 'monospace',
    letterSpacing: 2,
    textShadowColor: 'black',
    textShadowRadius: 10,
  },
  iconContainer: {
    shadowColor: '#FF0000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 20,
  },
  footer: {
    width: '100%',
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.xl,
  },
  instructionText: {
    fontSize: fonts.small,
    fontWeight: '800',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  stopBtn: {
    width: '100%',
    height: 70,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  stopBtnText: {
    color: '#FF0000',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
