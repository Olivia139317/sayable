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
    if (voices.length > 0) {
      const enVoices = voices.filter(v => (v.lang || '').toLowerCase().startsWith('en'));
      // Prefer US English, then any English, then default
      const bestVoice = enVoices.find(v => (v.name || '').toLowerCase().includes('us')) 
                     || enVoices.find(v => (v.name || '').toLowerCase().includes('google')) // Better quality usually
                     || enVoices[0] 
                     || voices[0]; // Fallback to system default
      
      if (bestVoice) {
        utterance.voice = bestVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
    
    // Resume audio context for Safari
    if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
    }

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
