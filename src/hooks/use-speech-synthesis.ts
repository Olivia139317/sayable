import { useState, useCallback, useEffect, useRef } from 'react';

interface UseSpeechSynthesisProps {
  onEnd?: () => void;
}

export function useSpeechSynthesis({ onEnd }: UseSpeechSynthesisProps = {}) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const retriedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsSupported(true);
    }
  }, []);

  const speak = useCallback((text: string) => {
    if (!isSupported) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      onEnd?.();
    };

    const assignVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const enVoices = voices.filter(v => (v.lang || '').toLowerCase().startsWith('en'));
        const usVoice = enVoices.find(v => (v.name || '').toLowerCase().includes('us'));
        utterance.voice = usVoice || enVoices[0] || voices[0] || null;
        window.speechSynthesis.speak(utterance);
      } else if (!retriedRef.current) {
        retriedRef.current = true;
        const handler = () => {
          window.speechSynthesis.onvoiceschanged = null;
          assignVoiceAndSpeak();
        };
        window.speechSynthesis.onvoiceschanged = handler;
      } else {
        window.speechSynthesis.speak(utterance);
      }
    };

    assignVoiceAndSpeak();
  }, [isSupported, onEnd]);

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
