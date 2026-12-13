import { useCallback, useRef, useState } from 'react';
import { cactusClient } from '../services/cactusClient';
import { nativeBridge } from '../services/nativeBridge';

interface SpeechRecognitionResultLike {
  0: { transcript: string };
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useVoiceCapture(
  context: 'agent' | 'emergency',
  onTranscript: (transcript: string, meta: { latencyMs: number; engine: string }) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveCaption, setLiveCaption] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const capturedTextRef = useRef('');
  const fallbackTimerRef = useRef<number | null>(null);

  const finalizeWithWhistle = useCallback(
    async (spokenText: string) => {
      setIsListening(false);
      setIsTranscribing(true);
      try {
        const res = await cactusClient.runWhistle({
          audioByteLength: Math.max(4096, spokenText.length * 512),
          fallbackTranscript: spokenText,
          context,
        });
        setLiveCaption('');
        onTranscript(res.transcript, { latencyMs: res.latencyMs, engine: res.engine });
      } finally {
        setIsTranscribing(false);
      }
    },
    [context, onTranscript]
  );

  const stopListening = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Already stopped
      }
      recognitionRef.current = null;
      return;
    }
    if (isListening) {
      void finalizeWithWhistle(capturedTextRef.current);
    }
  }, [finalizeWithWhistle, isListening]);

  const startListening = useCallback(
    (simulatedPhrase?: string) => {
      void nativeBridge.haptic('medium');
      capturedTextRef.current = simulatedPhrase || '';

      if (simulatedPhrase) {
        setIsListening(true);
        setLiveCaption(simulatedPhrase);
        fallbackTimerRef.current = window.setTimeout(() => {
          fallbackTimerRef.current = null;
          void finalizeWithWhistle(simulatedPhrase);
        }, 420);
        return;
      }

      const SpeechCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
          .webkitSpeechRecognition;

      if (SpeechCtor) {
        try {
          const rec = new SpeechCtor();
          rec.lang = 'en-US';
          rec.interimResults = true;
          rec.maxAlternatives = 1;
          rec.continuous = false;
          recognitionRef.current = rec;
          setIsListening(true);
          setLiveCaption('Listening via Whistle…');

          rec.onresult = (ev) => {
            let text = '';
            for (let i = 0; i < ev.results.length; i += 1) {
              text += ev.results[i][0].transcript;
            }
            capturedTextRef.current = text.trim();
            setLiveCaption(text.trim() || 'Listening via Whistle…');
          };

          rec.onerror = () => {
            recognitionRef.current = null;
            void finalizeWithWhistle(capturedTextRef.current);
          };

          rec.onend = () => {
            recognitionRef.current = null;
            void finalizeWithWhistle(capturedTextRef.current);
          };

          rec.start();
          return;
        } catch {
          // Fall through to simulated capture
        }
      }

      // Offline / headless preview fallback: brief capture then Whistle demo phrase
      setIsListening(true);
      setLiveCaption('Listening via Whistle (Demo)…');
      fallbackTimerRef.current = window.setTimeout(() => {
        fallbackTimerRef.current = null;
        void finalizeWithWhistle(
          context === 'emergency'
            ? 'Severe bleeding on forearm'
            : 'Set a timer for 2 minutes for tea'
        );
      }, 900);
    },
    [context, finalizeWithWhistle]
  );

  return {
    isListening,
    isTranscribing,
    liveCaption,
    startListening,
    stopListening,
  };
}
