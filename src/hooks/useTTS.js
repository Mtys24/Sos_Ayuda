import { useState, useEffect, useCallback, useRef } from 'react';
import * as Speech from 'expo-speech';

// Configuración base más fluida y natural
const BASE_OPTIONS = {
  pitch: 1.0,
  rate: 0.95, // Más rápido que el 0.82 anterior, más conversacional
  volume: 1.0,
};

export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const speakingRef = useRef(false);
  const pendingRef = useRef(null);
  const bestVoiceRef = useRef(null);

  // Inicializar y buscar la mejor voz disponible
  useEffect(() => {
    const initVoice = async () => {
      try {
        const voices = await Speech.getAvailableVoicesAsync();
        // Filtrar voces en español
        const spanishVoices = voices.filter(v => v.language.startsWith('es'));
        
        if (spanishVoices.length > 0) {
          // Priorizar voces mejoradas, o voces de red, o al menos es-419 / es-MX
          const enhanced = spanishVoices.find(v => v.quality === Speech.VoiceQuality.Enhanced);
          const network = spanishVoices.find(v => v.identifier.includes('network') || v.identifier.includes('premium'));
          const latam = spanishVoices.find(v => v.language === 'es-419' || v.language === 'es-MX' || v.language === 'es-CL' || v.language === 'es-AR');
          
          bestVoiceRef.current = enhanced || network || latam || spanishVoices[0];
        }
      } catch (err) {
        console.warn("No se pudieron cargar voces específicas:", err);
      }
    };

    initVoice();

    return () => { Speech.stop(); };
  }, []);

  const _doSpeak = useCallback((text) => {
    speakingRef.current = true;
    setIsSpeaking(true);

    const options = {
      ...BASE_OPTIONS,
      onDone: () => { speakingRef.current = false; setIsSpeaking(false); },
      onStopped: () => { speakingRef.current = false; setIsSpeaking(false); },
      onError: () => {
        // Fallback robusto sin opciones específicas si falla
        Speech.speak(text, {
          language: 'es-ES',
          onDone: () => { speakingRef.current = false; setIsSpeaking(false); },
          onStopped: () => { speakingRef.current = false; setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; setIsSpeaking(false); },
        });
      },
    };

    // Usar la mejor voz si la encontramos, si no, fallback a language: 'es-419'
    if (bestVoiceRef.current?.identifier) {
      options.voice = bestVoiceRef.current.identifier;
    } else {
      options.language = 'es-419';
    }

    Speech.speak(text, options);
  }, []);

  const speak = useCallback((text) => {
    if (!isEnabled || !text) return;
    
    if (speakingRef.current) {
      Speech.stop();
      speakingRef.current = false;
      // Delay corto para liberar el engine de TTS
      pendingRef.current = setTimeout(() => _doSpeak(text), 150);
    } else {
      _doSpeak(text);
    }
  }, [isEnabled, _doSpeak]);

  const stop = useCallback(() => {
    clearTimeout(pendingRef.current);
    Speech.stop();
    speakingRef.current = false;
    setIsSpeaking(false);
  }, []);

  const toggleEnabled = useCallback(() => {
    setIsEnabled(prev => {
      if (prev) stop();
      return !prev;
    });
  }, [stop]);

  return { speak, stop, isSpeaking, isEnabled, toggleEnabled };
}
