import { useEffect, useRef, useState } from 'react';
import sampleDeskImg from '../assets/images/vision_sample_desk_1797165014022.jpg';
import sampleMedkitImg from '../assets/images/vision_sample_medkit_1797165013997.jpg';
import type { BridgeConfig, EngineMode, VisionScanResult } from '../types';
import { cactusClient } from '../services/cactusClient';
import { nativeBridge } from '../services/nativeBridge';
import { shizukuBridge, DEMO_PHONE_SCREEN_URL } from '../services/shizukuBridge';
import { SlidingSegmentedTabs, TextShimmer } from '../components/MotionPrimitives';
import {
  AttachmentTileStrip,
  ElevatedConfirmModal,
  type AttachmentTileItem,
} from '../components/MotionWidgets';
import {
  Camera,
  Image as ImageIcon,
  Video,
  VideoOff,
  Smartphone,
  Box,
  Layers,
  FileText,
  Copy,
  Check,
  ArrowRight,
  Eye,
} from 'lucide-react';

const SAMPLE_SCENES = [
  {
    id: 'desk' as const,
    label: 'Desk & Receipt',
    subtitle: 'Handwritten list + $14.50 receipt',
    url: sampleDeskImg,
  },
  {
    id: 'medkit' as const,
    label: 'First Aid Kit',
    subtitle: 'Medicine label + gauze + scissors',
    url: sampleMedkitImg,
  },
];

interface VisionTabProps {
  engineMode: EngineMode;
  bridgeConfig: BridgeConfig;
  latestScan: VisionScanResult | null;
  onScanComplete: (result: VisionScanResult) => void;
  onSendToAgent: (result: VisionScanResult) => void;
}

