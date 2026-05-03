# SOS Ayuda - Cyber-Medical HUD 🦾🚑

![SOS Ayuda HUD](https://img.shields.io/badge/Status-Premium-brightgreen)
![React Native](https://img.shields.io/badge/Platform-React_Native-61DAFB)
![Expo](https://img.shields.io/badge/Powered_by-Expo-000020)

**SOS Ayuda** es una aplicación de primeros auxilios de alta disponibilidad diseñada bajo una estética de **Cyber-Medical HUD**. Proporciona guías críticas, gestión de ficha médica (ICE) y geolocalización avanzada para situaciones de emergencia donde cada segundo cuenta.

---

## ⚡ Características Principales

- **HUD de Emergencia:** Interfaz de alto contraste (Dark/Light Mode) optimizada para situaciones de estrés.
- **Ficha Médica (ICE):** Almacenamiento local de RUT, grupo sanguíneo, alergias y patologías críticas.
- **Envío Silencioso:** Exportación automática de ficha clínica vía EmailJS (invisible para el usuario) para informar a servicios médicos.
- **Geolocalización GPS:** Módulo de mapa con coordenadas exactas y respaldo de apertura en Google Maps externo.
- **Guías de Voz:** Instrucciones paso a paso para múltiples categorías de emergencia (Paro cardiaco, Trauma, Intoxicaciones, etc.).
- **Modo SOS:** Activación de linterna y alertas visuales para rescate.

## 🛠️ Tecnologías

- **Core:** React Native + Expo
- **Navegación:** React Navigation
- **Persistencia:** AsyncStorage
- **Mapas:** Expo Location + React Native Maps
- **Email:** EmailJS (REST API)
- **Documentos:** Expo Print + Expo Sharing (Generación de PDF)

## 📦 Instalación

1. Clona este repositorio:
   ```bash
   git clone https://github.com/tu-usuario/primeros-auxilios.git
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura tus credenciales de EmailJS en `src/config/emailConfig.js` (ver sección de Seguridad).
4. Inicia el proyecto:
   ```bash
   npx expo start
   ```

## 🔐 Seguridad y Credenciales

Este proyecto utiliza **EmailJS** para el envío de reportes médicos. Por seguridad, el archivo `src/config/emailConfig.js` está incluido en el `.gitignore`.

Para que el envío funcione, crea el archivo en esa ruta con el siguiente formato:

```javascript
export const EMAILJS_CONFIG = {
  SERVICE_ID: "tu_service_id",
  TEMPLATE_ID: "tu_template_id",
  PUBLIC_KEY: "tu_public_key"
};
```

## 🎨 Diseño Aesthetic

La app utiliza una paleta de colores **Neón HUD**:
- `Danger Red (#FF4255)` para alertas críticas.
- `Cyber Blue (#00A3FF)` para información técnica.
- `HUD Dark (#0D0005)` para el fondo de alto contraste.

---
*SOS Ayuda - Salvando vidas un paso a la vez.*
