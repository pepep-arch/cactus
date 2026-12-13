import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { EmergencyPlaybook, IceMedicalCard, MedicalReportFile } from '../types';
import { EMERGENCY_PLAYBOOKS, matchEmergencyIntent } from '../data/emergencyPlaybooks';
import { SURVIVAL_CHAPTERS, matchSurvivalIntent } from '../data/survivalManual';
import { encodePlusCode, formatCoordinates } from '../utils/openLocationCode';
import { offlineAudio } from '../services/audioAlerts';
import { nativeBridge } from '../services/nativeBridge';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import { MedicalReportsVault } from '../components/MedicalReportsVault';
import { SurvivalManualPanel } from '../components/SurvivalManualPanel';
import {
  MORPH_SPRING,
  SlidingSegmentedTabs,
  TextShimmer,
} from '../components/MotionPrimitives';
import {
  Volume2,
  Flashlight,
  Zap,
  BriefcaseMedical,
  MapPin,
  PhoneCall,
  Search,
  CheckSquare,
  Square,
  Mic,
  MicOff,
  Copy,
  Check,
  Edit3,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  Activity,
  BookOpen,
  Compass,
  FolderLock,
  Radio,
  ArrowRight,
} from 'lucide-react';

interface EmergencyTabProps {
  iceCard: IceMedicalCard;
  onSaveIceCard: (card: IceMedicalCard) => void;
  medicalReports: MedicalReportFile[];
  onAddMedicalReport: (report: MedicalReportFile) => Promise<void>;
  onDeleteMedicalReport: (id: string) => Promise<void>;
  survivalBookmarks: string[];
  onToggleSurvivalBookmark: (chapterId: string) => void;
  survivalChecklists: Record<string, boolean>;
  onToggleSurvivalChecklistItem: (itemId: string) => void;
  initialPlaybookId?: string | null;
  initialSurvivalChapterId?: string | null;
}

interface GpsReading {
  lat: number;
  lng: number;
  accuracy: number;
  plusCode: string;
  timestamp: number;
  source: 'gps' | 'manual';
}

const PUBLIC_EMERGENCY_LINES = [
  { id: 'dial-police', label: 'Police', number: '100' },
  { id: 'dial-ambulance', label: 'Ambulance', number: '108' },
  { id: 'dial-fire', label: 'Fire', number: '101' },
];

const DIAL_TICKS = Array.from({ length: 36 }, (_, i) => i);

