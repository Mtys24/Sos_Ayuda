import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Share,
  ActivityIndicator,
  Dimensions,
  Linking,
  Platform,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { darkColors, lightColors, fonts, spacing, radius, shadow } from '../theme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export function MapScreen({ navigation }) {
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado.');
        setLoading(false);
        return;
      }

      // Intentar obtener la última ubicación conocida primero para rapidez
      let lastKnown = await Location.getLastKnownPositionAsync({});
      if (lastKnown) setLocation(lastKnown.coords);

      // Obtener ubicación actual precisa
      let loc = await Location.getCurrentPositionAsync({ 
        accuracy: Location.Accuracy.Balanced,
      });
      
      setLocation(loc.coords);

      let reverse = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (reverse.length > 0) {
        setAddress(reverse[0]);
      }
    } catch (e) {
      setErrorMsg('Error al obtener GPS.');
    } finally {
      setLoading(false);
    }
  };

  const openExternalMap = () => {
    if (!location) return;
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${location.latitude},${location.longitude}`;
    const label = 'Mi Ubicación SOS';
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    Linking.openURL(url);
  };

  const shareLocation = async () => {
    if (!location) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
    await Share.share({
      message: `Ubicación SOS:\n${address?.street || ''} ${address?.streetNumber || ''}\nCoordenadas: ${location.latitude}, ${location.longitude}\nMapa: ${url}`,
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>MAPA DE EMERGENCIA</Text>
        <TouchableOpacity onPress={getLocation} style={styles.backBtn} disabled={loading}>
          {loading ? <ActivityIndicator size="small" color={colors.info} /> : <Ionicons name="refresh" size={24} color={colors.info} />}
        </TouchableOpacity>
      </View>

      <View style={styles.mapWrapper}>
        <MapView
          style={styles.map}
          region={location ? {
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          } : undefined}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          {location && (
            <Marker
              coordinate={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              title="Mi ubicación"
            />
          )}
        </MapView>
        
        {!location && loading && (
          <View style={[StyleSheet.absoluteFill, styles.loadingOverlay, { backgroundColor: colors.background + '80' }]}>
            <ActivityIndicator size="large" color={colors.info} />
            <Text style={{ color: colors.textPrimary, marginTop: 10 }}>Localizando...</Text>
          </View>
        )}
      </View>

      <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.borderStrong }]}>
        <View style={styles.coordRow}>
          <View style={styles.coordBox}>
            <Text style={[styles.coordLabel, { color: colors.textMuted }]}>LATITUD</Text>
            <Text style={[styles.coordVal, { color: colors.textPrimary }]}>{location?.latitude.toFixed(6) || '---'}</Text>
          </View>
          <View style={styles.coordBox}>
            <Text style={[styles.coordLabel, { color: colors.textMuted }]}>LONGITUD</Text>
            <Text style={[styles.coordVal, { color: colors.textPrimary }]}>{location?.longitude.toFixed(6) || '---'}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.externalBtn, { borderColor: colors.info }]} 
          onPress={openExternalMap}
          disabled={!location}
        >
          <Ionicons name="map" size={20} color={colors.info} />
          <Text style={[styles.externalBtnText, { color: colors.info }]}>ABRIR EN GOOGLE MAPS APP</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.shareBtn, { backgroundColor: location ? colors.info : colors.textMuted }]} 
          onPress={shareLocation}
          disabled={!location}
        >
          <Ionicons name="share-social" size={24} color="#FFFFFF" />
          <Text style={styles.shareText}>ENVIAR POSICIÓN A CONTACTOS</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.lg, borderBottomWidth: 1 },
  headerTitle: { fontSize: 16, fontWeight: '900', fontFamily: 'monospace' },
  backBtn: { padding: spacing.xs },
  mapWrapper: { flex: 1, backgroundColor: '#e0e0e0' },
  map: { width: '100%', height: '100%' },
  loadingOverlay: { alignItems: 'center', justifyContent: 'center' },
  infoCard: { padding: spacing.lg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, borderWidth: 1, gap: spacing.md, ...shadow.md },
  coordRow: { flexDirection: 'row', justifyContent: 'space-between' },
  coordBox: { flex: 1, alignItems: 'center' },
  coordLabel: { fontSize: 9, fontWeight: '800', fontFamily: 'monospace' },
  coordVal: { fontSize: 16, fontWeight: '900', fontFamily: 'monospace' },
  externalBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, gap: spacing.sm },
  externalBtnText: { fontSize: 12, fontWeight: '900', fontFamily: 'monospace' },
  shareBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 60, borderRadius: radius.md, gap: spacing.sm, ...shadow.glowActive },
  shareText: { color: '#FFFFFF', fontWeight: '900' },
});
