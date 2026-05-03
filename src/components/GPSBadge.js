import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { darkColors, lightColors, fonts, spacing, radius } from '../theme';

export function GPSBadge() {
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState('Obteniendo ubicación...');
  const [errorMsg, setErrorMsg] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado');
        setAddress('Ubicación: Desconocida');
        return;
      }

      try {
        let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocation(loc);

        let reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });

        if (reverseGeocode.length > 0) {
          const { street, streetNumber, city, name, district, subregion } = reverseGeocode[0];
          
          let displayAddress = '';
          if (street && street !== 'Unnamed Road' && street !== 'Road') {
            displayAddress = `${street} ${streetNumber || ''}`;
          } else if (name && name !== 'Unnamed Road' && name !== 'Road') {
            displayAddress = name;
          } else if (district) {
            displayAddress = district;
          } else if (subregion) {
            displayAddress = subregion;
          }

          if (city) {
            displayAddress += displayAddress ? `, ${city}` : city;
          }

          setAddress(displayAddress || 'Ubicación detectada');
        } else {
          setAddress('Ubicación detectada');
        }
        
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();

      } catch (error) {
        setErrorMsg('Error al obtener ubicación');
        setAddress('Ubicación: Error');
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.badge, { opacity: 1, backgroundColor: isDark ? 'rgba(0, 208, 255, 0.05)' : 'rgba(0, 134, 163, 0.05)', borderColor: colors.info + '40' }]}>
        <Ionicons name="location-sharp" size={12} color={colors.info} />
        <Text style={[styles.text, { color: colors.info }]} numberOfLines={1}>
          {address}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    gap: spacing.xs,
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
});
