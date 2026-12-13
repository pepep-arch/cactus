/**
 * Capacitor-ready Native Bridge Abstraction.
 * Uses Capacitor native plugins whenever `window.Capacitor` is available inside
 * an Android APK WebView, and falls back seamlessly to standard Web APIs in browsers.
 */

interface CapacitorPlugins {
  Haptics?: {
    impact?: (opts: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void>;
    vibrate?: (opts: { duration: number }) => Promise<void>;
  };
  Clipboard?: {
    write?: (opts: { string: string }) => Promise<void>;
  };
  Share?: {
    share?: (opts: { title?: string; text?: string; url?: string }) => Promise<void>;
  };
  Torch?: {
    enable?: () => Promise<void>;
    disable?: () => Promise<void>;
  };
  Preferences?: {
    get?: (opts: { key: string }) => Promise<{ value: string | null }>;
    set?: (opts: { key: string; value: string }) => Promise<void>;
  };
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: CapacitorPlugins;
}

declare global {
  interface Window {
    Capacitor?: CapacitorGlobal;
  }
}

let activeTorchStream: MediaStream | null = null;

function getCapacitor(): CapacitorGlobal | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.Capacitor;
}

export const nativeBridge = {
  isNative(): boolean {
    const cap = getCapacitor();
    return Boolean(cap?.isNativePlatform?.() || (cap && cap.getPlatform?.() !== 'web'));
  },

  getPlatform(): string {
    return getCapacitor()?.getPlatform?.() || 'web';
  },

  async haptic(style: 'light' | 'medium' | 'heavy' = 'light'): Promise<void> {
    const plugins = getCapacitor()?.Plugins;
    if (plugins?.Haptics?.impact) {
      try {
        await plugins.Haptics.impact({ style: style.toUpperCase() as 'LIGHT' | 'MEDIUM' | 'HEAVY' });
        return;
      } catch {
        // Fallback to web vibrate
      }
    }
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        const ms = style === 'heavy' ? 45 : style === 'medium' ? 22 : 10;
        navigator.vibrate(ms);
      } catch {
        // Ignore vibrate block
      }
    }
  },

  async copyText(text: string): Promise<boolean> {
    const plugins = getCapacitor()?.Plugins;
    if (plugins?.Clipboard?.write) {
      try {
        await plugins.Clipboard.write({ string: text });
        return true;
      } catch {
        // Fallback
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback to textarea copy
      }
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  },

  async shareText(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
    const plugins = getCapacitor()?.Plugins;
    if (plugins?.Share?.share) {
      try {
        await plugins.Share.share({ title, text });
        return 'shared';
      } catch {
        // Fallback
      }
    }
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text });
        return 'shared';
      } catch {
        // User canceled or blocked in iframe -> copy instead
      }
    }
    const copied = await this.copyText(text);
    return copied ? 'copied' : 'failed';
  },

  /**
   * Attempts hardware flashlight via Capacitor Torch plugin or Web MediaStream torch constraint.
   * Returns 'hardware' if camera LED torch activated, or 'screen-strobe' when falling back to screen strobe.
   */
  async setTorch(enabled: boolean): Promise<'hardware' | 'screen-strobe'> {
    const plugins = getCapacitor()?.Plugins;
    if (plugins?.Torch) {
      try {
        if (enabled && plugins.Torch.enable) {
          await plugins.Torch.enable();
          return 'hardware';
        }
        if (!enabled && plugins.Torch.disable) {
          await plugins.Torch.disable();
          return 'hardware';
        }
      } catch {
        // Fallback to Web MediaStream / Screen Strobe
      }
    }

    if (!enabled) {
      if (activeTorchStream) {
        activeTorchStream.getTracks().forEach((t) => t.stop());
        activeTorchStream = null;
      }
      return 'screen-strobe';
    }

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        const track = stream.getVideoTracks()[0];
        const caps = track.getCapabilities?.() as MediaTrackCapabilities & { torch?: boolean };
        if (caps && caps.torch) {
          await track.applyConstraints({
            advanced: [{ torch: true } as MediaTrackConstraintSet],
          });
          activeTorchStream = stream;
          return 'hardware';
        }
        stream.getTracks().forEach((t) => t.stop());
      } catch {
        // Camera unavailable or no hardware torch -> use full-screen strobe
      }
    }
    return 'screen-strobe';
  },

  async requestPersistentStorage(): Promise<{
    persisted: boolean;
    quotaMB: number | null;
    usageMB: number | null;
  }> {
    let persisted = false;
    let quotaMB: number | null = null;
    let usageMB: number | null = null;

    if (typeof navigator !== 'undefined' && navigator.storage) {
      try {
        if (navigator.storage.persist) {
          persisted = await navigator.storage.persist();
        } else if (navigator.storage.persisted) {
          persisted = await navigator.storage.persisted();
        }
        if (navigator.storage.estimate) {
          const est = await navigator.storage.estimate();
          if (typeof est.quota === 'number') {
            quotaMB = Math.round(est.quota / (1024 * 1024));
          }
          if (typeof est.usage === 'number') {
            usageMB = Number((est.usage / (1024 * 1024)).toFixed(2));
          }
        }
      } catch {
        // Storage API restricted
      }
    }
    return { persisted, quotaMB, usageMB };
  },
};
