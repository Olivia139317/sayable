import { useState, useCallback, useEffect, useRef } from 'react';

interface UseSpeechSynthesisProps {
  onEnd?: () => void;
}

export function useSpeechSynthesis({ onEnd }: UseSpeechSynthesisProps = {}) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      
      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        if (availableVoices.length > 0) {
          setVoices(availableVoices);
        }
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;

      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const speak = useCallback((text: string) => {
    if (!isSupported) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance; // Prevent garbage collection

    utterance.lang = 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = (e) => {
      console.error("TTS Error:", e);
      setIsSpeaking(false);
      onEnd?.();
    };

    // Voice selection logic
    // 1. Try to find a voice that matches the user's preference or best available English
    let selectedVoice: SpeechSynthesisVoice | undefined;
    
    if (voices.length > 0) {
      const enVoices = voices.filter(v => (v.lang || '').toLowerCase().startsWith('en'));
      
      // Priority: 
      // 1. "Google US English" (High quality on Chrome/Android)
      // 2. Any "US" English
      // 3. "Google UK English" or other Google voices
      // 4. Any English voice
      // 5. Any voice (Fallback)
      
      selectedVoice = 
           enVoices.find(v => (v.name || '').includes('Google') && (v.name || '').includes('US'))
        || enVoices.find(v => (v.name || '').includes('US'))
        || enVoices.find(v => (v.name || '').includes('Google'))
        || enVoices[0]
        || voices[0];
    }

    // 2. Apply voice and language
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang; // Match the voice's language!
    } else {
      // If no voice found (voices array empty?), just try generic English
      utterance.lang = 'en-US'; 
    }
    
    // 3. Mobile/Safari specific fixes
    // Force resume if paused (common on iOS)
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    
    // Small timeout to allow cancel() to complete on some devices
    setTimeout(() => {
        window.speechSynthesis.speak(utterance);
    }, 10);


  }, [isSupported, onEnd, voices]);

  const cancel = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  return {
    isSupported,
    isSpeaking,
    speak,
    cancel
  };
}