export function VisionTab({
  engineMode,
  bridgeConfig,
  latestScan,
  onScanComplete,
  onSendToAgent,
}: VisionTabProps) {
  const [scan, setScan] = useState<VisionScanResult | null>(latestScan);
  const [isScanning, setIsScanning] = useState(false);
  const [captureNotice, setCaptureNotice] = useState<string | null>(null);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showMasks, setShowMasks] = useState(false);
  const [showOcr, setShowOcr] = useState(true);
  const [confidenceMin, setConfidenceMin] = useState(0.5);
  const [resultTab, setResultTab] = useState<'summary' | 'text' | 'json'>('summary');
  const [selectedObjId, setSelectedObjId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [liveCameraOn, setLiveCameraOn] = useState(false);
  const [cameraPromptOpen, setCameraPromptOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<Record<string, VisionScanResult>>(() =>
    latestScan ? { [latestScan.id]: latestScan } : {}
  );
  const [attachedTiles, setAttachedTiles] = useState<AttachmentTileItem[]>(() =>
    latestScan
      ? [
          {
            id: latestScan.id,
            src: latestScan.imageUrl,
            alt: latestScan.sceneSummary,
            progress: 100,
          },
        ]
      : []
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setScan(latestScan);
    if (latestScan) {
      setScanHistory((prev) => ({ ...prev, [latestScan.id]: latestScan }));
      setAttachedTiles((prev) =>
        prev.some((t) => t.id === latestScan.id)
          ? prev
          : [
              ...prev.slice(-4),
              {
                id: latestScan.id,
                src: latestScan.imageUrl,
                alt: latestScan.sceneSummary,
                progress: 100,
              },
            ]
      );
    }
  }, [latestScan]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopLiveCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setLiveCameraOn(false);
  };

  const startLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Live camera preview is unavailable in this browser. Use Camera, Gallery, or Capture Phone Screen.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setLiveCameraOn(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraError(
        'Camera permission denied or no camera device detected. Try Capture Phone Screen or a sample scene.'
      );
    }
  };

  const toggleLiveCamera = () => {
    setCameraError(null);
    if (liveCameraOn) {
      stopLiveCamera();
      return;
    }
    setCameraPromptOpen(true);
  };

  const runMirageOnImage = async (
    imageUrl: string,
    presetId: 'desk' | 'medkit' | 'phonescreen' | 'custom',
    source: 'camera' | 'gallery' | 'sample' | 'phone-screen',
    width = 1200,
    height = 900,
    avgLuminance = 132
  ) => {
    const tempTileId = `tile-${Date.now()}`;
    setAttachedTiles((prev) => [
      ...prev.slice(-4),
      {
        id: tempTileId,
        src: imageUrl,
        alt: `Mirage ${source} scan`,
        progress: 14,
      },
    ]);

    const progressTimer = window.setInterval(() => {
      setAttachedTiles((prev) =>
        prev.map((t) =>
          t.id === tempTileId
            ? { ...t, progress: Math.min(92, t.progress + 18) }
            : t
        )
      );
    }, 110);

    setIsScanning(true);
    setSelectedObjId(null);
    void nativeBridge.haptic('light');
    try {
      const res = await cactusClient.runMirage({
        imageUrl,
        presetId,
        source,
        width,
        height,
        avgLuminance,
      });
      window.clearInterval(progressTimer);
      setScanHistory((prev) => ({ ...prev, [res.id]: res }));
      setAttachedTiles((prev) =>
        prev.map((t) =>
          t.id === tempTileId
            ? { id: res.id, src: res.imageUrl, alt: res.sceneSummary, progress: 100 }
            : t
        )
      );
      setScan(res);
      onScanComplete(res);
    } finally {
      window.clearInterval(progressTimer);
      setIsScanning(false);
    }
  };

  const handleCapturePhoneScreen = async () => {
    setCameraError(null);
    setCaptureNotice(null);
    stopLiveCamera();
    setIsScanning(true);
    void nativeBridge.haptic('medium');
    try {
      const capture = await shizukuBridge.captureScreen(bridgeConfig);
      const imageUrl = capture.screenshotUrl || DEMO_PHONE_SCREEN_URL;
      setCaptureNotice(capture.summary);
      await runMirageOnImage(
        imageUrl,
        capture.simulated ? 'phonescreen' : 'custom',
        'phone-screen',
        1200,
        900,
        75
      );
    } catch {
      setIsScanning(false);
      setCameraError('Could not capture phone screen.');
    }
  };

  const captureLiveFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopLiveCamera();
    void runMirageOnImage(dataUrl, 'custom', 'camera', canvas.width, canvas.height, 130);
  };

  const handleFileSelected = (
    e: React.ChangeEvent<HTMLInputElement>,
    source: 'camera' | 'gallery'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCaptureNotice(null);
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        let avgLum = 128;
        try {
          const c = document.createElement('canvas');
          c.width = 32;
          c.height = 32;
          const ctx = c.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, 32, 32);
            const data = ctx.getImageData(0, 0, 32, 32).data;
            let sum = 0;
            for (let i = 0; i < data.length; i += 4) {
              sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            }
            avgLum = Math.round(sum / (data.length / 4));
          }
        } catch {
          // Ignore canvas error
        }
        void runMirageOnImage(url, 'custom', source, img.naturalWidth, img.naturalHeight, avgLum);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCopy = async (id: string, text: string) => {
    const ok = await nativeBridge.copyText(text);
    if (ok) {
      setCopiedId(id);
      void nativeBridge.haptic('light');
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    }
  };

  const visibleObjects = (scan?.objects ?? []).filter((o) => o.confidence >= confidenceMin);
  const visibleOcr = (scan?.ocrBlocks ?? []).filter((b) => b.confidence >= confidenceMin);
  const primaryOcrPreview = visibleOcr[0]?.text.replace(/\s+/g, ' ').trim();

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 sm:px-6 pt-4 pb-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
      {/* Left Column: Capture Bar, Interactive Mirage Viewport & Send to Agent */}
      <section aria-label="Mirage visual scanner" className="flex flex-col gap-3.5">
        {/* Capture Controls Bar: clean 2x2 grid on mobile, inline flex on desktop */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleFileSelected(e, 'camera')}
              className="sr-only"
              aria-label="Capture photo with device camera"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileSelected(e, 'gallery')}
              className="sr-only"
              aria-label="Upload image from gallery"
            />

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-zinc-100 px-3.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-white whitespace-nowrap"
            >
              <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Camera</span>
            </button>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#27272A] bg-[#141417] px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-zinc-50 whitespace-nowrap"
            >
              <ImageIcon className="h-3.5 w-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
              <span>Gallery</span>
            </button>

            <button
              type="button"
              disabled={isScanning}
              onClick={() => void handleCapturePhoneScreen()}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#27272A] bg-[#141417] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-zinc-50 disabled:opacity-50 whitespace-nowrap"
            >
              <Smartphone className="h-3.5 w-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Phone Screen</span>
              <span className="hidden sm:inline">Capture Phone Screen</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void toggleLiveCamera()}
            aria-pressed={liveCameraOn}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              liveCameraOn
                ? 'border-zinc-300 bg-[#222227] text-zinc-50'
                : 'border-[#27272A] bg-[#141417] text-zinc-300 hover:border-zinc-500 hover:text-zinc-100'
            }`}
          >
            {liveCameraOn ? (
              <VideoOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Video className="h-3.5 w-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
            )}
            <span>{liveCameraOn ? 'Stop Live' : 'Live Camera'}</span>
          </button>
        </div>

        {captureNotice && (
          <p className="rounded-xl border border-[#27272A] bg-[#141417] px-3.5 py-2 text-xs text-zinc-300">
            {captureNotice}
          </p>
        )}

        {cameraError && (
          <p className="rounded-xl border border-[#27272A] bg-[#141417] px-3.5 py-2 text-xs text-amber-300">
            {cameraError}
          </p>
        )}

        {/* Interactive Image + Monochrome Reference-Style SVG Overlay Frame */}
        <div className="overflow-hidden rounded-2xl border border-[#27272A] bg-[#141417]">
          {liveCameraOn ? (
            <div className="relative aspect-[4/3] w-full bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-4 flex justify-center">
                <button
                  type="button"
                  onClick={captureLiveFrame}
                  className="min-h-[46px] rounded-full bg-zinc-100 px-6 text-sm font-semibold text-[#09090B] shadow-lg hover:bg-white"
                >
                  Capture &amp; Run Mirage
                </button>
              </div>
            </div>
          ) : scan ? (
            <div className="relative flex w-full items-center justify-center bg-[#09090B]" data-testid="vision-canvas">
              <div className="relative inline-block max-h-[65vh] w-full">
              <img
                src={scan.imageUrl}
                alt={scan.sceneSummary}
                referrerPolicy="no-referrer"
                className="block max-h-[65vh] w-full object-contain"
              />

              <svg
                viewBox="0 0 1000 750"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {showMasks &&
                  visibleObjects.map((obj) => {
                    const points = obj.polygon
                      .map(([px, py]) => `${Math.round(px * 1000)},${Math.round(py * 750)}`)
                      .join(' ');
                    const active = selectedObjId === obj.id;
                    return (
                      <polygon
                        key={`mask-${obj.id}`}
                        points={points}
                        fill={obj.color}
                        fillOpacity={active ? 0.28 : 0.14}
                        stroke={obj.color}
                        strokeWidth={active ? 2.5 : 1.5}
                        strokeDasharray="6 4"
                      />
                    );
                  })}

                {showBoxes &&
                  visibleObjects.map((obj) => {
                    const [x, y, w, h] = obj.bbox;
                    const rx = Math.round(x * 1000);
                    const ry = Math.round(y * 750);
                    const rw = Math.round(w * 1000);
                    const rh = Math.round(h * 750);
                    const active = selectedObjId === obj.id;
                    const labelText = `${obj.label} [${Math.round(obj.confidence * 100)}%]`;
                    const labelW = Math.min(270, labelText.length * 8.1 + 18);
                    const labelX = Math.max(6, Math.min(rx, 1000 - labelW - 6));
                    return (
                      <g key={`box-${obj.id}`}>
                        {/* High-contrast crisp outer/inner frame matching reference Screen 02 */}
                        <rect
                          x={rx}
                          y={ry}
                          width={rw}
                          height={rh}
                          rx="4"
                          fill="none"
                          stroke="#09090B"
                          strokeOpacity="0.65"
                          strokeWidth={active ? 4.5 : 3}
                        />
                        <rect
                          x={rx}
                          y={ry}
                          width={rw}
                          height={rh}
                          rx="4"
                          fill="none"
                          stroke={active ? '#FAFAFA' : '#E4E4E7'}
                          strokeWidth={active ? 2.2 : 1.5}
                        />
                        <rect
                          x={labelX}
                          y={Math.max(4, ry - 26)}
                          width={labelW}
                          height={24}
                          rx="5"
                          fill="#141417"
                          fillOpacity="0.92"
                          stroke="#27272A"
                          strokeWidth="1"
                        />
                        <text
                          x={labelX + 9}
                          y={Math.max(20, ry - 10)}
                          fill="#FAFAFA"
                          fontSize="12.5"
                          fontFamily="DM Sans, ui-sans-serif, sans-serif"
                          fontWeight="600"
                        >
                          {labelText}
                        </text>
                      </g>
                    );
                  })}

                {showOcr &&
                  visibleOcr.map((block) => {
                    const [x, y, w, h] = block.bbox;
                    return (
                      <rect
                        key={`ocr-${block.id}`}
                        x={Math.round(x * 1000)}
                        y={Math.round(y * 750)}
                        width={Math.round(w * 1000)}
                        height={Math.round(h * 750)}
                        rx="4"
                        fill="#FAFAFA"
                        fillOpacity="0.08"
                        stroke="#A1A1AA"
                        strokeDasharray="4 3"
                        strokeWidth="1.5"
                      />
                    );
                  })}
              </svg>
              </div>

              {isScanning && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-[2px]">
                  <div className="rounded-xl border border-[#27272A] bg-[#141417] px-4 py-2.5 font-mono text-xs">
                    <TextShimmer>Mirage scanning...</TextShimmer>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-[#09090B] p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#27272A] bg-[#141417] text-zinc-200">
                <Eye className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="max-w-xs">
                <h2 className="font-display text-base font-semibold text-zinc-100">
                  Mirage Offline Vision
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Capture a photo, upload from gallery, tap Capture Phone Screen via Shizuku, or run a sample capture below.
                </p>
              </div>
            </div>
          )}

          {/* 56x56 Attachment Tile Strip + OCR Detected Text Card + Full-Width Send to Agent Pill */}
          {(scan || attachedTiles.length > 0) && (
            <div className="border-t border-[#27272A] bg-[#09090B] p-3.5 space-y-2.5">
              {attachedTiles.length > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <AttachmentTileStrip
                    items={attachedTiles}
                    onSelect={(tileId) => {
                      const matched = scanHistory[tileId];
                      if (matched) setScan(matched);
                    }}
                    onDismiss={(tileId) => {
                      setAttachedTiles((prev) => {
                        const remaining = prev.filter((t) => t.id !== tileId);
                        if (scan?.id === tileId) {
                          const fallback = remaining[remaining.length - 1];
                          setScan(fallback ? scanHistory[fallback.id] ?? null : null);
                        }
                        return remaining;
                      });
                    }}
                  />
                  <span className="font-mono text-[10px] text-zinc-500 tabular-nums shrink-0">
                    {attachedTiles.length} capture{attachedTiles.length === 1 ? '' : 's'}
                  </span>
                </div>
              )}

              {scan && primaryOcrPreview && (
                <div className="flex items-center gap-3 rounded-2xl border border-[#27272A] bg-[#141417] px-3.5 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#27272A] bg-[#1C1C21] font-mono text-[10px] font-semibold text-zinc-200">
                    OCR
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-zinc-500">Detected text:</p>
                    <p className="truncate text-xs font-medium text-zinc-100">
                      “{primaryOcrPreview}”
                    </p>
                  </div>
                </div>
              )}

              {scan && (
                <button
                  type="button"
                  onClick={() => {
                    void nativeBridge.haptic('medium');
                    onSendToAgent(scan);
                  }}
                  className="flex min-h-[46px] w-full items-center justify-between rounded-full border border-[#27272A] bg-[#141417] px-5 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-[#1C1C21]"
                >
                  <span className="w-4" aria-hidden="true" />
                  <span>Send to Agent</span>
                  <ArrowRight className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Overlay Controls + Confidence Slider + Sample Scenes */}
          <div className="border-t border-[#27272A] bg-[#141417] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={showBoxes}
                  onClick={() => setShowBoxes((v) => !v)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    showBoxes
                      ? 'border-zinc-400 bg-[#222227] text-zinc-50'
                      : 'border-[#27272A] bg-[#09090B] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Boxes</span>
                </button>
                <button
                  type="button"
                  aria-pressed={showMasks}
                  onClick={() => setShowMasks((v) => !v)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    showMasks
                      ? 'border-zinc-400 bg-[#222227] text-zinc-50'
                      : 'border-[#27272A] bg-[#09090B] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Masks</span>
                </button>
                <button
                  type="button"
                  aria-pressed={showOcr}
                  onClick={() => setShowOcr((v) => !v)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    showOcr
                      ? 'border-zinc-400 bg-[#222227] text-zinc-50'
                      : 'border-[#27272A] bg-[#09090B] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>OCR</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="confidence-slider"
                  className="font-mono text-xs text-zinc-400 tabular-nums whitespace-nowrap"
                >
                  Conf ≥ {Math.round(confidenceMin * 100)}%
                </label>
                <input
                  id="confidence-slider"
                  type="range"
                  min={0.3}
                  max={0.95}
                  step={0.05}
                  value={confidenceMin}
                  onChange={(e) => setConfidenceMin(parseFloat(e.target.value))}
                  className="h-1.5 w-24 accent-zinc-200 cursor-pointer"
                />
              </div>
            </div>

            {/* Instant Offline Sample Captures */}
            <div className="mt-3.5 pt-3 border-t border-[#27272A]">
              <p className="text-[11px] font-medium text-zinc-500 mb-2">
                Test instantly with offline sample captures
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SAMPLE_SCENES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    disabled={isScanning}
                    onClick={() => {
                      setCaptureNotice(null);
                      void runMirageOnImage(sample.url, sample.id, 'sample', 1200, 900, 140);
                    }}
                    className="flex min-h-[54px] items-center gap-3 rounded-xl border border-[#27272A] bg-[#09090B] p-2 text-left transition-colors hover:border-zinc-500"
                  >
                    <img
                      src={sample.url}
                      alt={sample.label}
                      referrerPolicy="no-referrer"
                      className="h-10 w-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-zinc-100 truncate">
                        {sample.label}
                      </p>
                      <p className="text-[11px] text-zinc-500 truncate">{sample.subtitle}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right Column: Clean Tabbed Result Drawer */}
      <section
        aria-label="Mirage scan results"
        className="flex flex-col rounded-2xl border border-[#27272A] bg-[#141417] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-100">
              Mirage Output
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400 font-mono tabular-nums">
              {isScanning ? (
                <TextShimmer>Mirage scanning...</TextShimmer>
              ) : scan ? (
                `${visibleObjects.length} objects · ${visibleOcr.length} OCR · ${scan.inferenceMs}ms`
              ) : engineMode === 'wasm-live' ? (
                'Live WASM ready'
              ) : (
                'Demo Engine ready'
              )}
            </p>
          </div>
        </div>

        <SlidingSegmentedTabs
          layoutId="vision-result-tab-pill"
          ariaLabel="Result view"
          value={resultTab}
          onChange={setResultTab}
          className="mt-3.5"
          options={[
            { id: 'summary', label: 'Summary' },
            { id: 'text', label: 'Text' },
            { id: 'json', label: 'JSON' },
          ]}
        />

        <div className="mt-4 min-h-[300px]">
          {!scan ? (
            <div className="flex flex-col items-center justify-center py-14 text-center text-xs text-zinc-500">
              <Eye className="h-5 w-5 text-zinc-600 mb-2" aria-hidden="true" />
              <p>Capture a phone screen, photo, or sample scene to inspect Mirage results.</p>
            </div>
          ) : resultTab === 'summary' ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-medium text-zinc-500">Scene Summary</h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-200">
                  {scan.sceneSummary}
                </p>
                {scan.sanitizedTokensCount > 0 && (
                  <p className="mt-1.5 font-mono text-[11px] text-zinc-500 tabular-nums">
                    JSON sanitizer cleaned {scan.sanitizedTokensCount} non-finite token
                    {scan.sanitizedTokensCount > 1 ? 's' : ''} (-nan / Infinity → null)
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-medium text-zinc-500 mb-2 tabular-nums">
                  Detected Objects ({visibleObjects.length})
                </h3>
                {visibleObjects.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No objects above {Math.round(confidenceMin * 100)}% confidence.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {visibleObjects.map((obj) => {
                      const active = selectedObjId === obj.id;
                      return (
                        <li key={obj.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedObjId((curr) => (curr === obj.id ? null : obj.id))
                            }
                            className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 text-left transition-colors ${
                              active
                                ? 'border-zinc-400 bg-[#1C1C21]'
                                : 'border-[#27272A] bg-[#09090B] hover:border-zinc-600'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 text-sm font-medium text-zinc-100">
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: obj.color }}
                                aria-hidden="true"
                              />
                              <span>{obj.label}</span>
                            </span>
                            <span className="font-mono text-xs text-zinc-300 tabular-nums">
                              {Math.round(obj.confidence * 100)}%
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : resultTab === 'text' ? (
            <div className="space-y-3">
              {visibleOcr.length === 0 ? (
                <p className="py-10 text-center text-xs text-zinc-500">
                  No OCR blocks above {Math.round(confidenceMin * 100)}% confidence.
                </p>
              ) : (
                <>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          'ocr-all',
                          visibleOcr.map((b) => b.text).join('\n\n')
                        )
                      }
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#27272A] bg-[#09090B] px-3.5 text-xs font-medium text-zinc-200 hover:border-zinc-500"
                    >
                      {copiedId === 'ocr-all' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-zinc-400" />
                      )}
                      <span>{copiedId === 'ocr-all' ? 'Copied All' : 'Copy All Text'}</span>
                    </button>
                  </div>
                  {visibleOcr.map((block) => (
                    <div
                      key={block.id}
                      className="rounded-xl border border-[#27272A] bg-[#09090B] p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 font-mono tabular-nums">
                        <span>OCR Block · {Math.round(block.confidence * 100)}%</span>
                        <button
                          type="button"
                          onClick={() => void handleCopy(block.id, block.text)}
                          aria-label={`Copy OCR text block ${block.id}`}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 text-zinc-300 hover:bg-[#141417]"
                        >
                          {copiedId === block.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-zinc-400" />
                          )}
                          <span>{copiedId === block.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <p className="mt-1.5 whitespace-pre-line font-mono text-xs leading-relaxed text-zinc-200">
                        {block.text}
                      </p>
                    </div>
                  ))}
                </>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-zinc-400">
                  Sanitized Mirage Structured Record
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('raw-json', scan.rawJson)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#27272A] bg-[#09090B] px-3.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 whitespace-nowrap shrink-0"
                >
                  {copiedId === 'raw-json' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-zinc-400" />
                  )}
                  <span>{copiedId === 'raw-json' ? 'Copied JSON' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="max-h-[380px] overflow-auto rounded-xl border border-[#27272A] bg-[#09090B] p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                {scan.rawJson}
              </pre>
            </div>
          )}
        </div>
      </section>
      {/* Offline Camera Permission Prompt Modal */}
      <ElevatedConfirmModal
        open={cameraPromptOpen}
        title="Enable Offline Camera"
        description="Mirage processes live video frames strictly on-device via WebAssembly. No frames leave your phone."
        variant="accent"
        icon={<Camera className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />}
        metaLabel="ON-DEVICE VISION PERMISSION"
        confirmLabel="Enable Camera"
        cancelLabel="Not Now"
        onConfirm={() => {
          setCameraPromptOpen(false);
          void startLiveCamera();
        }}
        onCancel={() => setCameraPromptOpen(false)}
      />
    </div>
  );
}
