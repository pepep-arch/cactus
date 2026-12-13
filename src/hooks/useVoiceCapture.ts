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

/**
 * Downsamples Float32 PCM chunks to 16 kHz mono Float32Array for Cactus Whistle.
 */
function resampleTo16k(chunks: Float32Array[], inputRate: number): Float32Array {
  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const merged = new Float32Array(totalLen);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  if (inputRate === 16000 || totalLen === 0) return merged;
  const ratio = inputRate / 16000;
  const newLen = Math.max(1, Math.floor(totalLen / ratio));
  const out = new Float32Array(newLen);
  for (let i = 0; i < newLen; i += 1) {
    const idx = Math.min(totalLen - 1, Math.floor(i * ratio));
    out[i] = merged[idx];
  }
  return out;
}

export function useVoiceCapture(
  context: 'agent' | 'emergency',
  onTranscript: (transcript: string, meta: { latencyMs: number; engine: string }) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveCaption, setLiveCaption] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const capturedTextRef = useRef('');
  const finalizedRef = useRef(false);

  // Real 16 kHz PCM capture refs for offline Whistle WASM
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const sampleRateRef = useRef<number>(16000);

  const cleanupAudio = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  };

  const finalizeOnce = useCallback(
    async (spokenText: string, pcm?: Float32Array) => {
      if (finalizedRef.current) return;
      finalizedRef.current = true;
      setIsListening(false);
      cleanupAudio();

      if (!spokenText.trim() && (!pcm || pcm.length === 0)) {
        setLiveCaption('');
        setVoiceError('No speech detected. Please speak clearly or type your request.');
        return;
      }

      setIsTranscribing(true);
      try {
        const res = await cactusClient.runWhistle({
          audioByteLength: pcm ? pcm.byteLength : Math.max(1024, spokenText.length * 256),
          pcmFloat32: pcm,
          fallbackTranscript: spokenText,
          context,
        });
        setLiveCaption('');
        if (res.transcript.trim()) {
          setVoiceError(null);
          onTranscript(res.transcript.trim(), { latencyMs: res.latencyMs, engine: res.engine });
        } else {
          setVoiceError('Could not transcribe audio offline. Try typing or speaking closer to the mic.');
        }
      } catch {
        setLiveCaption('');
        setVoiceError('Voice transcription failed. Please type your request.');
      } finally {
        setIsTranscribing(false);
      }
    },
    [context, onTranscript]
  );

  const stopListening = useCallback(() => {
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
      const pcm =
        pcmChunksRef.current.length > 0
          ? resampleTo16k(pcmChunksRef.current, sampleRateRef.current)
          : undefined;
      pcmChunksRef.current = [];
      void finalizeOnce(capturedTextRef.current, pcm);
    }
  }, [finalizeOnce, isListening]);

  const startListening = useCallback(
    async (explicitTestPhrase?: string) => {
      void nativeBridge.haptic('medium');
      setVoiceError(null);
      finalizedRef.current = false;
      capturedTextRef.current = explicitTestPhrase || '';
      pcmChunksRef.current = [];

      if (explicitTestPhrase) {
        setIsListening(true);
        setLiveCaption(explicitTestPhrase);
        window.setTimeout(() => {
          void finalizeOnce(explicitTestPhrase);
        }, 250);
        return;
      }

      // 1. Try real 16 kHz PCM capture for offline Cactus Whistle WASM
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const processor = ctx.createScriptProcessor(4096, 1, 1);
          sampleRateRef.current = ctx.sampleRate;
          processor.onaudioprocess = (ev) => {
            const input = ev.inputBuffer.getChannelData(0);
            pcmChunksRef.current.push(new Float32Array(input));
          };
          source.connect(processor);
          processor.connect(ctx.destination);
          streamRef.current = stream;
          audioCtxRef.current = ctx;

          // Also attach Web Speech API if available so live captions appear while recording
          const SpeechCtor =
            (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
            (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

          if (SpeechCtor) {
            try {
              const rec = new SpeechCtor();
              rec.lang = 'en-US';
              rec.interimResults = true;
              rec.maxAlternatives = 1;
              rec.continuous = false;
              recognitionRef.current = rec;
              rec.onresult = (ev) => {
                let text = '';
                for (let i = 0; i < ev.results.length; i += 1) {
                  text += ev.results[i][0].transcript;
                }
                capturedTextRef.current = text.trim();
                setLiveCaption(text.trim() || 'Listening (Whistle PCM)…');
              };
              rec.onerror = () => {
                recognitionRef.current = null;
              };
              rec.onend = () => {
                recognitionRef.current = null;
                const pcm =
                  pcmChunksRef.current.length > 0
                    ? resampleTo16k(pcmChunksRef.current, sampleRateRef.current)
                    : undefined;
                pcmChunksRef.current = [];
                void finalizeOnce(capturedTextRef.current, pcm);
              };
              rec.start();
            } catch {
              // PCM capture continues even if Web Speech is unavailable (e.g. offline Android WebView)
            }
          }

          setIsListening(true);
          setLiveCaption('Listening (tap mic again to stop)…');
          return;
        } catch {
          cleanupAudio();
          setVoiceError('Microphone permission denied or unavailable. Type your request instead.');
          return;
        }
      }

      setVoiceError('Microphone is not available on this device. Please type your request.');
    },
    [finalizeOnce]
  );

  return {
    isListening,
    isTranscribing,
    liveCaption,
    voiceError,
    startListening,
    stopListening,
  };
}