export function EmergencyTab({
  iceCard,
  onSaveIceCard,
  medicalReports,
  onAddMedicalReport,
  onDeleteMedicalReport,
  survivalBookmarks,
  onToggleSurvivalBookmark,
  survivalChecklists,
  onToggleSurvivalChecklistItem,
  initialPlaybookId,
  initialSurvivalChapterId,
}: EmergencyTabProps) {
  const [sirenActive, setSirenActive] = useState(false);
  const [torchActive, setTorchActive] = useState(false);
  const [torchMode, setTorchMode] = useState<'hardware' | 'screen-strobe'>('screen-strobe');
  const [strobeActive, setStrobeActive] = useState(false);
  const [strobeFlashWhite, setStrobeFlashWhite] = useState(true);
  const [morseActive, setMorseActive] = useState(false);
  const [morseLit, setMorseLit] = useState(false);
  const [morseSymbol, setMorseSymbol] = useState('S (•)');

  const [lowerSection, setLowerSection] = useState<'first-aid' | 'survival' | 'vault'>(() =>
    initialSurvivalChapterId ? 'survival' : 'first-aid'
  );
  const [expandedPlaybookId, setExpandedPlaybookId] = useState<string | null>(
    initialPlaybookId && EMERGENCY_PLAYBOOKS.some((p) => p.id === initialPlaybookId)
      ? initialPlaybookId
      : null
  );
  const [expandedSurvivalChapterId, setExpandedSurvivalChapterId] = useState<string | null>(
    initialSurvivalChapterId &&
      SURVIVAL_CHAPTERS.some((c) => c.id === initialSurvivalChapterId)
      ? initialSurvivalChapterId
      : null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [cprMetronomeOn, setCprMetronomeOn] = useState(false);
  const [cprBeatPhase, setCprBeatPhase] = useState(false);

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

  // Swipe-to-SOS interactive drag state
  const sliderTrackRef = useRef<HTMLDivElement>(null);
  const [dragProgress, setDragProgress] = useState(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);

  useEffect(() => {
    if (initialPlaybookId && EMERGENCY_PLAYBOOKS.some((p) => p.id === initialPlaybookId)) {
      setExpandedPlaybookId(initialPlaybookId);
      setLowerSection('first-aid');
    }
  }, [initialPlaybookId]);

  useEffect(() => {
    if (
      initialSurvivalChapterId &&
      SURVIVAL_CHAPTERS.some((c) => c.id === initialSurvivalChapterId)
    ) {
      setExpandedSurvivalChapterId(initialSurvivalChapterId);
      setLowerSection('survival');
    }
  }, [initialSurvivalChapterId]);

  useEffect(() => {
    setDraftIce(iceCard);
  }, [iceCard]);

  // Cleanup audio / speech / torch / morse on unmount
  useEffect(() => {
    return () => {
      offlineAudio.stopSiren();
      offlineAudio.stopCprMetronome();
      offlineAudio.stopMorseSos();
      void nativeBridge.setTorch(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Visual pulse synced with 110 BPM CPR metronome (~545ms/beat)
  useEffect(() => {
    if (!cprMetronomeOn) {
      setCprBeatPhase(false);
      return;
    }
    setCprBeatPhase(true);
    const id = window.setInterval(() => {
      setCprBeatPhase((prev) => !prev);
    }, Math.round(60000 / 110 / 2));
    return () => window.clearInterval(id);
  }, [cprMetronomeOn]);

  // SOS Screen Strobe timer
  useEffect(() => {
    if (!strobeActive) return;
    const id = window.setInterval(() => {
      setStrobeFlashWhite((prev) => !prev);
    }, 220);
    return () => window.clearInterval(id);
  }, [strobeActive]);

  const expandedPlaybook: EmergencyPlaybook | null = expandedPlaybookId
    ? EMERGENCY_PLAYBOOKS.find((p) => p.id === expandedPlaybookId) ?? null
    : null;

  useEffect(() => {
    if (!expandedPlaybook) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        setIsSpeaking(false);
        setExpandedPlaybookId(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [expandedPlaybook]);

  const toggleSiren = () => {
    void nativeBridge.haptic('heavy');
    if (sirenActive) {
      offlineAudio.stopSiren();
      setSirenActive(false);
    } else {
      if (morseActive) {
        offlineAudio.stopMorseSos();
        setMorseActive(false);
        setMorseLit(false);
      }
      offlineAudio.startSiren();
      setSirenActive(true);
    }
  };

  const toggleTorch = async () => {
    void nativeBridge.haptic('heavy');
    if (torchActive) {
      await nativeBridge.setTorch(false);
      setTorchActive(false);
      return;
    }
    if (strobeActive) setStrobeActive(false);
    if (morseActive) {
      offlineAudio.stopMorseSos();
      setMorseActive(false);
      setMorseLit(false);
    }
    const mode = await nativeBridge.setTorch(true);
    setTorchMode(mode);
    setTorchActive(true);
  };

  const toggleStrobe = async () => {
    void nativeBridge.haptic('heavy');
    if (strobeActive) {
      setStrobeActive(false);
      return;
    }
    if (torchActive) {
      await nativeBridge.setTorch(false);
      setTorchActive(false);
    }
    if (morseActive) {
      offlineAudio.stopMorseSos();
      setMorseActive(false);
      setMorseLit(false);
    }
    setStrobeActive(true);
  };

  const toggleMorseSos = async () => {
    void nativeBridge.haptic('heavy');
    if (morseActive) {
      offlineAudio.stopMorseSos();
      await nativeBridge.setTorch(false);
      setMorseActive(false);
      setMorseLit(false);
      return;
    }
    if (sirenActive) {
      offlineAudio.stopSiren();
      setSirenActive(false);
    }
    if (torchActive) {
      await nativeBridge.setTorch(false);
      setTorchActive(false);
    }
    if (strobeActive) {
      setStrobeActive(false);
    }
    setMorseActive(true);
    offlineAudio.startMorseSos((isLit, symbolLabel) => {
      setMorseLit(isLit);
      setMorseSymbol(symbolLabel);
      void nativeBridge.setTorch(isLit);
    });
  };

  const triggerCombinedSos = () => {
    void nativeBridge.haptic('heavy');
    if (sirenActive || strobeActive) {
      offlineAudio.stopSiren();
      setSirenActive(false);
      setStrobeActive(false);
    } else {
      if (morseActive) {
        offlineAudio.stopMorseSos();
        setMorseActive(false);
        setMorseLit(false);
      }
      offlineAudio.startSiren();
      setSirenActive(true);
      setStrobeActive(true);
    }
  };

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    dragStartXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSliderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !sliderTrackRef.current) return;
    const width = Math.max(120, sliderTrackRef.current.clientWidth - 56);
    const delta = Math.max(0, Math.min(width, e.clientX - dragStartXRef.current));
    setDragProgress(delta / width);
  };

  const handleSliderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (dragProgress >= 0.62) {
      triggerCombinedSos();
    }
    setDragProgress(0);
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

  const toggleReadAloud = (playbook: EmergencyPlaybook) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const script = [
      `Reference only, call emergency services. ${playbook.title}. ${playbook.callEmergencyNote}`,
      ...playbook.steps.map((s, idx) => `Step ${idx + 1}. ${s.instruction}. ${s.detail}`),
    ].join(' ');
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleCprMetronome = () => {
    void nativeBridge.haptic('medium');
    if (cprMetronomeOn) {
      offlineAudio.stopCprMetronome();
      setCprMetronomeOn(false);
    } else {
      offlineAudio.startCprMetronome(110);
      setCprMetronomeOn(true);
    }
  };

  const routeEmergencyVoiceCommand = (transcript: string) => {
    const survivalMatch = matchSurvivalIntent(transcript);
    const emergencyIntent = matchEmergencyIntent(transcript);

    if (
      survivalMatch &&
      (emergencyIntent.type === 'none' ||
        survivalMatch.matchedKeyword.length >=
          (emergencyIntent.type === 'playbook' ? emergencyIntent.matchedKeyword.length : 0))
    ) {
      const ch = SURVIVAL_CHAPTERS.find((c) => c.id === survivalMatch.chapterId);
      setExpandedSurvivalChapterId(survivalMatch.chapterId);
      setLowerSection('survival');
      setVoiceFeedback(
        `Matched "${survivalMatch.matchedKeyword}" → Opened Survival Manual: ${ch?.title ?? survivalMatch.chapterId} (0ms offline)`
      );
      setShowVoiceDrawer(false);
      return;
    }

    if (emergencyIntent.type === 'playbook') {
      const pb = EMERGENCY_PLAYBOOKS.find((p) => p.id === emergencyIntent.playbookId);
      setExpandedPlaybookId(emergencyIntent.playbookId);
      setLowerSection('first-aid');
      setVoiceFeedback(
        `Matched "${emergencyIntent.matchedKeyword}" → Opened First Aid: ${pb?.title ?? emergencyIntent.playbookId} (0ms deterministic)`
      );
      setShowVoiceDrawer(false);
    } else if (emergencyIntent.type === 'siren') {
      if (!sirenActive) {
        offlineAudio.startSiren();
        setSirenActive(true);
      }
      setVoiceFeedback('Matched SOS Siren → Distress alarm activated');
      setShowVoiceDrawer(false);
    } else if (emergencyIntent.type === 'ice_card') {
      setIceFullScreen(true);
      setVoiceFeedback('Matched ICE Card → High-contrast medical card opened');
      setShowVoiceDrawer(false);
    } else if (emergencyIntent.type === 'gps') {
      fetchOfflineGps();
      setVoiceFeedback('Matched GPS Locator → Reading satellite coordinates');
      setShowVoiceDrawer(false);
    } else {
      setVoiceFeedback(
        `Heard "${transcript}". Say Purify water, ORS recipe, Morse code SOS, 72-hour Go-Bag, CPR, Bleeding, Choking, Siren, or ICE Card.`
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

  const sosArmed = sirenActive || strobeActive;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 sm:px-6 pt-4 pb-32">
      {/* Live SOS Morse Active Banner (visible across all Emergency sub-tabs) */}
      {morseActive && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold transition-colors ${
            morseLit
              ? 'border-zinc-100 bg-zinc-100 text-[#09090B]'
              : 'border-rose-500/50 bg-[#2A1215] text-rose-100'
          }`}
        >
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              SOS MORSE ACTIVE (• • • — — — • • •) · {morseSymbol}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void toggleMorseSos()}
            className="min-h-[34px] rounded-full bg-[#09090B] px-3.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-900"
          >
            Stop SOS Morse
          </button>
        </div>
      )}

      {/* Hero SOS Control Console matching reference Screen 03 (CPR Dial + 2x2 Grid + Swipe SOS + GPS) */}
      <section
        aria-label="Instant emergency tools"
        className="grid grid-cols-1 gap-5 lg:grid-cols-[310px_1fr] lg:items-center"
      >
        {/* Left / Top: Circular 110 BPM CPR Metronome Dial */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#27272A] bg-[#141417]/60 px-5 py-6">
          <button
            type="button"
            onClick={toggleCprMetronome}
            aria-pressed={cprMetronomeOn}
            aria-label={
              cprMetronomeOn
                ? 'Stop 110 BPM CPR Metronome'
                : 'Start 110 BPM CPR Metronome'
            }
            className="group relative flex h-[184px] w-[184px] items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70"
          >
            <svg
              viewBox="0 0 200 200"
              className="h-full w-full"
              aria-hidden="true"
            >
              {/* Outer subtle circular frame */}
              <circle
                cx="100"
                cy="100"
                r="92"
                fill="#0D0D10"
                stroke="#27272A"
                strokeWidth="2"
              />
              {/* 36 Radial Tick Marks matching reference */}
              {DIAL_TICKS.map((tick) => {
                const angle = (tick * 10 - 90) * (Math.PI / 180);
                const isMajor = tick % 3 === 0;
                const rOuter = 82;
                const rInner = isMajor ? 70 : 74;
                const x1 = 100 + rInner * Math.cos(angle);
                const y1 = 100 + rInner * Math.sin(angle);
                const x2 = 100 + rOuter * Math.cos(angle);
                const y2 = 100 + rOuter * Math.sin(angle);
                const activeHighlight = cprMetronomeOn && tick <= 12;
                return (
                  <line
                    key={tick}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={
                      activeHighlight
                        ? cprBeatPhase
                          ? '#FB7185'
                          : '#9F1239'
                        : isMajor
                        ? '#52525B'
                        : '#2E2E35'
                    }
                    strokeWidth={isMajor ? 2 : 1.3}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Accent Top-Right Arc */}
              <path
                d="M 100 8 A 92 92 0 0 1 192 100"
                fill="none"
                stroke={
                  cprMetronomeOn
                    ? cprBeatPhase
                      ? '#F43F5E'
                      : '#BE123C'
                    : '#71717A'
                }
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={`font-display text-4xl font-bold tracking-tight tabular-nums transition-transform duration-100 ${
                  cprMetronomeOn && cprBeatPhase
                    ? 'scale-105 text-rose-400'
                    : 'scale-100 text-zinc-50'
                }`}
              >
                110
              </span>
              <span className="mt-0.5 text-xs font-medium tracking-widest text-zinc-400">
                BPM
              </span>
            </div>
          </button>

          <p className="mt-4 text-[11px] font-medium tracking-[0.16em] text-zinc-400 uppercase text-center">
            {cprMetronomeOn
              ? 'CPR METRONOME ACTIVE · TAP TO STOP'
              : 'CPR METRONOME · PUSH TO RHYTHM'}
          </p>
        </div>

        {/* Right / Below: 2x2 Minimal Core SOS Tile Grid + Swipe-to-SOS + GPS & Quick-Dial */}
        <div className="flex flex-col gap-3">
          {/* 2x2 Core Tiles matching reference Screen 03: Call 112 | Torch | Siren | ICE Card */}
          <div className="grid grid-cols-2 gap-3">
            {/* 1. Call 112 */}
            <a
              href="tel:112"
              className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#27272A] bg-[#141417] p-4 text-center transition-colors hover:border-rose-500/40 hover:bg-[#1A1315]"
            >
              <PhoneCall className="h-5 w-5 text-rose-400" strokeWidth={1.85} aria-hidden="true" />
              <span className="font-display text-sm font-semibold text-zinc-100 tabular-nums">
                Call 112
              </span>
            </a>

            {/* 2. Torch / Flashlight */}
            <button
              type="button"
              aria-pressed={torchActive}
              onClick={() => void toggleTorch()}
              className={`flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-colors ${
                torchActive
                  ? 'border-zinc-100 bg-zinc-100 text-[#09090B]'
                  : 'border-[#27272A] bg-[#141417] text-zinc-100 hover:border-rose-500/40 hover:bg-[#1A1315]'
              }`}
            >
              <Flashlight
                className={`h-5 w-5 ${torchActive ? 'text-[#09090B]' : 'text-rose-400'}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span className="font-display text-sm font-semibold">
                {torchActive ? 'Torch On' : 'Torch'}
              </span>
            </button>

            {/* 3. Loud Siren */}
            <button
              type="button"
              aria-pressed={sirenActive}
              onClick={toggleSiren}
              className={`flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-colors ${
                sirenActive
                  ? 'border-rose-500/70 bg-[#3B1519] text-rose-100'
                  : 'border-[#27272A] bg-[#141417] text-zinc-100 hover:border-rose-500/40 hover:bg-[#1A1315]'
              }`}
            >
              <Volume2
                className={`h-5 w-5 ${sirenActive ? 'text-rose-300' : 'text-rose-400'}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span className="font-display text-sm font-semibold">
                {sirenActive ? 'Siren Active' : 'Siren'}
              </span>
            </button>

            {/* 4. ICE Card */}
            <div className="relative flex min-h-[96px] flex-col items-center justify-center rounded-2xl border border-[#27272A] bg-[#141417] transition-colors hover:border-rose-500/40 hover:bg-[#1A1315]">
              <button
                type="button"
                onClick={() => setIceFullScreen(true)}
                className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center"
              >
                <BriefcaseMedical
                  className="h-5 w-5 text-rose-400"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <span className="font-display text-sm font-semibold text-zinc-100">
                  ICE Card
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIceEditing(true)}
                aria-label="Edit ICE Medical Card"
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-[#222227] hover:text-zinc-200"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Interactive "Swipe to trigger SOS →" Pill Slider matching reference Screen 03 */}
          <div
            ref={sliderTrackRef}
            onPointerDown={handleSliderPointerDown}
            onPointerMove={handleSliderPointerMove}
            onPointerUp={handleSliderPointerUp}
            onPointerCancel={handleSliderPointerUp}
            className={`relative flex h-14 w-full select-none items-center rounded-full border p-1.5 transition-colors touch-none ${
              sosArmed
                ? 'border-rose-500/70 bg-[#4A171C]'
                : 'border-rose-900/60 bg-[#2C1417]'
            }`}
          >
            <div
              style={{
                transform: `translateX(${Math.round(dragProgress * 180)}px)`,
              }}
              className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white shadow-sm transition-transform duration-75"
              aria-hidden="true"
            >
              {sosArmed && <Zap className="h-4 w-4" />}
            </div>
            <button
              type="button"
              onClick={triggerCombinedSos}
              className="absolute inset-0 flex items-center justify-center gap-2 rounded-full text-sm font-medium text-rose-200 hover:text-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <span>{sosArmed ? 'SOS Active — Tap to Stop' : 'Swipe to trigger SOS'}</span>
              {!sosArmed && <ArrowRight className="h-4 w-4 text-rose-300" aria-hidden="true" />}
            </button>
          </div>

          {/* Offline GPS + Plus Code + Quick-Dial & SOS Strobe Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Offline GPS + Plus Code */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#27272A] bg-[#141417] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-100">
                  <MapPin className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                  <span>Offline GPS + Plus Code</span>
                </span>
                {gps && (
                  <button
                    type="button"
                    onClick={() => void copyLocation()}
                    aria-label="Copy GPS and Plus Code"
                    className="inline-flex min-h-[28px] items-center gap-1 rounded-md px-2 text-[11px] font-medium text-zinc-300 hover:bg-[#1C1C21]"
                  >
                    {copiedLoc ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copiedLoc ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>

              {gps ? (
                <div className="mt-1.5">
                  <p className="font-mono text-sm font-bold text-rose-300 tabular-nums">
                    {gps.plusCode}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-400 tabular-nums">
                    {formatCoordinates(gps.lat, gps.lng)} · ±{gps.accuracy}m
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  {gpsError ?? 'Satellite GPS + Open Location Code 100% offline.'}
                </p>
              )}

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  disabled={gpsLoading}
                  onClick={fetchOfflineGps}
                  className="inline-flex min-h-[36px] flex-1 items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-zinc-200 hover:border-rose-500/40 whitespace-nowrap"
                >
                  {gpsLoading ? 'Locking GPS…' : gps ? 'Refresh Fix' : 'Locate GPS'}
                </button>
                {!gps && (
                  <button
                    type="button"
                    onClick={loadSampleFix}
                    className="min-h-[36px] rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-[11px] font-medium text-zinc-400 hover:text-zinc-100 whitespace-nowrap"
                  >
                    Test Fix
                  </button>
                )}
              </div>
            </div>

            {/* Quick-Dial + Strobe + ICE Summary */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#27272A] bg-[#141417] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-100">Quick Dial &amp; Beacon</span>
                <button
                  type="button"
                  aria-pressed={strobeActive}
                  onClick={() => void toggleStrobe()}
                  className={`inline-flex min-h-[28px] items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                    strobeActive
                      ? 'border-rose-500/70 bg-[#3B1519] text-rose-200'
                      : 'border-[#27272A] bg-[#09090B] text-zinc-300 hover:border-rose-500/40'
                  }`}
                >
                  <Zap className="h-3 w-3 text-rose-400" aria-hidden="true" />
                  <span>{strobeActive ? 'Strobe On' : 'SOS Strobe'}</span>
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {PUBLIC_EMERGENCY_LINES.map((line) => (
                  <a
                    key={line.id}
                    href={`tel:${line.number}`}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#27272A] bg-[#09090B] px-2.5 text-[11px] font-medium text-zinc-200 hover:border-rose-500/40 whitespace-nowrap tabular-nums"
                  >
                    <span>{line.label}</span>
                    <span className="font-mono text-rose-300">{line.number}</span>
                  </a>
                ))}
                {iceCard.contacts
                  .filter((c) => c.phone.trim())
                  .slice(0, 2)
                  .map((contact) => (
                    <a
                      key={contact.id}
                      href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#27272A] bg-[#09090B] px-2.5 text-[11px] text-zinc-300 hover:border-rose-500/40 whitespace-nowrap"
                    >
                      <span>ICE · {contact.name}</span>
                    </a>
                  ))}
              </div>

              <p className="mt-2 text-[11px] text-zinc-500 truncate">
                {iceCard.fullName} · Blood{' '}
                <span className="font-mono text-rose-300">{iceCard.bloodGroup}</span> · Reference only — call emergency services.
              </p>
            </div>
          </div>
        </div>
      </section>

      {voiceFeedback && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-900/60 bg-[#221215] px-4 py-2.5 text-xs text-rose-200">
          <span>{voiceFeedback}</span>
          <button
            type="button"
            onClick={() => setVoiceFeedback(null)}
            aria-label="Dismiss voice status"
            className="text-rose-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Three Clean Sliding Segmented Sub-Tabs: First Aid | Survival Manual | Medical Vault */}
      <SlidingSegmentedTabs
        layoutId="emergency-subtab-pill"
        ariaLabel="Emergency reference sections"
        tone="emergency"
        value={lowerSection}
        onChange={setLowerSection}
        options={[
          {
            id: 'first-aid',
            label: 'First Aid',
            count: EMERGENCY_PLAYBOOKS.length,
            icon: <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-400" aria-hidden="true" />,
          },
          {
            id: 'survival',
            label: 'Survival Manual',
            shortLabel: 'Survival',
            count: SURVIVAL_CHAPTERS.length,
            icon: <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-400" aria-hidden="true" />,
          },
          {
            id: 'vault',
            label: 'Medical Vault',
            shortLabel: 'Med Vault',
            count: medicalReports.length,
            icon: <FolderLock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-400" aria-hidden="true" />,
          },
        ]}
      />

      {/* Sub-Tab Content */}
      {lowerSection === 'survival' ? (
        <SurvivalManualPanel
          expandedChapterId={expandedSurvivalChapterId}
          onExpandedChapterChange={setExpandedSurvivalChapterId}
          bookmarks={survivalBookmarks}
          onToggleBookmark={onToggleSurvivalBookmark}
          checklistState={survivalChecklists}
          onToggleChecklistItem={onToggleSurvivalChecklistItem}
          morseActive={morseActive}
          morseLit={morseLit}
          morseSymbol={morseSymbol}
          onToggleMorseSos={() => void toggleMorseSos()}
        />
      ) : lowerSection === 'vault' ? (
        <MedicalReportsVault
          reports={medicalReports}
          onAddReport={onAddMedicalReport}
          onDeleteReport={onDeleteMedicalReport}
        />
      ) : (
        /* First Aid: Searchable Morphing Playbook Card Grid + Detail Modal */
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-[#27272A] bg-[#141417] p-3.5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <label htmlFor="playbook-search" className="sr-only">
                  Search emergency playbooks
                </label>
                <input
                  id="playbook-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search CPR, snake bite, fever, allergy…"
                  className="min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500/60 focus:outline-none"
                />
              </div>
              <span className="font-mono text-[11px] text-zinc-500 whitespace-nowrap tabular-nums">
                {filteredPlaybooks.length} verified offline protocols · Tap any card
              </span>
            </div>
          </div>

          <section aria-label="Verified offline emergency playbooks">
            {filteredPlaybooks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#27272A] bg-[#141417] px-4 py-8 text-center">
                <p className="text-xs font-medium text-zinc-300">
                  No matching First Aid protocols found.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-xs font-semibold text-rose-400 hover:text-rose-300"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPlaybooks.map((pb) => {
                  const doneSteps = pb.steps.filter((s) => Boolean(checkedSteps[s.id])).length;
                  return (
                    <motion.button
                      key={pb.id}
                      layoutId={`firstaid-card-${pb.id}`}
                      transition={MORPH_SPRING}
                      type="button"
                      onClick={() => {
                        void nativeBridge.haptic('light');
                        setExpandedPlaybookId(pb.id);
                      }}
                      className="group flex flex-col justify-between rounded-2xl border border-[#27272A] bg-[#141417] p-4 text-left transition-colors hover:border-rose-500/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-rose-400 tabular-nums">
                          <span>
                            {pb.category} · {pb.steps.length} steps
                          </span>
                          {pb.hasCprMetronome && (
                            <span className="font-mono text-[10px] text-rose-300">110 BPM</span>
                          )}
                        </div>
                        <motion.h3
                          layoutId={`firstaid-title-${pb.id}`}
                          transition={MORPH_SPRING}
                          className="mt-1.5 font-display text-base font-semibold leading-snug text-zinc-50"
                        >
                          {pb.title}
                        </motion.h3>
                        <motion.p
                          layoutId={`firstaid-sub-${pb.id}`}
                          transition={MORPH_SPRING}
                          className="mt-1.5 text-xs leading-relaxed text-zinc-400 line-clamp-2"
                        >
                          {pb.summary}
                        </motion.p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#27272A]/80 pt-3">
                        <span className="truncate font-mono text-[11px] text-zinc-500 tabular-nums">
                          {pb.sourceAttribution}
                          {doneSteps > 0 ? ` · ${doneSteps}/${pb.steps.length}` : ''}
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#27272A] bg-[#1C1C21] text-zinc-300 transition-colors group-hover:border-rose-500/40 group-hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Morphed Full First Aid Detail Modal */}
          <AnimatePresence>
            {expandedPlaybook && (
              <motion.div
                key="firstaid-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  if (isSpeaking && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    setIsSpeaking(false);
                  }
                  setExpandedPlaybookId(null);
                }}
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
                aria-hidden="true"
              />
            )}
          </AnimatePresence>

          {expandedPlaybook && (
            <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
              <motion.section
                layoutId={`firstaid-card-${expandedPlaybook.id}`}
                transition={MORPH_SPRING}
                role="dialog"
                aria-modal="true"
                aria-label={`${expandedPlaybook.title} protocol`}
                className="pointer-events-auto relative flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#27272A] bg-[#141417] shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
              >
                  <button
                    type="button"
                    onClick={() => {
                      void nativeBridge.haptic('light');
                      if (isSpeaking && 'speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                        setIsSpeaking(false);
                      }
                      setExpandedPlaybookId(null);
                    }}
                    aria-label="Close playbook detail"
                    className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C21]/95 text-zinc-200 transition-colors hover:bg-[#27272A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <div className="flex flex-col gap-4 overflow-y-auto p-5 sm:p-6">
                    <div className="pr-11">
                      <p className="text-xs font-medium text-rose-400">
                        {expandedPlaybook.category} · {expandedPlaybook.sourceAttribution}
                      </p>
                      <motion.h2
                        layoutId={`firstaid-title-${expandedPlaybook.id}`}
                        transition={MORPH_SPRING}
                        className="mt-1 font-display text-xl font-bold text-zinc-50"
                      >
                        {expandedPlaybook.title}
                      </motion.h2>
                      <motion.p
                        layoutId={`firstaid-sub-${expandedPlaybook.id}`}
                        transition={MORPH_SPRING}
                        className="mt-1.5 text-sm leading-relaxed text-zinc-300"
                      >
                        {expandedPlaybook.summary}
                      </motion.p>
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col gap-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleReadAloud(expandedPlaybook)}
                          aria-pressed={isSpeaking}
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                            isSpeaking
                              ? 'border-rose-500/60 bg-[#3B1519] text-rose-100'
                              : 'border-[#27272A] bg-[#09090B] text-zinc-100 hover:border-zinc-500'
                          }`}
                        >
                          <Volume2 className="h-4 w-4 text-rose-400" aria-hidden="true" />
                          <span>{isSpeaking ? 'Stop Reading' : 'Read Aloud'}</span>
                        </button>

                        {expandedPlaybook.hasCprMetronome && (
                          <button
                            type="button"
                            onClick={toggleCprMetronome}
                            aria-pressed={cprMetronomeOn}
                            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                              cprMetronomeOn
                                ? 'border-rose-500/60 bg-[#3B1519] text-rose-100'
                                : 'border-[#27272A] bg-[#09090B] text-zinc-200 hover:border-zinc-500'
                            }`}
                          >
                            <Activity className="h-4 w-4 text-rose-400" aria-hidden="true" />
                            <span>{cprMetronomeOn ? 'Stop 110 BPM' : '110 BPM Beat'}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-rose-900/50 bg-[#201114] px-3.5 py-2.5 text-xs font-medium text-rose-200">
                        <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
                        <span>{expandedPlaybook.callEmergencyNote}</span>
                      </div>

                      <ol className="space-y-2.5">
                        {expandedPlaybook.steps.map((step, idx) => {
                          const checked = Boolean(checkedSteps[step.id]);
                          return (
                            <li key={step.id}>
                              <button
                                type="button"
                                onClick={() =>
                                  setCheckedSteps((prev) => ({
                                    ...prev,
                                    [step.id]: !prev[step.id],
                                  }))
                                }
                                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                                  checked
                                    ? 'border-[#27272A] bg-[#09090B] opacity-65'
                                    : step.critical
                                    ? 'border-rose-900/50 bg-[#1A1113] hover:border-rose-700/60'
                                    : 'border-[#27272A] bg-[#09090B] hover:border-zinc-600'
                                }`}
                              >
                                <span className="mt-0.5 shrink-0">
                                  {checked ? (
                                    <CheckSquare
                                      className="h-5 w-5 text-rose-400"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Square
                                      className="h-5 w-5 text-zinc-500"
                                      aria-hidden="true"
                                    />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p
                                    className={`font-display text-sm font-semibold ${
                                      checked ? 'line-through text-zinc-500' : 'text-zinc-100'
                                    }`}
                                  >
                                    <span className="tabular-nums">{idx + 1}.</span>{' '}
                                    {step.instruction}
                                  </p>
                                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                                    {step.detail}
                                  </p>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ol>

                      <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-4">
                        <h3 className="font-display text-xs font-semibold text-rose-400">
                          Critical Precautions — Do Not
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-300 list-disc list-inside">
                          {expandedPlaybook.doNot.map((rule) => (
                            <li key={rule}>{rule}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  </div>
                </motion.section>
              </div>
            )}
        </div>
      )}

      {/* Floating Hands-Free Emergency & Survival Voice Router Mic Button */}
      <div className="fixed bottom-[92px] right-4 z-30 flex flex-col items-end gap-2">
        {showVoiceDrawer && (
          <div className="w-76 rounded-2xl border border-[#27272A] bg-[#141417] p-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold text-rose-300">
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
              {isListening ? (
                <TextShimmer>Whistle listening...</TextShimmer>
              ) : isTranscribing ? (
                <TextShimmer>Thinking...</TextShimmer>
              ) : (
                'Speak or tap a First Aid or Survival phrase:'
              )}
              {isListening && liveCaption && !liveCaption.toLowerCase().includes('listening') && (
                <span className="ml-1.5 text-zinc-400">· {liveCaption}</span>
              )}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {[
                'How to purify water',
                'ORS recipe',
                'Morse code SOS',
                '72-hour Go-Bag',
                'Choking',
                'CPR',
                'SOS Siren',
              ].map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => startListening(phrase)}
                  className="min-h-[34px] rounded-full border border-[#27272A] bg-[#09090B] px-3 text-[11px] font-medium text-zinc-200 hover:border-rose-500/50 hover:text-rose-200"
                >
                  “{phrase}”
                </button>
              ))}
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
          className={`flex h-12 min-w-[48px] items-center justify-center gap-2 rounded-full border px-3 sm:px-4 text-xs font-semibold shadow-xl transition-colors ${
            isListening
              ? 'border-rose-400 bg-rose-600 text-white'
              : 'border-rose-500/45 bg-[#241114]/95 text-rose-100 hover:bg-[#3A161A]'
          }`}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-rose-400" />}
          <span className="hidden sm:inline">{isListening ? 'Listening…' : 'Voice SOS'}</span>
        </button>
      </div>

      {/* Full-Screen Max-Brightness Solid White Flashlight Fallback */}
      {torchActive && torchMode === 'screen-strobe' && (
        <button
          type="button"
          onClick={() => void toggleTorch()}
          aria-label="Turn off max-brightness screen flashlight"
          className="fixed inset-0 z-50 flex flex-col items-center justify-end bg-white p-8 text-center text-zinc-900"
        >
          <span className="rounded-full border-2 border-zinc-900 bg-white/90 px-5 py-2.5 font-display text-sm font-bold text-zinc-950">
            SCREEN FLASHLIGHT ON · TAP ANYWHERE TO TURN OFF
          </span>
        </button>
      )}

      {/* Full-Screen High-Contrast SOS Screen Strobe Overlay */}
      {strobeActive && (
        <button
          type="button"
          onClick={() => void toggleStrobe()}
          aria-label="Stop emergency SOS strobe"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center transition-none ${
            strobeFlashWhite ? 'bg-white text-black' : 'bg-rose-700 text-white'
          }`}
        >
          <span className="font-display text-3xl font-bold tracking-tight">
            SOS VISUAL STROBE
          </span>
          <span className="mt-3 rounded-full border-2 border-current px-5 py-2.5 text-sm font-bold">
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
            <div className="flex items-center justify-between border-b-2 border-rose-600 pb-3">
              <div>
                <p className="text-xs font-bold tracking-wide text-rose-700">
                  IN CASE OF EMERGENCY · MEDICAL ID
                </p>
                <h2
                  id="ice-fullscreen-title"
                  className="font-display text-3xl font-extrabold text-zinc-950"
                >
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
              <div className="rounded-2xl border-2 border-rose-600 bg-rose-50 p-4">
                <p className="text-xs font-bold text-rose-800">BLOOD GROUP</p>
                <p className="mt-1 font-mono text-4xl font-black text-rose-700">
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
                <p className="text-xs font-bold text-rose-700">ALLERGIES</p>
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
                    <span className="font-mono text-base font-bold text-rose-700 tabular-nums">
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
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#27272A] bg-[#141417] p-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="ice-edit-title" className="font-display text-base font-bold text-zinc-100">
                Edit Offline ICE Medical Card
              </h2>
              <button
                type="button"
                onClick={() => setIceEditing(false)}
                aria-label="Cancel editing ICE card"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-400 hover:bg-[#1C1C21] hover:text-white"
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
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
                />
              </label>

              <label className="block text-xs text-zinc-300">
                Blood Group
                <select
                  value={draftIce.bloodGroup}
                  onChange={(e) => setDraftIce({ ...draftIce, bloodGroup: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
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
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
                />
              </label>

              <label className="flex items-center gap-2.5 pt-5 text-xs text-zinc-200">
                <input
                  type="checkbox"
                  checked={draftIce.organDonor}
                  onChange={(e) => setDraftIce({ ...draftIce, organDonor: e.target.checked })}
                  className="h-4 w-4 accent-rose-500"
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
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs text-zinc-300">
                Medications
                <input
                  type="text"
                  value={draftIce.medications}
                  onChange={(e) => setDraftIce({ ...draftIce, medications: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
                />
              </label>
              <label className="block text-xs text-zinc-300">
                Medical Conditions
                <input
                  type="text"
                  value={draftIce.conditions}
                  onChange={(e) => setDraftIce({ ...draftIce, conditions: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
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
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#27272A] bg-[#09090B] px-3 text-xs text-zinc-200 hover:border-zinc-500"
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
                      className="min-h-[40px] rounded-xl border border-[#27272A] bg-[#09090B] px-2.5 text-xs text-zinc-100"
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
                      className="min-h-[40px] rounded-xl border border-[#27272A] bg-[#09090B] px-2.5 font-mono text-xs text-zinc-100 tabular-nums"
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
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-zinc-400 hover:bg-[#1C1C21] hover:text-rose-400"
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
                className="min-h-[42px] rounded-full border border-[#27272A] px-4 text-xs font-medium text-zinc-300 hover:border-zinc-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-rose-600 px-5 text-xs font-semibold text-white hover:bg-rose-500"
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
