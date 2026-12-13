import { useEffect, useRef, useState } from 'react';
import type { EngineMode, VisionScanResult } from '../types';
import { cactusClient } from '../services/cactusClient';
import { nativeBridge } from '../services/nativeBridge';
import {
  Camera,
  Image as ImageIcon,
  Video,
  VideoOff,
  Box,
  Layers,
  FileText,
  Copy,
  Check,
  ArrowRight,
  ScanEye,
  Sparkles,
} from 'lucide-react';

const SAMPLE_SCENES = [
  {
    id: 'desk' as const,
    label: 'Desk & Receipt',
    subtitle: 'Handwritten list + $14.50 receipt',
    url: '/src/assets/images/vision_sample_desk_1797165014022.jpg',
  },
  {
    id: 'medkit' as const,
    label: 'First Aid Kit',
    subtitle: 'Medicine label + gauze + scissors',
    url: '/src/assets/images/vision_sample_medkit_1797165013997.jpg',
  },
];

interface VisionTabProps {
  engineMode: EngineMode;
  latestScan: VisionScanResult | null;
  onScanComplete: (result: VisionScanResult) => void;
  onSendToAgent: (result: VisionScanResult) => void;
}

export function VisionTab({
  engineMode,
  latestScan,
  onScanComplete,
  onSendToAgent,
}: VisionTabProps) {
  const [scan, setScan] = useState<VisionScanResult | null>(latestScan);
  const [isScanning, setIsScanning] = useState(false);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showMasks, setShowMasks] = useState(true);
  const [showOcr, setShowOcr] = useState(true);
  const [confidenceMin, setConfidenceMin] = useState(0.5);
  const [resultTab, setResultTab] = useState<'summary' | 'text' | 'json'>('summary');
  const [selectedObjId, setSelectedObjId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [liveCameraOn, setLiveCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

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

  const toggleLiveCamera = async () => {
    setCameraError(null);
    if (liveCameraOn) {
      stopLiveCamera();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera preview is unavailable in this browser. Use Capture Photo or Gallery Upload.');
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
      setCameraError('Camera permission denied or no camera device detected. Try a sample scene or upload an image.');
    }
  };

  const runMirageOnImage = async (
    imageUrl: string,
    presetId: 'desk' | 'medkit' | 'custom',
    width = 1200,
    height = 900,
    avgLuminance = 132
  ) => {
    setIsScanning(true);
    setSelectedObjId(null);
    void nativeBridge.haptic('light');
    try {
      const res = await cactusClient.runMirage({
        imageUrl,
        presetId,
        width,
        height,
        avgLuminance,
      });
      setScan(res);
      onScanComplete(res);
    } finally {
      setIsScanning(false);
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
    void runMirageOnImage(dataUrl, 'custom', canvas.width, canvas.height, 130);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        // Measure quick luminance sample on a tiny 32x32 canvas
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
          // Ignore canvas read error
        }
        void runMirageOnImage(url, 'custom', img.naturalWidth, img.naturalHeight, avgLum);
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

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 pt-4 pb-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
      {/* Left Column: Capture Controls & Interactive Mirage Viewport */}
      <section aria-label="Mirage visual scanner" className="flex flex-col gap-3.5">
        {/* Capture Actions Row */}
        <div className="grid grid-cols-3 gap-2">
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelected}
            className="sr-only"
            aria-label="Capture photo with device camera"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelected}
            className="sr-only"
            aria-label="Upload image from gallery"
          />

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-teal-500 px-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-teal-400 whitespace-nowrap"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Camera</span>
          </button>

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#2A2A32] bg-[#141418] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-teal-500/50 whitespace-nowrap"
          >
            <ImageIcon className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
            <span>Gallery</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleLiveCamera()}
            aria-pressed={liveCameraOn}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
              liveCameraOn
                ? 'border-teal-400 bg-teal-950/50 text-teal-300'
                : 'border-[#2A2A32] bg-[#141418] text-zinc-100 hover:border-teal-500/50'
            }`}
          >
            {liveCameraOn ? (
              <VideoOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Video className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
            )}
            <span>{liveCameraOn ? 'Stop Live' : 'Live View'}</span>
          </button>
        </div>

        {cameraError && (
          <p className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">
            {cameraError}
          </p>
        )}

        {/* Interactive Image + SVG Overlay Frame */}
        <div className="overflow-hidden rounded-2xl border border-[#232329] bg-[#0D0D10]">
          {liveCameraOn ? (
            <div className="relative aspect-[4/3] w-full bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-3 flex justify-center">
                <button
                  type="button"
                  onClick={captureLiveFrame}
                  className="min-h-[48px] rounded-full bg-teal-500 px-6 text-sm font-semibold text-zinc-950 shadow-lg hover:bg-teal-400"
                >
                  Capture &amp; Run Mirage
                </button>
              </div>
            </div>
          ) : scan ? (
            <div className="relative aspect-[4/3] w-full bg-[#09090B]" data-testid="vision-canvas">
              <img
                src={scan.imageUrl}
                alt={scan.sceneSummary}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />

              {/* Interactive SVG Overlays (Segmentation Masks + Bounding Boxes + OCR Blocks) */}
              <svg
                viewBox="0 0 1000 750"
                preserveAspectRatio="xMidYMid meet"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {/* Segmentation Masks */}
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
                        fillOpacity={active ? 0.34 : 0.18}
                        stroke={obj.color}
                        strokeWidth={active ? 3 : 1.5}
                        strokeDasharray="6 4"
                      />
                    );
                  })}

                {/* Bounding Boxes */}
                {showBoxes &&
                  visibleObjects.map((obj) => {
                    const [x, y, w, h] = obj.bbox;
                    const rx = Math.round(x * 1000);
                    const ry = Math.round(y * 750);
                    const rw = Math.round(w * 1000);
                    const rh = Math.round(h * 750);
                    const active = selectedObjId === obj.id;
                    const labelText = `${obj.label} ${Math.round(obj.confidence * 100)}%`;
                    const labelW = Math.min(240, labelText.length * 8.2 + 16);
                    return (
                      <g key={`box-${obj.id}`}>
                        <rect
                          x={rx}
                          y={ry}
                          width={rw}
                          height={rh}
                          rx="8"
                          fill="none"
                          stroke={obj.color}
                          strokeWidth={active ? 4 : 2.5}
                        />
                        <rect
                          x={rx}
                          y={Math.max(4, ry - 26)}
                          width={labelW}
                          height={24}
                          rx="6"
                          fill="#09090B"
                          fillOpacity="0.88"
                          stroke={obj.color}
                          strokeWidth="1.2"
                        />
                        <text
                          x={rx + 8}
                          y={Math.max(20, ry - 10)}
                          fill="#F4F4F5"
                          fontSize="13"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="600"
                        >
                          {labelText}
                        </text>
                      </g>
                    );
                  })}

                {/* OCR Regions */}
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
                        fill="#FDE047"
                        fillOpacity="0.14"
                        stroke="#FACC15"
                        strokeWidth="1.8"
                      />
                    );
                  })}
              </svg>

              {isScanning && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/65">
                  <div className="rounded-xl border border-teal-500/50 bg-[#0D1414] px-4 py-2.5 font-mono text-xs text-teal-300">
                    Mirage running on-device inference…
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#27272E] bg-[#141418] text-teal-400">
                <ScanEye className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="max-w-xs">
                <h2 className="font-display text-base font-semibold text-zinc-100">
                  Mirage Offline Vision
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Capture a photo, upload from gallery, or run a sample scene below to test local bounding boxes, segmentation masks, and OCR.
                </p>
              </div>
            </div>
          )}

          {/* Overlay Controls + Confidence Slider */}
          <div className="border-t border-[#222228] bg-[#111115] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={showBoxes}
                  onClick={() => setShowBoxes((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showBoxes
                      ? 'border-teal-500/60 bg-teal-950/40 text-teal-300'
                      : 'border-[#27272E] bg-[#17171D] text-zinc-400'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Boxes</span>
                </button>
                <button
                  type="button"
                  aria-pressed={showMasks}
                  onClick={() => setShowMasks((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showMasks
                      ? 'border-teal-500/60 bg-teal-950/40 text-teal-300'
                      : 'border-[#27272E] bg-[#17171D] text-zinc-400'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Masks</span>
                </button>
                <button
                  type="button"
                  aria-pressed={showOcr}
                  onClick={() => setShowOcr((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showOcr
                      ? 'border-amber-400/60 bg-amber-950/30 text-amber-300'
                      : 'border-[#27272E] bg-[#17171D] text-zinc-400'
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
                  className="h-1.5 w-24 accent-teal-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Instant Sample Scenes */}
            <div className="mt-3 pt-3 border-t border-[#1E1E24]">
              <p className="text-[11px] font-medium text-zinc-400 mb-2">
                Test instantly with offline sample captures
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SAMPLE_SCENES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    disabled={isScanning}
                    onClick={() => void runMirageOnImage(sample.url, sample.id, 1200, 900, 140)}
                    className="flex min-h-[54px] items-center gap-3 rounded-xl border border-[#25252D] bg-[#0B0B0E] p-2 text-left transition-colors hover:border-teal-500/50"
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
                      <p className="text-[11px] text-zinc-400 truncate">{sample.subtitle}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right Column: Clean Tabbed Result Drawer + Send to Agent */}
      <section
        aria-label="Mirage scan results"
        className="flex flex-col rounded-2xl border border-[#232329] bg-[#111115] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-100">
              Mirage Output
            </h2>
            <p className="text-xs text-zinc-400 font-mono tabular-nums">
              {scan
                ? `${visibleObjects.length} objects · ${visibleOcr.length} OCR · ${scan.inferenceMs}ms`
                : engineMode === 'wasm-live'
                ? 'Live WASM ready'
                : 'Demo Engine ready'}
            </p>
          </div>

          {scan && (
            <button
              type="button"
              onClick={() => {
                void nativeBridge.haptic('medium');
                onSendToAgent(scan);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-teal-400 whitespace-nowrap shrink-0"
            >
              <span>Send to Agent</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Result Drawer Tabs: Summary | Text | JSON */}
        <div
          role="tablist"
          aria-label="Result view"
          className="mt-3.5 grid grid-cols-3 gap-1 rounded-xl bg-[#09090B] p-1"
        >
          {(
            [
              { id: 'summary', label: 'Summary' },
              { id: 'text', label: 'Text' },
              { id: 'json', label: 'JSON' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={resultTab === t.id}
              onClick={() => setResultTab(t.id)}
              className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                resultTab === t.id
                  ? 'bg-[#1C1C22] text-teal-400'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-4 min-h-[300px]">
          {!scan ? (
            <div className="flex flex-col items-center justify-center py-14 text-center text-xs text-zinc-500">
              <Sparkles className="h-5 w-5 text-zinc-600 mb-2" aria-hidden="true" />
              <p>Select a sample capture or scan an image to inspect Mirage results.</p>
            </div>
          ) : resultTab === 'summary' ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-medium text-zinc-400">Scene Summary</h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-100">
                  {scan.sceneSummary}
                </p>
                {scan.sanitizedTokensCount > 0 && (
                  <p className="mt-1.5 font-mono text-[11px] text-zinc-500">
                    JSON sanitizer cleaned {scan.sanitizedTokensCount} non-finite token
                    {scan.sanitizedTokensCount > 1 ? 's' : ''} (-nan / Infinity → null)
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-medium text-zinc-400 mb-2">
                  Detected Objects ({visibleObjects.length})
                </h3>
                {visibleObjects.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No objects above {Math.round(confidenceMin * 100)}% confidence. Lower the slider to inspect more detections.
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
                            className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3 text-left transition-colors ${
                              active
                                ? 'border-teal-500/60 bg-teal-950/30'
                                : 'border-[#23232A] bg-[#0B0B0E] hover:border-[#343440]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 text-sm font-medium text-zinc-100">
                              <span
                                className="h-2.5 w-2.5 rounded-sm shrink-0"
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
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#292932] bg-[#16161C] px-3 text-xs font-medium text-zinc-200 hover:border-teal-500/50"
                    >
                      {copiedId === 'ocr-all' ? (
                        <Check className="h-3.5 w-3.5 text-teal-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedId === 'ocr-all' ? 'Copied All' : 'Copy All Text'}</span>
                    </button>
                  </div>
                  {visibleOcr.map((block) => (
                    <div
                      key={block.id}
                      className="rounded-xl border border-[#23232A] bg-[#0B0B0E] p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 font-mono tabular-nums">
                        <span>OCR Block · {Math.round(block.confidence * 100)}%</span>
                        <button
                          type="button"
                          onClick={() => void handleCopy(block.id, block.text)}
                          aria-label={`Copy OCR text block ${block.id}`}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-md px-2 text-zinc-300 hover:bg-[#191920]"
                        >
                          {copiedId === block.id ? (
                            <Check className="h-3.5 w-3.5 text-teal-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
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
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#292932] bg-[#16161C] px-3 text-xs font-medium text-zinc-200 hover:border-teal-500/50"
                >
                  {copiedId === 'raw-json' ? (
                    <Check className="h-3.5 w-3.5 text-teal-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === 'raw-json' ? 'Copied JSON' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="max-h-[380px] overflow-auto rounded-xl border border-[#23232A] bg-[#09090B] p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                {scan.rawJson}
              </pre>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
