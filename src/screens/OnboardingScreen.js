import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { colors, fonts, spacing, radius, shadow } from '../theme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: '100% Offline y Guiado por Voz',
    description: 'Accede a protocolos vitales sin necesidad de internet. La app te guiará paso a paso mediante instrucciones de voz claras.',
    icon: 'mic-outline',
    color: colors.info,
  },
  {
    id: '2',
    title: 'Sube el Volumen al Máximo',
    description: 'En una emergencia, cada segundo cuenta. Asegúrate de tener el volumen alto para escuchar las instrucciones mientras actúas.',
    icon: 'volume-high-outline',
    color: colors.warning,
    testSound: true,
  },
  {
    id: '3',
    title: 'Modo SOS y GPS Integrado',
    description: 'Activa la alarma SOS para pedir ayuda y visualiza tu ubicación exacta para dársela a los servicios de emergencia.',
    icon: 'location-outline',
    color: colors.danger,
  },
];

export function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef(null);

  const viewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleNext = async () => {
    if (currentIndex < SLIDES.length - 1) {
      slidesRef.current.scrollToIndex({ index: currentIndex + 1 });
    } else {
      try {
        await AsyncStorage.setItem('hasCompletedOnboarding', 'true');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.replace('Home');
      } catch (error) {
        console.error('Error saving onboarding state:', error);
      }
    }
  };

  const playTestSound = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      // NOTE: Comentado porque el archivo no existe en assets.
      /*
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/test_sound.mp3')
      );
      await sound.playAsync();
      */
      alert('Sonido de prueba (Simulado): Sube el volumen.');
    } catch (error) {
      console.log('Error playing test sound', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.slide}>
      <View style={[styles.iconContainer, { borderColor: item.color + '40' }]}>
        <Ionicons name={item.icon} size={100} color={item.color} />
      </View>
      <Text style={[styles.title, { color: item.color }]}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
      
      {item.testSound && (
        <TouchableOpacity style={[styles.testBtn, { borderColor: item.color }]} onPress={playTestSound}>
          <Ionicons name="play" size={20} color={item.color} />
          <Text style={[styles.testBtnText, { color: item.color }]}>PROBAR SONIDO</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[colors.background, '#0D0005']}
        style={StyleSheet.absoluteFill}
      />

      <FlatList
        data={SLIDES}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        ref={slidesRef}
      />

      <View style={styles.footer}>
        <View style={styles.paginator}>
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * SCREEN_W, i * SCREEN_W, (i + 1) * SCREEN_W];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 20, 10],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={i.toString()}
                style={[styles.dot, { width: dotWidth, opacity, backgroundColor: SLIDES[currentIndex]?.color || colors.info }]}
              />
            );
          })}
        </View>

        <TouchableOpacity style={[styles.button, { backgroundColor: SLIDES[currentIndex]?.color || colors.info }]} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {currentIndex === SLIDES.length - 1 ? 'COMENZAR' : 'SIGUIENTE'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  slide: { width: SCREEN_W, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  iconContainer: { width: 200, height: 200, borderRadius: 100, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xxl, backgroundColor: 'rgba(255,255,255,0.02)', ...shadow.glowActive },
  title: { fontSize: fonts.title, fontWeight: '900', textAlign: 'center', marginBottom: spacing.md, fontFamily: 'monospace', letterSpacing: 1 },
  description: { fontSize: fonts.stepText, color: colors.textSecondary, textAlign: 'center', lineHeight: 28, paddingHorizontal: spacing.lg },
  footer: { padding: spacing.xl, alignItems: 'center' },
  paginator: { flexDirection: 'row', height: 64, justifyContent: 'center', alignItems: 'center' },
  dot: { height: 10, borderRadius: 5, marginHorizontal: 8 },
  button: { width: '100%', height: 60, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', ...shadow.md },
  buttonText: { color: colors.white, fontSize: fonts.button, fontWeight: '900', letterSpacing: 2 },
  testBtn: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xl, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.sm, borderWidth: 1, gap: spacing.sm },
  testBtnText: { fontWeight: '800', fontSize: fonts.micro, letterSpacing: 1 },
});
