import { useEffect, useState } from 'react';
import type { EmergencyPlaybook, IceMedicalCard } from '../types';
import { EMERGENCY_PLAYBOOKS, matchEmergencyIntent } from '../data/emergencyPlaybooks';
import { encodePlusCode, formatCoordinates } from '../utils/openLocationCode';
import { offlineAudio } from '../services/audioAlerts';
import { nativeBridge } from '../services/nativeBridge';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import {
  Volume2,
  VolumeX,
  Flashlight,
  HeartPulse,
  MapPin,
  PhoneCall,
  Search,
  CheckSquare,
  Square,
  Mic,
  MicOff,
  Copy,
  Check,
  Maximize2,
  Edit3,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  Activity,
} from 'lucide-react';

interface EmergencyTabProps {
  iceCard: IceMedicalCard;
  onSaveIceCard: (card: IceMedicalCard) => void;
  initialPlaybookId?: string | null;
}

interface GpsReading {
  lat: number;
  lng: number;
  accuracy: number;
  plusCode: string;
  timestamp: number;
  source: 'gps' | 'manual';
}

export function EmergencyTab({
  iceCard,
  onSaveIceCard,
  initialPlaybookId,
}: EmergencyTabProps) {
  const [sirenActive, setSirenActive] = useState(false);
  const [strobeActive, setStrobeActive] = useState(false);
  const [torchMode, setTorchMode] = useState<'hardware' | 'screen-strobe'>('screen-strobe');
  const [strobeFlashWhite, setStrobeFlashWhite] = useState(true);

  const [selectedPlaybookId, setSelectedPlaybookId] = useState<string>(
    initialPlaybookId && EMERGENCY_PLAYBOOKS.some((p) => p.id === initialPlaybookId)
      ? initialPlaybookId
      : EMERGENCY_PLAYBOOKS[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [cprMetronomeOn, setCprMetronomeOn] = useState(false);

  const [iceFullScreen, setIceFullScreen] = useState(false);
  const [iceEditing, setIceEditing] = useState(false);
  const [draftIce, setDraftIce] = useState<IceMedicalCard>(iceCard);

  const [gps, setGps] = useState<GpsReading | null>(() => {
    try {
      const raw = sessionStorage.getItem('cactus_last_gps_v1');
      return raw ? (JSON.parse(raw) as GpsReading) : null;
    } catch {
      return null;
    }
  });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [copiedLoc, setCopiedLoc] = useState(false);

  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const [showVoiceDrawer, setShowVoiceDrawer] = useState(false);

  useEffect(() => {
    if (initialPlaybookId && EMERGENCY_PLAYBOOKS.some((p) => p.id === initialPlaybookId)) {
      setSelectedPlaybookId(initialPlaybookId);
    }
  }, [initialPlaybookId]);

  useEffect(() => {
    setDraftIce(iceCard);
  }, [iceCard]);

  // Cleanup audio / speech / torch on unmount
  useEffect(() => {
    return () => {
      offlineAudio.stopSiren();
      offlineAudio.stopCprMetronome();
      void nativeBridge.setTorch(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Screen strobe timer (lightweight state flip, zero heavy blur)
  useEffect(() => {
    if (!strobeActive || torchMode !== 'screen-strobe') return;
    const id = window.setInterval(() => {
      setStrobeFlashWhite((prev) => !prev);
    }, 220);
    return () => window.clearInterval(id);
  }, [strobeActive, torchMode]);

  const activePlaybook: EmergencyPlaybook =
    EMERGENCY_PLAYBOOKS.find((p) => p.id === selectedPlaybookId) ?? EMERGENCY_PLAYBOOKS[0];

  const toggleSiren = () => {
    void nativeBridge.haptic('heavy');
    if (sirenActive) {
      offlineAudio.stopSiren();
      setSirenActive(false);
    } else {
      offlineAudio.startSiren();
      setSirenActive(true);
    }
  };

  const toggleStrobeTorch = async () => {
    void nativeBridge.haptic('heavy');
    if (strobeActive) {
      await nativeBridge.setTorch(false);
      setStrobeActive(false);
      return;
    }
    const mode = await nativeBridge.setTorch(true);
    setTorchMode(mode);
    setStrobeActive(true);
  };

  const fetchOfflineGps = () => {
    void nativeBridge.haptic('light');
    setGpsError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError('Device GPS API is unavailable in this browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const reading: GpsReading = {
          lat,
          lng,
          accuracy: Math.round(pos.coords.accuracy),
          plusCode: encodePlusCode(lat, lng, 11),
          timestamp: Date.now(),
          source: 'gps',
        };
        setGps(reading);
        try {
          sessionStorage.setItem('cactus_last_gps_v1', JSON.stringify(reading));
        } catch {
          // Ignore storage error
        }
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(
          err.code === 1
            ? 'Location permission denied. Allow GPS access or test with sample coordinates.'
            : 'Unable to lock satellite fix indoors. Try outdoors or load test coordinates.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  };

  const loadSampleFix = () => {
    const lat = 37.422;
    const lng = -122.0841;
    setGpsError(null);
    const reading: GpsReading = {
      lat,
      lng,
      accuracy: 8,
      plusCode: encodePlusCode(lat, lng, 11),
      timestamp: Date.now(),
      source: 'manual',
    };
    setGps(reading);
    try {
      sessionStorage.setItem('cactus_last_gps_v1', JSON.stringify(reading));
    } catch {
      // Ignore storage error
    }
  };

  const copyLocation = async () => {
    if (!gps) return;
    const text = `SOS Location · Plus Code: ${gps.plusCode} · GPS: ${gps.lat.toFixed(
      5
    )}, ${gps.lng.toFixed(5)} (±${gps.accuracy}m)`;
    const ok = await nativeBridge.copyText(text);
    if (ok) {
      setCopiedLoc(true);
      window.setTimeout(() => setCopiedLoc(false), 1600);
    }
  };

  const toggleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const script = [
      `${activePlaybook.title}. ${activePlaybook.callEmergencyNote}`,
      ...activePlaybook.steps.map(
        (s, idx) => `Step ${idx + 1}. ${s.instruction}. ${s.detail}`
      ),
    ].join(' ');
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleCprMetronome = () => {
    if (cprMetronomeOn) {
      offlineAudio.stopCprMetronome();
      setCprMetronomeOn(false);
    } else {
      offlineAudio.startCprMetronome(110);
      setCprMetronomeOn(true);
    }
  };

  const routeEmergencyVoiceCommand = (transcript: string) => {
    const intent = matchEmergencyIntent(transcript);
    if (intent.type === 'playbook') {
      const pb = EMERGENCY_PLAYBOOKS.find((p) => p.id === intent.playbookId);
      setSelectedPlaybookId(intent.playbookId);
      setVoiceFeedback(
        `Matched "${intent.matchedKeyword}" → Opened verified ${pb?.title ?? intent.playbookId} playbook (0ms deterministic)`
      );
      setShowVoiceDrawer(false);
    } else if (intent.type === 'siren') {
      if (!sirenActive) {
        offlineAudio.startSiren();
        setSirenActive(true);
      }
      setVoiceFeedback('Matched SOS Siren → Distress alarm activated');
      setShowVoiceDrawer(false);
    } else if (intent.type === 'ice_card') {
      setIceFullScreen(true);
      setVoiceFeedback('Matched ICE Card → High-contrast medical card opened');
      setShowVoiceDrawer(false);
    } else if (intent.type === 'gps') {
      fetchOfflineGps();
      setVoiceFeedback('Matched GPS Locator → Reading satellite coordinates');
      setShowVoiceDrawer(false);
    } else {
      setVoiceFeedback(
        `Heard "${transcript}". Say CPR, Bleeding, Choking, Burns, Heatstroke, Earthquake, Fire, Siren, or ICE Card.`
      );
    }
  };

  const { isListening, isTranscribing, liveCaption, startListening, stopListening } =
    useVoiceCapture('emergency', (transcript) => {
      routeEmergencyVoiceCommand(transcript);
    });

  const filteredPlaybooks = EMERGENCY_PLAYBOOKS.filter((pb) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      pb.title.toLowerCase().includes(q) ||
      pb.category.toLowerCase().includes(q) ||
      pb.keywords.some((k) => k.includes(q))
    );
  });

  const handleSaveIceForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveIceCard({ ...draftIce, updatedAt: Date.now() });
    setIceEditing(false);
    void nativeBridge.haptic('medium');
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-4 pb-28">
      {/* Zero-AI Deterministic Safety Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-900/60 bg-[#1B0E10] px-3.5 py-2.5 text-xs text-red-200">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-red-100">Zero-AI Emergency Mode</strong> — All checklists are hardcoded, verified offline protocols. Never AI-generated.
          </span>
        </div>
        <a
          href="tel:112"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-red-500 whitespace-nowrap shrink-0"
        >
          <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Call 112</span>
        </a>
      </div>

      {/* Instant 0ms Top Grid: SOS Siren, Strobe/Torch (2-up on mobile), ICE Card, Offline GPS + Plus Code */}
      <section aria-label="Instant emergency tools" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* 1. SOS Siren */}
        <button
          type="button"
          aria-pressed={sirenActive}
          onClick={toggleSiren}
          className={`flex min-h-[104px] flex-col justify-between rounded-2xl border p-3.5 sm:p-4 text-left transition-colors ${
            sirenActive
              ? 'border-red-400 bg-red-600 text-white'
              : 'border-red-950/80 bg-[#150E10] text-zinc-100 hover:border-red-800'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="font-display text-sm font-bold">SOS Siren</span>
            {sirenActive ? (
              <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5 text-red-400 shrink-0" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className={`text-xs leading-snug ${sirenActive ? 'text-red-100 font-semibold' : 'text-zinc-400'}`}>
              {sirenActive ? 'ACTIVE — Tap to silence' : 'Oscillating Web Audio distress tone'}
            </p>
            <p className={`mt-1.5 font-mono text-[11px] ${sirenActive ? 'text-white font-semibold' : 'text-red-400/90'}`}>
              {sirenActive ? 'Broadcasting' : 'Standby · 1-tap'}
            </p>
          </div>
        </button>

        {/* 2. Screen Strobe / Torch */}
        <button
          type="button"
          aria-pressed={strobeActive}
          onClick={() => void toggleStrobeTorch()}
          className={`flex min-h-[104px] flex-col justify-between rounded-2xl border p-3.5 sm:p-4 text-left transition-colors ${
            strobeActive
              ? 'border-zinc-100 bg-zinc-100 text-zinc-950'
              : 'border-[#27272E] bg-[#121216] text-zinc-100 hover:border-red-800/70'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="font-display text-sm font-bold">Strobe / Torch</span>
            <Flashlight
              className={`h-5 w-5 shrink-0 ${strobeActive ? 'text-zinc-950' : 'text-red-400'}`}
              aria-hidden="true"
            />
          </div>
          <div>
            <p className={`text-xs leading-snug ${strobeActive ? 'text-zinc-800 font-semibold' : 'text-zinc-400'}`}>
              {strobeActive
                ? torchMode === 'hardware'
                  ? 'Hardware LED active'
                  : 'Screen strobe active'
                : 'Camera torch or screen strobe'}
            </p>
            <p className={`mt-1.5 font-mono text-[11px] ${strobeActive ? 'text-zinc-900 font-semibold' : 'text-zinc-400'}`}>
              {strobeActive ? 'Tap to stop' : 'Standby · 1-tap'}
            </p>
          </div>
        </button>

        {/* 3. ICE Medical Card */}
        <div className="col-span-2 lg:col-span-1 flex min-h-[108px] flex-col justify-between rounded-2xl border border-[#27272E] bg-[#121216] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-red-400">
                <HeartPulse className="h-4 w-4" aria-hidden="true" />
                <span className="font-display text-sm font-bold text-zinc-100">ICE Medical Card</span>
              </div>
              <p className="mt-1 text-xs text-zinc-300">
                {iceCard.fullName} · Blood <strong className="font-mono text-red-300">{iceCard.bloodGroup}</strong>
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400 truncate">
                Allergies: {iceCard.allergies || 'None listed'}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIceFullScreen(true)}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600/90 px-2.5 text-xs font-semibold text-white hover:bg-red-500 whitespace-nowrap"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Screen</span>
            </button>
            <button
              type="button"
              onClick={() => setIceEditing(true)}
              aria-label="Edit ICE Medical Card"
              className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[#2C2C35] bg-[#18181E] px-3 text-xs font-medium text-zinc-200 hover:border-zinc-500"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* 4. Offline GPS & Plus Code Locator */}
        <div className="col-span-2 lg:col-span-1 flex min-h-[108px] flex-col justify-between rounded-2xl border border-[#27272E] bg-[#121216] p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-zinc-100">
              <MapPin className="h-4 w-4 text-red-400" aria-hidden="true" />
              <span>Offline GPS</span>
            </span>
            {gps && (
              <button
                type="button"
                onClick={() => void copyLocation()}
                aria-label="Copy GPS and Plus Code"
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 text-[11px] font-medium text-zinc-300 hover:bg-[#1D1D24]"
              >
                {copiedLoc ? <Check className="h-3.5 w-3.5 text-teal-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedLoc ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </div>

          {gps ? (
            <div className="mt-1.5">
              <p className="font-mono text-base font-bold text-red-300 tabular-nums">
                {gps.plusCode}
              </p>
              <p className="font-mono text-[11px] text-zinc-400 tabular-nums">
                {formatCoordinates(gps.lat, gps.lng)} · ±{gps.accuracy}m
              </p>
            </div>
          ) : (
            <p className="mt-1 text-xs text-zinc-400">
              {gpsError ?? 'Reads satellite GPS & computes Plus Code 100% offline.'}
            </p>
          )}

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              disabled={gpsLoading}
              onClick={fetchOfflineGps}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-lg border border-red-900/70 bg-[#1B1012] px-2.5 text-xs font-semibold text-red-200 hover:bg-red-950/60 whitespace-nowrap"
            >
              {gpsLoading ? 'Locking GPS…' : gps ? 'Refresh Fix' : 'Locate GPS'}
            </button>
            {!gps && (
              <button
                type="button"
                onClick={loadSampleFix}
                className="min-h-[38px] rounded-lg border border-[#2A2A32] bg-[#18181E] px-2.5 text-[11px] font-medium text-zinc-300 hover:text-zinc-100 whitespace-nowrap"
              >
                Test Fix
              </button>
            )}
          </div>
        </div>
      </section>

      {voiceFeedback && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-800/60 bg-[#1A0E10] px-3.5 py-2.5 text-xs text-red-200">
          <span>{voiceFeedback}</span>
          <button
            type="button"
            onClick={() => setVoiceFeedback(null)}
            aria-label="Dismiss voice status"
            className="text-red-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Split: Verified Playbook Selector + Active Step-by-Step Checklist */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr] lg:items-start">
        {/* Left: Searchable Hardcoded Playbook List */}
        <section aria-label="Verified offline emergency playbooks" className="rounded-2xl border border-[#232329] bg-[#111115] p-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
            <label htmlFor="playbook-search" className="sr-only">
              Search emergency playbooks
            </label>
            <input
              id="playbook-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CPR, bleeding, choking, fire…"
              className="min-h-[44px] w-full rounded-xl border border-[#27272E] bg-[#09090B] pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
            {filteredPlaybooks.map((pb) => {
              const active = pb.id === activePlaybook.id;
              return (
                <button
                  key={pb.id}
                  type="button"
                  onClick={() => {
                    void nativeBridge.haptic('light');
                    setSelectedPlaybookId(pb.id);
                    if (isSpeaking && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      setIsSpeaking(false);
                    }
                  }}
                  className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-red-600/80 bg-[#221114] text-white'
                      : 'border-[#222228] bg-[#0C0C0F] text-zinc-200 hover:border-red-900/60'
                  }`}
                >
                  <span className="font-display text-sm font-semibold">{pb.title}</span>
                  <span className="mt-0.5 text-[11px] text-zinc-400">
                    {pb.category} · {pb.steps.length} verified steps
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Active Playbook Step-by-Step Checklist */}
        <section
          aria-label={`${activePlaybook.title} protocol`}
          className="rounded-2xl border border-[#27272E] bg-[#111115] p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-red-400">
                {activePlaybook.category} · Verified Offline Protocol
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-zinc-100">
                {activePlaybook.title}
              </h2>
              <p className="mt-1 text-sm text-zinc-300">{activePlaybook.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleReadAloud}
                aria-pressed={isSpeaking}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isSpeaking
                    ? 'border-red-400 bg-red-600 text-white'
                    : 'border-[#2E2E38] bg-[#18181E] text-zinc-100 hover:border-red-700'
                }`}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{isSpeaking ? 'Stop Reading' : 'Read Aloud'}</span>
              </button>

              {activePlaybook.hasCprMetronome && (
                <button
                  type="button"
                  onClick={toggleCprMetronome}
                  aria-pressed={cprMetronomeOn}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    cprMetronomeOn
                      ? 'border-red-400 bg-red-950 text-red-200'
                      : 'border-[#2E2E38] bg-[#18181E] text-zinc-200 hover:border-red-700'
                  }`}
                >
                  <Activity className="h-4 w-4 text-red-400" aria-hidden="true" />
                  <span>{cprMetronomeOn ? 'Stop 110 BPM' : '110 BPM Beat'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-red-900/50 bg-[#1B0E10] px-3.5 py-2.5 text-xs font-medium text-red-200">
            {activePlaybook.callEmergencyNote}
          </div>

          <ol className="mt-4 space-y-2.5">
            {activePlaybook.steps.map((step, idx) => {
              const checked = Boolean(checkedSteps[step.id]);
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                    }
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      checked
                        ? 'border-[#24242B] bg-[#0B0B0E] opacity-70'
                        : step.critical
                        ? 'border-red-900/60 bg-[#161114] hover:border-red-700/70'
                        : 'border-[#24242C] bg-[#0E0E12] hover:border-[#34343F]'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {checked ? (
                        <CheckSquare className="h-5 w-5 text-red-400" aria-hidden="true" />
                      ) : (
                        <Square className="h-5 w-5 text-zinc-500" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`font-display text-sm font-semibold ${
                          checked ? 'line-through text-zinc-500' : 'text-zinc-100'
                        }`}
                      >
                        {idx + 1}. {step.instruction}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                        {step.detail}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-5 rounded-xl border border-[#27272E] bg-[#0C0C0F] p-4">
            <h3 className="font-display text-xs font-semibold text-red-400">
              Critical Precautions — Do Not
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-300 list-disc list-inside">
              {activePlaybook.doNot.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Floating Hands-Free Emergency Voice Router Mic Button */}
      <div className="fixed bottom-[76px] right-4 z-30 flex flex-col items-end gap-2">
        {showVoiceDrawer && (
          <div className="w-72 rounded-2xl border border-red-900/70 bg-[#130D0F] p-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold text-red-300">
                Whistle → Deterministic Router
              </span>
              <button
                type="button"
                onClick={() => setShowVoiceDrawer(false)}
                aria-label="Close voice router panel"
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11px] text-zinc-400">
              {isListening
                ? liveCaption
                : isTranscribing
                ? 'Routing locally…'
                : 'Tap Speak or trigger a deterministic voice phrase:'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {['Choking', 'Severe bleeding', 'CPR', 'Burns', 'SOS Siren', 'ICE Card'].map(
                (phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => startListening(phrase)}
                    className="min-h-[34px] rounded-lg border border-red-900/60 bg-[#1D1114] px-2.5 text-[11px] font-medium text-red-200 hover:bg-red-950"
                  >
                    “{phrase}”
                  </button>
                )
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            if (isListening) {
              stopListening();
            } else {
              setShowVoiceDrawer((v) => !v);
              startListening();
            }
          }}
          aria-label="Hands-free emergency voice router"
          className={`flex min-h-[56px] items-center gap-2 rounded-full border px-5 text-sm font-bold shadow-xl transition-colors ${
            isListening
              ? 'border-white bg-red-500 text-white'
              : 'border-red-500/70 bg-red-600 text-white hover:bg-red-500'
          }`}
        >
          {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          <span>{isListening ? 'Listening…' : 'Voice SOS'}</span>
        </button>
      </div>

      {/* Full-Screen High-Contrast Screen Strobe Overlay */}
      {strobeActive && torchMode === 'screen-strobe' && (
        <button
          type="button"
          onClick={() => void toggleStrobeTorch()}
          aria-label="Stop emergency screen strobe"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center transition-none ${
            strobeFlashWhite ? 'bg-white text-black' : 'bg-red-600 text-white'
          }`}
        >
          <span className="font-display text-3xl font-bold tracking-tight">
            SOS VISUAL STROBE
          </span>
          <span className="mt-3 rounded-xl border-2 border-current px-5 py-2.5 text-sm font-bold">
            TAP ANYWHERE TO STOP
          </span>
        </button>
      )}

      {/* High-Contrast Full-Screen ICE Medical Card Display Mode */}
      {iceFullScreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ice-fullscreen-title"
          className="fixed inset-0 z-50 overflow-y-auto bg-white p-5 text-zinc-950"
        >
          <div className="mx-auto max-w-xl">
            <div className="flex items-center justify-between border-b-2 border-red-600 pb-3">
              <div>
                <p className="text-xs font-bold tracking-wide text-red-700">
                  IN CASE OF EMERGENCY · MEDICAL ID
                </p>
                <h2 id="ice-fullscreen-title" className="font-display text-3xl font-extrabold text-zinc-950">
                  {iceCard.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIceFullScreen(false)}
                aria-label="Close full-screen ICE card"
                className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl bg-zinc-900 text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border-2 border-red-600 bg-red-50 p-4">
                <p className="text-xs font-bold text-red-800">BLOOD GROUP</p>
                <p className="mt-1 font-mono text-4xl font-black text-red-700">
                  {iceCard.bloodGroup || 'Unknown'}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-zinc-900 bg-zinc-100 p-4">
                <p className="text-xs font-bold text-zinc-700">DATE OF BIRTH</p>
                <p className="mt-1 font-mono text-xl font-bold text-zinc-950 tabular-nums">
                  {iceCard.dateOfBirth || 'Not set'}
                </p>
                <p className="mt-1 text-xs font-semibold text-zinc-700">
                  Organ Donor: {iceCard.organDonor ? 'YES' : 'NO'}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border-2 border-zinc-900 p-4">
                <p className="text-xs font-bold text-red-700">ALLERGIES</p>
                <p className="mt-1 text-lg font-bold text-zinc-950">
                  {iceCard.allergies || 'None reported'}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-zinc-300 p-4">
                <p className="text-xs font-bold text-zinc-600">MEDICATIONS</p>
                <p className="mt-1 text-base font-semibold text-zinc-950">
                  {iceCard.medications || 'None reported'}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-zinc-300 p-4">
                <p className="text-xs font-bold text-zinc-600">MEDICAL CONDITIONS</p>
                <p className="mt-1 text-base font-semibold text-zinc-950">
                  {iceCard.conditions || 'None reported'}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold text-zinc-700 mb-2">EMERGENCY CONTACTS</p>
              <div className="space-y-2">
                {iceCard.contacts.map((c) => (
                  <a
                    key={c.id}
                    href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}
                    className="flex min-h-[56px] items-center justify-between rounded-2xl border-2 border-zinc-900 bg-zinc-50 px-4 py-3"
                  >
                    <div>
                      <p className="font-display text-base font-bold text-zinc-950">{c.name}</p>
                      <p className="text-xs font-medium text-zinc-600">{c.relation}</p>
                    </div>
                    <span className="font-mono text-base font-bold text-red-700 tabular-nums">
                      {c.phone}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Editable ICE Medical Card Modal */}
      {iceEditing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ice-edit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <form
            onSubmit={handleSaveIceForm}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2C2C35] bg-[#121216] p-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="ice-edit-title" className="font-display text-base font-bold text-zinc-100">
                Edit Offline ICE Medical Card
              </h2>
              <button
                type="button"
                onClick={() => setIceEditing(false)}
                aria-label="Cancel editing ICE card"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-400 hover:bg-[#1E1E24] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs text-zinc-300">
                Full Name
                <input
                  type="text"
                  required
                  value={draftIce.fullName}
                  onChange={(e) => setDraftIce({ ...draftIce, fullName: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#2A2A33] bg-[#09090B] px-3 text-sm text-zinc-100"
                />
              </label>

              <label className="block text-xs text-zinc-300">
                Blood Group
                <select
                  value={draftIce.bloodGroup}
                  onChange={(e) => setDraftIce({ ...draftIce, bloodGroup: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#2A2A33] bg-[#09090B] px-3 text-sm text-zinc-100"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Unknown'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs text-zinc-300">
                Date of Birth
                <input
                  type="date"
                  value={draftIce.dateOfBirth}
                  onChange={(e) => setDraftIce({ ...draftIce, dateOfBirth: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#2A2A33] bg-[#09090B] px-3 text-sm text-zinc-100"
                />
              </label>

              <label className="flex items-center gap-2.5 pt-5 text-xs text-zinc-200">
                <input
                  type="checkbox"
                  checked={draftIce.organDonor}
                  onChange={(e) => setDraftIce({ ...draftIce, organDonor: e.target.checked })}
                  className="h-4 w-4 accent-red-500"
                />
                <span>Registered Organ Donor</span>
              </label>
            </div>

            <div className="mt-3 space-y-3">
              <label className="block text-xs text-zinc-300">
                Allergies
                <input
                  type="text"
                  value={draftIce.allergies}
                  onChange={(e) => setDraftIce({ ...draftIce, allergies: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#2A2A33] bg-[#09090B] px-3 text-sm text-zinc-100"
                />
              </label>
              <label className="block text-xs text-zinc-300">
                Medications
                <input
                  type="text"
                  value={draftIce.medications}
                  onChange={(e) => setDraftIce({ ...draftIce, medications: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#2A2A33] bg-[#09090B] px-3 text-sm text-zinc-100"
                />
              </label>
              <label className="block text-xs text-zinc-300">
                Medical Conditions
                <input
                  type="text"
                  value={draftIce.conditions}
                  onChange={(e) => setDraftIce({ ...draftIce, conditions: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#2A2A33] bg-[#09090B] px-3 text-sm text-zinc-100"
                />
              </label>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-zinc-200">Emergency Contacts</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraftIce({
                      ...draftIce,
                      contacts: [
                        ...draftIce.contacts,
                        { id: `ice-${Date.now()}`, name: '', relation: '', phone: '' },
                      ],
                    })
                  }
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#2C2C35] bg-[#18181E] px-2.5 text-xs text-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
              <div className="space-y-2">
                {draftIce.contacts.map((contact, idx) => (
                  <div key={contact.id} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <input
                      type="text"
                      placeholder="Name (Relation)"
                      value={contact.name}
                      onChange={(e) => {
                        const next = [...draftIce.contacts];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setDraftIce({ ...draftIce, contacts: next });
                      }}
                      className="min-h-[40px] rounded-lg border border-[#2A2A33] bg-[#09090B] px-2.5 text-xs text-zinc-100"
                    />
                    <input
                      type="tel"
                      placeholder="Phone number"
                      value={contact.phone}
                      onChange={(e) => {
                        const next = [...draftIce.contacts];
                        next[idx] = { ...next[idx], phone: e.target.value };
                        setDraftIce({ ...draftIce, contacts: next });
                      }}
                      className="min-h-[40px] rounded-lg border border-[#2A2A33] bg-[#09090B] px-2.5 font-mono text-xs text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraftIce({
                          ...draftIce,
                          contacts: draftIce.contacts.filter((c) => c.id !== contact.id),
                        })
                      }
                      aria-label={`Remove contact ${contact.name || idx + 1}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-400 hover:bg-[#1E1E24] hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIceEditing(false)}
                className="min-h-[44px] rounded-xl border border-[#2C2C35] px-4 text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-red-600 px-5 text-xs font-semibold text-white hover:bg-red-500"
              >
                Save Offline
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
