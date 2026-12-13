/**
 * Pure Web Audio API offline alert engine:
 * - High-output oscillating SOS Distress Siren (zero external audio files needed)
 * - Clean countdown timer completion chime
 * - 110 BPM hands-free CPR chest compression metronome
 */

class OfflineAudioEngine {
  private ctx: AudioContext | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenInterval: number | null = null;
  private cprInterval: number | null = null;
  private morseTimeout: number | null = null;
  private morseOsc: OscillatorNode | null = null;
  private morseGain: GainNode | null = null;
  private morseRunning = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  startSiren(): boolean {
    this.stopSiren();
    const ctx = this.getContext();
    if (!ctx) return false;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(760, ctx.currentTime);
    gain.gain.setValueAtTime(0.32, ctx.currentTime);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    this.sirenOsc = osc;
    this.sirenGain = gain;

    let high = false;
    this.sirenInterval = window.setInterval(() => {
      if (!this.ctx || !this.sirenOsc) return;
      high = !high;
      const now = this.ctx.currentTime;
      this.sirenOsc.frequency.cancelScheduledValues(now);
      this.sirenOsc.frequency.linearRampToValueAtTime(high ? 1320 : 720, now + 0.34);
    }, 380);

    return true;
  }

  stopSiren(): void {
    if (this.sirenInterval !== null) {
      clearInterval(this.sirenInterval);
      this.sirenInterval = null;
    }
    if (this.sirenOsc) {
      try {
        this.sirenOsc.stop();
        this.sirenOsc.disconnect();
      } catch {
        // Already stopped
      }
      this.sirenOsc = null;
    }
    if (this.sirenGain) {
      try {
        this.sirenGain.disconnect();
      } catch {
        // Ignore
      }
      this.sirenGain = null;
    }
  }

  /**
   * International Morse SOS (... --- ...) repeating audio + synchronized light callback.
   * Dot = 180ms, Dash = 540ms, Intra-gap = 180ms, Letter-gap = 540ms, Word-gap = 1260ms.
   */
  startMorseSos(onPulse?: (isLit: boolean, symbolLabel: string) => void): boolean {
    this.stopMorseSos();
    const ctx = this.getContext();
    this.morseRunning = true;

    const unit = 180;
    const sequence: Array<{ lit: boolean; ms: number; label: string }> = [
      // S: dot dot dot
      { lit: true, ms: unit, label: 'S (•)' },
      { lit: false, ms: unit, label: 'S' },
      { lit: true, ms: unit, label: 'S (• •)' },
      { lit: false, ms: unit, label: 'S' },
      { lit: true, ms: unit, label: 'S (• • •)' },
      { lit: false, ms: unit * 3, label: 'Pause' },
      // O: dash dash dash
      { lit: true, ms: unit * 3, label: 'O (—)' },
      { lit: false, ms: unit, label: 'O' },
      { lit: true, ms: unit * 3, label: 'O (— —)' },
      { lit: false, ms: unit, label: 'O' },
      { lit: true, ms: unit * 3, label: 'O (— — —)' },
      { lit: false, ms: unit * 3, label: 'Pause' },
      // S: dot dot dot
      { lit: true, ms: unit, label: 'S (•)' },
      { lit: false, ms: unit, label: 'S' },
      { lit: true, ms: unit, label: 'S (• •)' },
      { lit: false, ms: unit, label: 'S' },
      { lit: true, ms: unit, label: 'S (• • •)' },
      { lit: false, ms: unit * 7, label: 'Word Pause' },
    ];

    if (ctx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.morseOsc = osc;
      this.morseGain = gain;
    }

    let stepIdx = 0;
    const runStep = () => {
      if (!this.morseRunning) return;
      const step = sequence[stepIdx];
      if (this.ctx && this.morseGain) {
        const now = this.ctx.currentTime;
        this.morseGain.gain.cancelScheduledValues(now);
        this.morseGain.gain.setTargetAtTime(step.lit ? 0.28 : 0.0001, now, 0.008);
      }
      onPulse?.(step.lit, step.label);
      stepIdx = (stepIdx + 1) % sequence.length;
      this.morseTimeout = window.setTimeout(runStep, step.ms);
    };

    runStep();
    return true;
  }

  stopMorseSos(): void {
    this.morseRunning = false;
    if (this.morseTimeout !== null) {
      clearTimeout(this.morseTimeout);
      this.morseTimeout = null;
    }
    if (this.morseOsc) {
      try {
        this.morseOsc.stop();
        this.morseOsc.disconnect();
      } catch {
        // Already stopped
      }
      this.morseOsc = null;
    }
    if (this.morseGain) {
      try {
        this.morseGain.disconnect();
      } catch {
        // Ignore
      }
      this.morseGain = null;
    }
  }

  playTimerChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [880, 1108.73, 1318.51];
    notes.forEach((freq, idx) => {
      const startTime = ctx.currentTime + idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.22, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  }

  startCprMetronome(bpm = 110): boolean {
    this.stopCprMetronome();
    const ctx = this.getContext();
    if (!ctx) return false;

    const beatMs = Math.round((60 / bpm) * 1000);
    const tick = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, now);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    };

    tick();
    this.cprInterval = window.setInterval(tick, beatMs);
    return true;
  }

  stopCprMetronome(): void {
    if (this.cprInterval !== null) {
      clearInterval(this.cprInterval);
      this.cprInterval = null;
    }
  }
}

export const offlineAudio = new OfflineAudioEngine();
