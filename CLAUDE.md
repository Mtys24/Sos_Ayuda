# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**SOS Ayuda** — App de primeros auxilios guiada por voz para Android e iOS. Funciona 100% offline. Sin backend, sin login. Construida con Expo (React Native).

## Commands

```bash
npm install          # Instalar dependencias
npx expo start       # Iniciar servidor de desarrollo (escanear QR con Expo Go)
npx expo start --android   # Abrir en emulador Android
npx expo start --ios       # Abrir en simulador iOS
```

No hay tests unitarios configurados. Para verificar comportamiento, usar Expo Go en dispositivo físico.

## Architecture

```
App.js                          # Entry point — monta NavigationContainer
src/
  navigation/AppNavigator.js    # Stack navigator: Home → Emergency
  screens/
    HomeScreen.js               # Grid de emergencias + CallButton fijo
    EmergencyScreen.js          # Pasos con StepCard + VoiceControls fijo
  components/
    CallButton.js               # Botón rojo 131, siempre visible, usa Linking
    StepCard.js                 # Tarjeta de un paso: número, texto, estado visual
    VoiceControls.js            # Barra inferior: Anterior/Siguiente/Repetir/Toggle voz
  hooks/
    useTTS.js                   # Wrapper sobre expo-speech con cola y estado
  data/
    emergencies.js              # Array con los 6 tipos de emergencia y sus pasos
  theme/
    index.js                    # Colores, tipografías, espaciados y radios centralizados
```

### Flujo de datos

1. `emergencies.js` es la única fuente de verdad: cada emergencia tiene `steps[]` con `text` (para UI) y `speech` (para TTS, redactado para que suene natural).
2. `EmergencyScreen` recibe `emergencyId` por params de navegación y busca la emergencia en el array.
3. `useTTS` expone `{ speak, stop, isSpeaking, isEnabled, toggleEnabled }`. Usa `es-419` (español latinoamericano) con rate 0.9 para mayor claridad.
4. `useKeepAwake()` en `EmergencyScreen` evita que la pantalla se apague durante una emergencia.
5. El tema centralizado en `src/theme/index.js` usa tamaños de fuente grandes (22px para pasos, 28px para títulos) pensados para uso bajo estrés.

### Agregar una nueva emergencia

Añadir un objeto al array en `src/data/emergencies.js` con la estructura:
```js
{
  id: 'string_unico',
  title: 'Título corto',
  subtitle: 'Descripción breve',
  icon: 'nombre-icono-ionicons',
  color: '#HEXCOLOR',
  colorLight: '#HEXCOLORCLARO',
  steps: [
    { text: 'Texto en pantalla', speech: 'Texto natural para leer en voz alta.' },
  ],
}
```
No se requiere cambio en ningún otro archivo.

## Key Decisions

- **Expo sobre bare React Native**: simplifica TTS (`expo-speech`) y la distribución sin configuración nativa.
- **`speech` separado de `text` en cada paso**: el texto en pantalla debe ser conciso; el audio debe sonar natural y completo.
- **`language: 'es-419'`** en useTTS: español latinoamericano. Cambiar a `'es-ES'` si el público objetivo es España.
- **Sin estado global (Redux/Context)**: la app es suficientemente simple; el estado vive en `EmergencyScreen`.
