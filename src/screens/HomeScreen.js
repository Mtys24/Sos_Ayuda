import { useRef, useEffect, useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
  Dimensions,
  TextInput,
  Image,
  ScrollView,
  Switch,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView } from 'expo-camera';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import emailjs from '@emailjs/browser';
import { emergencies } from '../data/emergencies';
import { CallButton } from '../components/CallButton';
import { GPSBadge } from '../components/GPSBadge';
import { SOSMode } from '../components/SOSMode';
import { useTheme } from '../context/ThemeContext';
import { darkColors, lightColors, fonts, spacing, radius, shadow } from '../theme';
import { EMAILJS_CONFIG } from '../config/emailConfig';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = (SCREEN_W - spacing.md * 3) / 2;

const CATEGORIES = ['Todos', 'Cardio', 'Respiratorio', 'Trauma', 'Neurologico', 'Toxicologico', 'General'];

// Configuración movida a src/config/emailConfig.js
const { SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY } = EMAILJS_CONFIG;

// ─── Floating ambient orb ─────────────────────────────────────────────────────
function Orb({ size, x, y, color, duration, delay }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true }),
        ])
      ).start();
    }, delay);
    return () => clearTimeout(t);
  }, []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -22] });
  const opacity    = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.22, 0.07, 0.22] });

  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, top: y,
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: color,
        opacity, transform: [{ translateY }],
      }}
    />
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ onSettingsPress, onMapPress, onMedicalPress, colors, isDark }) {
  const fadeIn     = useRef(new Animated.Value(0)).current;
  const logoScale  = useRef(new Animated.Value(0.6)).current;
  const slideUp    = useRef(new Animated.Value(30)).current;
  const pulseBig   = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn,     { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(logoScale,  { toValue: 1, tension: 55, friction: 6, delay: 80, useNativeDriver: true }),
      Animated.spring(slideUp,    { toValue: 0, tension: 60, friction: 9, delay: 180, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseBig, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseBig, { toValue: 1,    duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const styles = useMemo(() => heroStyles(colors, isDark), [colors, isDark]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDark ? ['#1A0008', '#0D0005', colors.background] : ['#FFFFFF', '#E8EEF5']}
        style={StyleSheet.absoluteFill}
      />

      {isDark && (
        <>
          <Orb size={200} x={-70}           y={-50} color={colors.danger}   duration={3800} delay={0}   />
          <Orb size={130} x={SCREEN_W - 80} y={15}  color={colors.info}     duration={4300} delay={600} />
          <Orb size={90}  x={SCREEN_W * 0.45} y={110} color={colors.success} duration={3500} delay={300} />
          <Orb size={65}  x={30}            y={130} color={colors.warning}  duration={5000} delay={900} />
        </>
      )}

      <Animated.View style={[styles.content, { opacity: fadeIn }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.headerBtn} onPress={onMedicalPress}>
            <Ionicons name="medical-outline" size={24} color={colors.danger} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={onMapPress}>
            <Ionicons name="map-outline" size={24} color={colors.info} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={onSettingsPress}>
            <Ionicons name="settings-outline" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.mainInfo}>
          <Animated.View style={[{ transform: [{ scale: logoScale }, { scale: pulseBig }] }]}>
            <Image 
              source={require('../../assets/logo.png')} 
              style={styles.logo} 
              resizeMode="contain"
            />
          </Animated.View>

          <Animated.View style={[styles.textBlock, { transform: [{ translateY: slideUp }] }]}>
            <Text style={styles.appName}>SOS Ayuda</Text>
            <Text style={styles.tagline}>Primeros auxilios guiados por voz</Text>

            <View style={styles.pills}>
              <View style={styles.pill}><Text style={styles.pillText}>📵 Offline</Text></View>
              <View style={styles.pill}><Text style={styles.pillText}>🔊 Voz</Text></View>
              <View style={styles.pill}><Text style={styles.pillText}>⚡ Rápido</Text></View>
            </View>
          </Animated.View>
        </View>
      </Animated.View>

      <TouchableOpacity onPress={onMapPress} activeOpacity={0.7}>
        <GPSBadge />
      </TouchableOpacity>

      <View style={styles.alertBar}>
        <Text style={styles.alertText}>🔈  Sube el volumen al máximo antes de comenzar</Text>
      </View>
    </View>
  );
}

// ─── Medical ID Modal ───────────────────────────────────────────────────────
function MedicalIDModal({ visible, onClose, colors, isDark }) {
  const styles = useMemo(() => mainStyles(colors, isDark), [colors, isDark]);
  const [info, setInfo] = useState(null);
  const [recipient, setRecipient] = useState('');
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (visible) {
      AsyncStorage.getItem('medicalInfo').then(data => {
        if (data) {
          const parsed = JSON.parse(data);
          setInfo(parsed);
          if (parsed.recipientEmail) setRecipient(parsed.recipientEmail);
        }
      });
    }
  }, [visible]);

  const exportPDF = async () => {
    if (!info) return;
    try {
      const html = `
        <html>
          <body style="font-family: sans-serif; padding: 20px;">
            <div style="border: 2px solid #FF4255; border-radius: 10px; padding: 20px;">
              <h1 style="color: #FF4255; text-align: center;">FICHA MÉDICA DE EMERGENCIA</h1>
              <p><strong>NOMBRE:</strong> ${info.name}</p>
              <p><strong>RUT:</strong> ${info.rut}</p>
              <p><strong>SANGRE:</strong> ${info.bloodType}</p>
              <p><strong>PATOLOGÍAS:</strong> ${info.pathologies || 'Ninguna'}</p>
              <p><strong>ALERGIAS:</strong> ${info.allergies || 'Ninguna'}</p>
            </div>
          </body>
        </html>
      `;
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (e) {
      Alert.alert('Error', 'No se pudo generar el PDF.');
    }
  };

  const handleSilentSend = async () => {
    if (!recipient) {
      Alert.alert('Error', 'Ingresa un destinatario.');
      return;
    }

    if (SERVICE_ID === "YOUR_SERVICE_ID") {
      Alert.alert('Configuración Requerida', 'Faltan los IDs de configuración.');
      return;
    }

    if (recipient && !PUBLIC_KEY.includes("YOUR")) {
      setSending(true);
      try {
        const data = {
          service_id: SERVICE_ID,
          template_id: TEMPLATE_ID,
          user_id: PUBLIC_KEY,
          template_params: {
            to_email: recipient.trim(),
            user_name: info?.name || 'Usuario',
            user_rut: info?.rut || '---',
            user_blood: info?.bloodType || '---',
            user_pathologies: info?.pathologies || 'Ninguna',
            user_allergies: info?.allergies || 'Ninguna',
            user_metrics: `${info?.height || '--'}cm / ${info?.weight || '--'}kg`,
          }
        };

        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        if (response.ok) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert('✅ Enviado', 'Ficha médica enviada automáticamente.');
          setShowEmailPrompt(false);
        } else {
          const errText = await response.text();
          throw new Error(errText);
        }
      } catch (e) {
        console.error('EmailJS Error:', e);
        Alert.alert('Error', 'No se pudo enviar automáticamente. Revisa tus IDs de EmailJS.');
      } finally {
        setSending(false);
      }
    } else {
      Alert.alert('Configuración Requerida', 'Faltan los IDs de EmailJS en el código.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <BlurView intensity={40} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
        <View style={[styles.medicalCard, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
          <View style={styles.medicalHeader}>
            <Ionicons name="medical" size={32} color={colors.danger} />
            <Text style={[styles.medicalTitle, { color: colors.textPrimary }]}>FICHA MÉDICA (ICE)</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close-circle" size={32} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.medicalContent}>
            <View style={styles.medicalItem}>
              <Text style={[styles.medicalLabel, { color: colors.textMuted }]}>NOMBRE COMPLETO</Text>
              <Text style={[styles.medicalVal, { color: colors.textPrimary }]}>{info?.name || 'No especificado'}</Text>
            </View>
            <View style={styles.medicalRow}>
              <View style={[styles.medicalItem, { flex: 1.5 }]}>
                <Text style={[styles.medicalLabel, { color: colors.textMuted }]}>RUT / DNI</Text>
                <Text style={[styles.medicalVal, { color: colors.textPrimary }]}>{info?.rut || '---'}</Text>
              </View>
              <View style={[styles.medicalItem, { flex: 1 }]}>
                <Text style={[styles.medicalLabel, { color: colors.textMuted }]}>SANGRE</Text>
                <Text style={[styles.medicalVal, { color: colors.danger }]}>{info?.bloodType || '---'}</Text>
              </View>
            </View>
            <View style={styles.medicalItem}>
              <Text style={[styles.medicalLabel, { color: colors.textMuted }]}>PATOLOGÍAS / ENFERMEDADES</Text>
              <Text style={[styles.medicalVal, { color: colors.textPrimary, fontSize: 16 }]}>{info?.pathologies || 'Ninguna conocida'}</Text>
            </View>
            <View style={styles.medicalItem}>
              <Text style={[styles.medicalLabel, { color: colors.textMuted }]}>ALERGIAS</Text>
              <Text style={[styles.medicalVal, { color: colors.textPrimary, fontSize: 16 }]}>{info?.allergies || 'Ninguna conocida'}</Text>
            </View>

            {showEmailPrompt ? (
              <View style={[styles.emailPrompt, { borderColor: colors.info }]}>
                <Text style={{ color: colors.textSecondary, fontSize: 10, marginBottom: 5 }}>DESTINATARIO:</Text>
                <TextInput
                  style={[styles.emailInput, { color: colors.textPrimary, backgroundColor: colors.background }]}
                  placeholder="ejemplo@gmail.com"
                  placeholderTextColor={colors.textMuted}
                  value={recipient}
                  onChangeText={setRecipient}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                   <TouchableOpacity 
                    style={[styles.promptBtn, { backgroundColor: colors.info, flex: 1 }]} 
                    onPress={handleSilentSend}
                    disabled={sending}
                  >
                    {sending ? <ActivityIndicator color="#FFF" /> : <Text style={{ color: '#FFF', fontWeight: 'bold' }}>ENVIAR AHORA</Text>}
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.promptBtn, { backgroundColor: colors.surfaceRaised }]} onPress={() => setShowEmailPrompt(false)}>
                    <Text style={{ color: colors.textSecondary }}>CANCELAR</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.exportRow}>
                <TouchableOpacity style={[styles.exportBtn, { borderColor: colors.info }]} onPress={() => setShowEmailPrompt(true)}>
                  <Ionicons name="paper-plane" size={20} color={colors.info} />
                  <Text style={[styles.exportBtnText, { color: colors.info }]}>ENVÍO AUTOMÁTICO</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.exportBtn, { borderColor: colors.success }]} onPress={exportPDF}>
                  <Ionicons name="share-social" size={20} color={colors.success} />
                  <Text style={[styles.exportBtnText, { color: colors.success }]}>PDF / COMPARTIR</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ─── Emergency card ───────────────────────────────────────────────────────────
function EmCard({ item, onPress, index, colors, isDark }) {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(55)).current;
  const scale      = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const delay = 150 + index * 75;
    Animated.parallel([
      Animated.timing(opacity,    { toValue: 1, duration: 380, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, delay, tension: 70, friction: 9, useNativeDriver: true }),
    ]).start();
  }, []);

  const pressIn  = () => Animated.spring(scale, { toValue: 0.93, useNativeDriver: true, tension: 140 }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, tension: 80  }).start();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(item);
  };

  const styles = useMemo(() => cardStyles(colors, isDark), [colors, isDark]);

  return (
    <Animated.View style={[styles.cardWrap, { opacity, transform: [{ translateY }, { scale }] }]}>
      <TouchableOpacity
        style={[styles.card, { borderColor: isDark ? item.color + '60' : colors.borderStrong }]}
        onPress={handlePress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        activeOpacity={0.9}
      >
        {!isDark && <View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }]} />}
        <BlurView intensity={isDark ? 25 : 40} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
        <View style={[styles.cardStripe, { backgroundColor: item.color }]} />
        <View style={[styles.cardEmojiWrap, { backgroundColor: item.color + '15' }]}>
          <Ionicons name={item.icon} size={40} color={item.color} />
        </View>
        <View style={styles.cardBody}>
          <Text style={[styles.cardTitle, { color: isDark ? item.color : colors.textPrimary }]} numberOfLines={1}>{item.title}</Text>
          <Text style={[styles.cardSub, { color: colors.textSecondary }]} numberOfLines={2}>{item.subtitle}</Text>
          <View style={[styles.stepsBadge, { borderColor: item.color + (isDark ? '50' : '80') }]}>
            <Text style={[styles.stepsText, { color: isDark ? item.color : colors.textPrimary }]}>{item.steps.length} pasos  ›</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Home screen ──────────────────────────────────────────────────────────────
