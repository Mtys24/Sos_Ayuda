import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { darkColors, lightColors, fonts, spacing, radius, shadow } from '../theme';

export function ContactsScreen({ navigation }) {
  const { themeMode, toggleTheme, isDark } = useTheme();
  const colors = isDark ? darkColors : lightColors;

  const [contacts, setContacts] = useState([
    { id: '1', name: '', phone: '' },
    { id: '2', name: '', phone: '' },
  ]);

  const [medicalInfo, setMedicalInfo] = useState({
    name: '',
    rut: '',
    birthDate: '',
    height: '',
    weight: '',
    bloodType: '',
    allergies: '',
    conditions: '',
    pathologies: '', // Nueva campo
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedContacts = await AsyncStorage.getItem('emergencyContacts');
      if (savedContacts) setContacts(JSON.parse(savedContacts));

      const savedMedical = await AsyncStorage.getItem('medicalInfo');
      if (savedMedical) setMedicalInfo(JSON.parse(savedMedical));
    } catch (error) {
      console.error('Error loading data', error);
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem('emergencyContacts', JSON.stringify(contacts));
      await AsyncStorage.setItem('medicalInfo', JSON.stringify(medicalInfo));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Éxito', 'Toda la información ha sido guardada.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la configuración.');
    }
  };

  const formatRUT = (text) => {
    let value = text.replace(/[^0-9kK]/g, '');
    if (value.length > 9) value = value.slice(0, 9);
    if (value.length > 1) {
      const dv = value.slice(-1).toUpperCase();
      const body = value.slice(0, -1);
      return body.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.') + '-' + dv;
    }
    return value;
  };

  const formatDate = (text) => {
    let value = text.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    let formatted = '';
    if (value.length > 0) formatted += value.slice(0, 2);
    if (value.length > 2) formatted += '/' + value.slice(2, 4);
    if (value.length > 4) formatted += '/' + value.slice(4, 8);
    return formatted;
  };

  const updateContact = (id, field, value) => {
    setContacts(contacts.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const updateMedical = (field, value) => {
    let processedValue = value;
    if (field === 'rut') processedValue = formatRUT(value);
    if (field === 'birthDate') processedValue = formatDate(value);
    setMedicalInfo({ ...medicalInfo, [field]: processedValue });
  };

  const ThemeOption = ({ mode, label, icon }) => (
    <TouchableOpacity
      style={[
        styles.themeBtn,
        { borderColor: colors.border, backgroundColor: themeMode === mode ? colors.infoLight : colors.background }
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        toggleTheme(mode);
      }}
    >
      <Ionicons name={icon} size={20} color={themeMode === mode ? colors.info : colors.textSecondary} />
      <Text style={[styles.themeText, { color: themeMode === mode ? colors.info : colors.textSecondary }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>CONFIGURACIÓN</Text>
        <TouchableOpacity onPress={saveData} style={styles.backBtn}>
          <Ionicons name="checkmark" size={28} color={colors.success} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Theme Settings */}
        <View style={styles.section}>
          <View style={styles.cardHeader}>
            <Ionicons name="color-palette-outline" size={20} color={colors.info} />
            <Text style={[styles.cardLabel, { color: colors.info }]}>TEMA DE LA INTERFAZ</Text>
          </View>
          <View style={styles.themeRow}>
            <ThemeOption mode="light" label="Claro" icon="sunny-outline" />
            <ThemeOption mode="dark" label="Oscuro" icon="moon-outline" />
            <ThemeOption mode="system" label="Sistema" icon="settings-outline" />
          </View>
        </View>

        {/* Medical ID Section */}
        <View style={styles.section}>
          <View style={styles.cardHeader}>
            <Ionicons name="medical-outline" size={20} color={colors.danger} />
            <Text style={[styles.cardLabel, { color: colors.danger }]}>FICHA CLÍNICA (ICE)</Text>
          </View>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.danger + '30' }]}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>NOMBRE COMPLETO</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                value={medicalInfo.name}
                onChangeText={(val) => updateMedical('name', val)}
                placeholder="Tu nombre..."
                placeholderTextColor={colors.textMuted}
              />
            </View>
            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textMuted }]}>RUT / DNI</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                  value={medicalInfo.rut}
                  onChangeText={(val) => updateMedical('rut', val)}
                  placeholder="12.345.678-9"
                  placeholderTextColor={colors.textMuted}
                  maxLength={12}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textMuted }]}>FECHA NAC.</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                  value={medicalInfo.birthDate}
                  onChangeText={(val) => updateMedical('birthDate', val)}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  maxLength={10}
                />
              </View>
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textMuted }]}>ALTURA (cm)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                  value={medicalInfo.height}
                  onChangeText={(val) => updateMedical('height', val)}
                  placeholder="175"
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textMuted }]}>PESO (kg)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                  value={medicalInfo.weight}
                  onChangeText={(val) => updateMedical('weight', val)}
                  placeholder="70"
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textMuted }]}>SANGRE</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                  value={medicalInfo.bloodType}
                  onChangeText={(val) => updateMedical('bloodType', val)}
                  placeholder="O+"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>ALERGIAS</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                value={medicalInfo.allergies}
                onChangeText={(val) => updateMedical('allergies', val)}
                placeholder="Polen, Penicilina..."
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>PATOLOGÍAS / ENFERMEDADES</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                value={medicalInfo.pathologies}
                onChangeText={(val) => updateMedical('pathologies', val)}
                placeholder="Diabetes, Asma, Hipertensión..."
                multiline
              />
            </View>
          </View>
        </View>

        {/* Contacts Section */}
        <View style={styles.section}>
          <View style={styles.cardHeader}>
            <Ionicons name="people-outline" size={20} color={colors.info} />
            <Text style={[styles.cardLabel, { color: colors.info }]}>CONTACTOS DE EMERGENCIA</Text>
          </View>
          {contacts.map((contact, index) => (
            <View key={contact.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderStrong }]}>
              <Text style={[styles.label, { color: colors.textMuted }]}>CONTACTO {index + 1}</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary, marginBottom: spacing.sm }]}
                value={contact.name}
                onChangeText={(val) => updateContact(contact.id, 'name', val)}
                placeholder="Nombre..."
              />
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
                value={contact.phone}
                onChangeText={(val) => updateContact(contact.id, 'phone', val)}
                placeholder="Teléfono..."
                keyboardType="phone-pad"
              />
            </View>
          ))}
        </View>

        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.info }]} onPress={saveData}>
          <Text style={styles.saveBtnText}>GUARDAR CONFIGURACIÓN</Text>
        </TouchableOpacity>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.lg, borderBottomWidth: 1 },
  headerTitle: { fontSize: 16, fontWeight: '900', fontFamily: 'monospace' },
  backBtn: { padding: spacing.xs },
  content: { padding: spacing.lg, gap: spacing.xl },
  section: { gap: spacing.md },
  card: { borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, gap: spacing.sm },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  cardLabel: { fontSize: 10, fontWeight: '800', fontFamily: 'monospace' },
  themeRow: { flexDirection: 'row', gap: spacing.sm },
  themeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, gap: spacing.xs },
  themeText: { fontSize: 10, fontWeight: '800', fontFamily: 'monospace' },
  inputGroup: { gap: spacing.xs },
  rowInputs: { flexDirection: 'row', gap: spacing.md },
  label: { fontSize: 9, fontWeight: '900', fontFamily: 'monospace' },
  input: { borderRadius: radius.sm, borderWidth: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, fontSize: 14 },
  saveBtn: { borderRadius: radius.md, height: 60, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xl, ...shadow.glowActive },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
});