export function HomeScreen({ navigation }) {
  const { isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;
  const styles = useMemo(() => mainStyles(colors, isDark), [colors, isDark]);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [isSOSVisible, setIsSOSVisible] = useState(false);
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [isMedicalVisible, setIsMedicalVisible] = useState(false);

  const onSelect = useCallback((e) => {
    navigation.navigate('Emergency', { emergencyId: e.id, title: e.title, neonColor: e.color, isPractice: isPracticeMode });
  }, [navigation, isPracticeMode]);

  const filteredEmergencies = emergencies.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'Todos' || e.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <CameraView style={{ width: 0, height: 0 }} enableTorch={isTorchOn} facing="back" />
      <FlatList
        data={filteredEmergencies}
        keyExtractor={i => i.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={
          <>
            <Hero colors={colors} isDark={isDark} onSettingsPress={() => navigation.navigate('Contacts')} onMapPress={() => navigation.navigate('Map')} onMedicalPress={() => setIsMedicalVisible(true)} />
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.sosQuickBtn} onPress={() => setIsSOSVisible(true)}>
                <LinearGradient colors={[isDark ? colors.danger : '#D30035', isDark ? colors.dangerDark : '#991933']} style={styles.sosGradient}>
                  <Ionicons name="flash" size={20} color="#FFFFFF" />
                  <Text style={styles.sosQuickText}>ALERTA SOS</Text>
                </LinearGradient>
              </TouchableOpacity>
              <View style={[styles.practiceToggle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.practiceLabel, { color: colors.textSecondary }]}>PRÁCTICA</Text>
                <Switch value={isPracticeMode} onValueChange={setIsPracticeMode} trackColor={{ false: colors.borderStrong, true: colors.success }} />
              </View>
            </View>
            <View style={styles.utilityRow}>
              <TouchableOpacity style={[styles.utilityBtn, { backgroundColor: isTorchOn ? colors.warningLight : colors.surface, borderColor: isTorchOn ? colors.warning : colors.border }]} onPress={() => setIsTorchOn(!isTorchOn)}>
                <Ionicons name={isTorchOn ? "flashlight" : "flashlight-outline"} size={22} color={isTorchOn ? colors.warning : colors.textSecondary} />
                <Text style={[styles.utilityBtnText, { color: isTorchOn ? colors.warning : colors.textSecondary }]}>LINTERNA</Text>
              </TouchableOpacity>
              <View style={{ flex: 1.5 }}><CallButton size="normal" /></View>
            </View>
            <View style={styles.searchContainer}>
              <BlurView intensity={isDark ? 30 : 15} tint={isDark ? "dark" : "light"} style={[styles.searchBlur, { borderColor: colors.borderStrong, backgroundColor: isDark ? 'rgba(20,20,30,0.5)' : 'rgba(255,255,255,0.8)' }]}>
                <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
                <TextInput style={[styles.searchInput, { color: colors.textPrimary }]} placeholder="Buscar..." placeholderTextColor={colors.textMuted} value={searchQuery} onChangeText={setSearchQuery} />
              </BlurView>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContainer}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity key={cat} style={[styles.categoryBtn, { backgroundColor: colors.surface, borderColor: colors.border }, activeCategory === cat ? { backgroundColor: isDark ? colors.infoLight : '#E0F7FF', borderColor: colors.info } : null]} onPress={() => setActiveCategory(cat)}>
                  <Text style={[styles.categoryText, { color: colors.textSecondary }, activeCategory === cat ? { color: colors.info } : null]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        }
        renderItem={({ item, index }) => <EmCard item={item} onPress={onSelect} index={index} colors={colors} isDark={isDark} />}
        contentContainerStyle={styles.list}
      />
      <SOSMode visible={isSOSVisible} onClose={() => setIsSOSVisible(false)} />
      <MedicalIDModal visible={isMedicalVisible} onClose={() => setIsMedicalVisible(false)} colors={colors} isDark={isDark} />
    </SafeAreaView>
  );
}

const heroStyles = (colors, isDark) => StyleSheet.create({
  container: { overflow: 'hidden' },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  headerTop: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: spacing.sm, gap: spacing.md },
  headerBtn: { padding: spacing.xs },
  mainInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: { width: 60, height: 60, borderRadius: 12 },
  textBlock: { flex: 1, gap: spacing.xs },
  appName: { color: colors.textPrimary, fontSize: fonts.hero, fontWeight: '900', letterSpacing: -1.5 },
  tagline: { color: colors.textSecondary, fontSize: fonts.small, fontWeight: '500' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  pill: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 2, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  pillText: { color: colors.textSecondary, fontSize: 9, fontWeight: '700' },
  alertBar: { backgroundColor: 'rgba(255,42,85,0.10)', borderTopWidth: 1, borderTopColor: 'rgba(255,42,85,0.22)', paddingVertical: spacing.xs, paddingHorizontal: spacing.lg, alignItems: 'center', marginTop: spacing.sm },
  alertText: { color: colors.danger, fontSize: 9, fontWeight: '700' },
});

const cardStyles = (colors, isDark) => StyleSheet.create({
  cardWrap: { width: CARD_W },
  card: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1.5 },
  cardStripe: { height: 4, width: '100%' },
  cardEmojiWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.lg },
  cardBody: { padding: spacing.md, gap: spacing.xs },
  cardTitle: { fontSize: fonts.subtitle, fontWeight: '900' },
  cardSub: { fontSize: fonts.micro, fontWeight: '500' },
  stepsBadge: { alignSelf: 'flex-start', borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 3, marginTop: spacing.xs, borderWidth: 1 },
  stepsText: { fontSize: fonts.micro, fontWeight: '800' },
});

const mainStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1 },
  list: { paddingBottom: spacing.xxl },
  quickActions: { flexDirection: 'row', paddingHorizontal: spacing.md, marginTop: spacing.md, gap: spacing.md, alignItems: 'center' },
  utilityRow: { flexDirection: 'row', paddingHorizontal: spacing.md, marginTop: spacing.sm, gap: spacing.sm, alignItems: 'center' },
  utilityBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 60, borderRadius: radius.md, borderWidth: 1, gap: spacing.xs },
  utilityBtnText: { fontSize: 10, fontWeight: '900', fontFamily: 'monospace' },
  sosQuickBtn: { flex: 1.5, borderRadius: radius.md, overflow: 'hidden' },
  sosGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, gap: spacing.sm },
  sosQuickText: { color: '#FFFFFF', fontWeight: '900', fontFamily: 'monospace' },
  practiceToggle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, borderWidth: 1 },
  practiceLabel: { fontSize: 9, fontWeight: '900', fontFamily: 'monospace' },
  searchContainer: { paddingHorizontal: spacing.md, marginTop: spacing.md },
  searchBlur: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.md, height: 50 },
  searchIcon: { marginRight: spacing.sm },
  searchInput: { flex: 1, fontSize: fonts.small, fontFamily: 'monospace' },
  categoriesContainer: { paddingHorizontal: spacing.md, paddingVertical: spacing.md, gap: spacing.sm },
  categoryBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1 },
  categoryText: { fontSize: fonts.micro, fontWeight: '700', fontFamily: 'monospace' },
  row: { paddingHorizontal: spacing.md, gap: spacing.md, marginBottom: spacing.md },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  medicalCard: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, borderWidth: 2, padding: spacing.xl, maxHeight: '85%' },
  medicalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xl },
  medicalTitle: { fontSize: 16, fontWeight: '900', fontFamily: 'monospace' },
  medicalContent: { gap: spacing.lg, paddingBottom: spacing.xxl },
  medicalRow: { flexDirection: 'row', gap: spacing.md },
  medicalItem: { gap: spacing.xs },
  medicalLabel: { fontSize: 10, fontWeight: '800', fontFamily: 'monospace' },
  medicalVal: { fontSize: 18, fontWeight: '900' },
  exportRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  exportBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50, borderRadius: radius.md, borderWidth: 1, gap: spacing.xs },
  exportBtnText: { fontSize: 10, fontWeight: '900', fontFamily: 'monospace' },
  emailPrompt: { marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, gap: spacing.md },
  emailInput: { height: 50, borderRadius: radius.sm, paddingHorizontal: spacing.md, fontSize: 14 },
  promptBtn: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.sm, alignItems: 'center' },
});
