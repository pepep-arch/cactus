import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Copy,
  Flashlight,
  HeartPulse,
  MapPin,
  PhoneCall,
  Plus,
  Send,
  ShieldAlert,
  Stethoscope,
  Trash2,
  UserCheck,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  BridgeConfig,
  EmergencyContact,
  IceMedicalCard,
  MedicalCheckupRecord,
  MedicalReportFile,
} from '../types';
import {
  FEATURED_FIELD_TIPS,
  FIELD_DIAGRAM_PATHS,
  FIELD_LIBRARY_TIPS,
} from '../data/fieldLibrary';
import { nativeBridge } from '../services/nativeBridge';
import { offlineAudio } from '../services/audioAlerts';
import { encodePlusCode } from '../utils/openLocationCode';
import { MedicalReportsVault } from '../components/MedicalReportsVault';
import { MedicalCheckupWizard } from '../components/MedicalCheckupWizard';
import { FieldLibraryPanel } from '../components/FieldLibraryPanel';

interface EmergencyTabProps {
  emergencyNumber: string;
  bridgeConfig: BridgeConfig;
  iceCard: IceMedicalCard;
  onSaveIceCard: (card: IceMedicalCard) => void;
  medicalReports: MedicalReportFile[];
  onAddMedicalReport: (report: MedicalReportFile) => Promise<void>;
  onDeleteMedicalReport: (id: string) => Promise<void>;
  checkups: MedicalCheckupRecord[];
  onSaveCheckup: (record: MedicalCheckupRecord) => void;
  onDeleteCheckup: (id: string) => void;
  fieldBookmarks: string[];
  onToggleFieldBookmark: (id: string) => void;
  initialTipId?: string | null;
}

export const EmergencyTab: React.FC<EmergencyTabProps> = ({
  emergencyNumber,
  bridgeConfig,
  iceCard,
  onSaveIceCard,
  medicalReports,
  onAddMedicalReport,
  onDeleteMedicalReport,
  checkups,
  onSaveCheckup,
  onDeleteCheckup,
  fieldBookmarks,
  onToggleFieldBookmark,
  initialTipId,
}) => {
  const [subTab, setSubTab] = useState<'quick' | 'library' | 'checkup' | 'ice'>('quick');
  const [openTipId, setOpenTipId] = useState<string | null>(initialTipId ?? null);

  // Real Hardware Torch vs Separate SOS Strobe
  const [torchOn, setTorchOn] = useState(false);
  const [torchStatus, setTorchStatus] = useState<string | null>(null);
  const [strobeActive, setStrobeActive] = useState(false);
  const [strobeWhite, setStrobeWhite] = useState(true);
  const [sirenOn, setSirenOn] = useState(false);
  const [cprOn, setCprOn] = useState(false);

  // Real Swipe-to-SOS 3s countdown -> actual tel:112 dialer
  const [sosSlider, setSosSlider] = useState(0);
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);

  // Offline GPS Plus Code
  const [gpsText, setGpsText] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsCopied, setGpsCopied] = useState(false);

  // ICE Editor
  const [editingIce, setEditingIce] = useState(false);
  const [iceDraft, setIceDraft] = useState<IceMedicalCard>(iceCard);
  const [newContactName, setNewContactName] = useState('');
  const [newContactRelation, setNewContactRelation] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  useEffect(() => {
    setIceDraft(iceCard);
  }, [iceCard]);

  useEffect(() => {
    if (initialTipId) {
      setOpenTipId(initialTipId);
      setSubTab('library');
    }
  }, [initialTipId]);

  // Separate Screen SOS Strobe interval
  useEffect(() => {
    if (!strobeActive) return;
    const id = window.setInterval(() => setStrobeWhite((v) => !v), 280);
    return () => window.clearInterval(id);
  }, [strobeActive]);

  // Real 3s cancelable SOS dial countdown
  useEffect(() => {
    if (sosCountdown === null) return;
    if (sosCountdown <= 0) {
      setSosCountdown(null);
      setSosSlider(0);
      window.location.href = `tel:${emergencyNumber || '112'}`;
      return;
    }
    const id = window.setTimeout(() => setSosCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(id);
  }, [sosCountdown, emergencyNumber]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      offlineAudio.stopSiren();
      offlineAudio.stopCprMetronome();
    };
  }, []);

  const handleToggleTorch = async () => {
    const next = !torchOn;
    void nativeBridge.haptic('medium');
    const mode = await nativeBridge.setTorch(next, bridgeConfig);
    if (mode === 'hardware') {
      setTorchOn(next);
      setTorchStatus(next ? 'Hardware LED flashlight ON' : 'Hardware LED flashlight OFF');
    } else {
      setTorchOn(false);
      setTorchStatus(
        'Hardware torch unavailable — start Termux bridge (termux-torch) or grant camera access.'
      );
    }
    setTimeout(() => setTorchStatus(null), 3500);
  };

  const handleToggleSiren = () => {
    const next = !sirenOn;
    setSirenOn(next);
    if (next) offlineAudio.startSiren();
    else offlineAudio.stopSiren();
  };

  const handleToggleCpr = () => {
    const next = !cprOn;
    setCprOn(next);
    if (next) offlineAudio.startCprMetronome(110);
    else offlineAudio.stopCprMetronome();
  };

  const handleLocateGps = () => {
    if (!navigator.geolocation) {
      setGpsText('GPS unavailable on this browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const plus = encodePlusCode(lat, lng, 10);
        setGpsText(`${plus} (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
        setGpsLoading(false);
      },
      () => {
        setGpsText('Could not get GPS fix. Step toward open sky and retry.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleCopyGps = async () => {
    if (!gpsText) return;
    await nativeBridge.copyText(`SOS Location: ${gpsText}`);
    setGpsCopied(true);
    setTimeout(() => setGpsCopied(false), 2000);
  };

  const primaryIcePhone = iceCard.contacts[0]?.phone;
  const smsBody = encodeURIComponent(
    `EMERGENCY SOS${gpsText ? ` — My GPS: ${gpsText}` : ''}. Please call or send help.`
  );

  const handleAddContact = () => {
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    const contact: EmergencyContact = {
      id: `ice-${Date.now()}`,
      name: newContactName.trim(),
      relation: newContactRelation.trim() || 'Emergency Contact',
      phone: newContactPhone.trim(),
    };
    setIceDraft((prev) => ({ ...prev, contacts: [...prev.contacts, contact] }));
    setNewContactName('');
    setNewContactRelation('');
    setNewContactPhone('');
  };

  const handleSaveIce = () => {
    onSaveIceCard({ ...iceDraft, updatedAt: Date.now() });
    setEditingIce(false);
  };

  const openProtocol = (tipId: string) => {
    setOpenTipId(tipId);
    setSubTab('library');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-3 pb-28 space-y-4">
      {/* Full-Screen SOS Strobe Overlay (Separate from Hardware Torch) */}
      {strobeActive && (
        <div
          onClick={() => setStrobeActive(false)}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 cursor-pointer ${
            strobeWhite ? 'bg-white text-black' : 'bg-black text-white'
          }`}
        >
          <Zap className="w-16 h-16 mb-4" />
          <div className="text-3xl font-black tracking-widest">SOS STROBE</div>
          <p className="text-sm mt-2 font-semibold">Tap anywhere to stop</p>
        </div>
      )}

      {/* Real 3-Second Cancelable SOS Dial Countdown Modal */}
      {sosCountdown !== null && (
        <div className="fixed inset-0 z-50 bg-red-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-5">
          <div className="w-24 h-24 rounded-full bg-red-600 flex items-center justify-center text-5xl font-black text-white shadow-2xl">
            {sosCountdown}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Dialing {emergencyNumber || '112'}…</h2>
            <p className="text-sm text-red-200 mt-1">
              Opening your phone dialer automatically in {sosCountdown}s.
            </p>
          </div>
          <div className="flex flex-col w-full max-w-xs gap-2.5">
            <a
              href={`tel:${emergencyNumber || '112'}`}
              className="w-full py-3.5 rounded-2xl bg-white text-red-700 font-bold text-sm flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4" /> Dial {emergencyNumber || '112'} Now
            </a>
            {primaryIcePhone && (
              <a
                href={`sms:${primaryIcePhone}?body=${smsBody}`}
                className="w-full py-3 rounded-2xl bg-red-800/80 border border-red-400/40 text-white font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" /> SMS GPS to {iceCard.contacts[0].name}
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setSosCountdown(null);
                setSosSlider(0);
              }}
              className="w-full py-3 rounded-2xl bg-black/50 border border-white/20 text-white font-semibold text-sm"
            >
              Cancel SOS
            </button>
          </div>
        </div>
      )}

      {/* Top Real SOS Dialer + Hardware Utilities Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-b from-red-950/40 to-zinc-950 border border-red-500/30 space-y-3">
        {/* Swipe-to-SOS Dial Slider */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-red-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" /> Swipe to Call {emergencyNumber || '112'}
            </span>
            <span className="text-zinc-500">Zero-AI · Instant Offline</span>
          </div>
          <div className="relative h-12 rounded-2xl bg-zinc-900 border border-red-500/40 flex items-center px-3 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-red-600/35 pointer-events-none transition-all"
              style={{ width: `${sosSlider}%` }}
            />
            <span className="w-full text-center text-xs font-bold tracking-wide text-red-200 pointer-events-none">
              SLIDE RIGHT TO DIAL {emergencyNumber || '112'} →
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={sosSlider}
              aria-label={`Swipe right to dial ${emergencyNumber || '112'}`}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSosSlider(v);
                if (v >= 92) {
                  void nativeBridge.haptic('heavy');
                  setSosCountdown(3);
                }
              }}
              onPointerUp={() => {
                if (sosSlider < 92) setSosSlider(0);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>

        {/* 4 Hardware Emergency Utility Buttons */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => void handleToggleTorch()}
            className={`py-2.5 px-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors ${
              torchOn
                ? 'bg-amber-400 text-zinc-950 border-amber-300'
                : 'bg-zinc-900/90 text-zinc-200 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <Flashlight className="w-4 h-4" />
            <span>{torchOn ? 'Torch ON' : 'Torch'}</span>
          </button>

          <button
            type="button"
            onClick={() => setStrobeActive(true)}
            className="py-2.5 px-2 rounded-xl border bg-zinc-900/90 text-zinc-200 border-zinc-800 hover:border-zinc-700 text-[11px] font-semibold flex flex-col items-center gap-1"
          >
            <Zap className="w-4 h-4 text-amber-400" />
            <span>SOS Strobe</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSiren}
            className={`py-2.5 px-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors ${
              sirenOn
                ? 'bg-red-600 text-white border-red-400 animate-pulse'
                : 'bg-zinc-900/90 text-zinc-200 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{sirenOn ? 'Stop Siren' : 'Siren'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleCpr}
            className={`py-2.5 px-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors ${
              cprOn
                ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                : 'bg-zinc-900/90 text-zinc-200 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            <span>{cprOn ? '110 BPM' : 'CPR Beat'}</span>
          </button>
        </div>

        {torchStatus && (
          <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-1.5">
            {torchStatus}
          </div>
        )}

        {/* Offline GPS Plus Code Bar */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleLocateGps}
            disabled={gpsLoading}
            className="flex-1 py-2 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-left text-xs text-zinc-300 flex items-center gap-2 truncate"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">
              {gpsLoading
                ? 'Acquiring offline GPS…'
                : gpsText || 'Tap to get Offline GPS Plus Code'}
            </span>
          </button>
          {gpsText && (
            <button
              type="button"
              onClick={() => void handleCopyGps()}
              className="px-3 py-2 rounded-xl bg-zinc-800 text-xs text-zinc-200 font-medium flex items-center gap-1 shrink-0"
            >
              <Copy className="w-3.5 h-3.5" /> {gpsCopied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-zinc-900 border border-zinc-800">
        {[
          { id: 'quick' as const, label: 'Top 8', icon: AlertTriangle },
          { id: 'library' as const, label: `Guides (${FIELD_LIBRARY_TIPS.length})`, icon: BookOpen },
          { id: 'checkup' as const, label: 'Checkup', icon: Stethoscope },
          { id: 'ice' as const, label: 'ICE & Vault', icon: UserCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`py-2 px-1 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                active ? 'bg-zinc-800 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab 1: Top 8 Main Menu Cards with Nano Banana Diagrams */}
      {subTab === 'quick' && (
        <div className="grid grid-cols-2 gap-2.5">
          {FEATURED_FIELD_TIPS.map((tip) => (
            <button
              key={tip.id}
              type="button"
              onClick={() => openProtocol(tip.id)}
              className="text-left rounded-2xl bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col transition-colors"
            >
              {tip.diagramId ? (
                <div className="h-24 w-full bg-zinc-950 overflow-hidden border-b border-zinc-800/80">
                  <img
                    src={FIELD_DIAGRAM_PATHS[tip.diagramId]}
                    alt={tip.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="h-24 w-full bg-zinc-950/80 border-b border-zinc-800/80 flex items-center justify-center">
                  <ShieldAlert className="w-8 h-8 text-red-400/70" />
                </div>
              )}
              <div className="p-3 space-y-1 flex-1">
                <span
                  className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                    tip.severity === 'Critical'
                      ? 'bg-red-500/20 text-red-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {tip.severity}
                </span>
                <div className="text-xs font-bold text-zinc-100 leading-snug">{tip.title}</div>
                <div className="text-[10px] text-zinc-500">{tip.sourceBadge}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Sub-Tab 2: 226-Tip Offline Field Library */}
      {subTab === 'library' && (
        <FieldLibraryPanel
          emergencyNumber={emergencyNumber || '112'}
          bookmarks={fieldBookmarks}
          onToggleBookmark={onToggleFieldBookmark}
          torchOn={torchOn}
          onToggleTorch={() => void handleToggleTorch()}
          cprActive={cprOn}
          onToggleCpr={handleToggleCpr}
          initialOpenTipId={openTipId}
          onClearInitialTip={() => setOpenTipId(null)}
        />
      )}

      {/* Sub-Tab 3: Interactive ABCDE + SAMPLE Medical Checkup */}
      {subTab === 'checkup' && (
        <MedicalCheckupWizard
          emergencyNumber={emergencyNumber || '112'}
          checkups={checkups}
          onSaveCheckup={onSaveCheckup}
          onDeleteCheckup={onDeleteCheckup}
        />
      )}

      {/* Sub-Tab 4: Real ICE Medical Card (Zero Fake People) + Offline Medical Reports Vault */}
      {subTab === 'ice' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-100">In Case of Emergency (ICE) Card</h3>
                <p className="text-[11px] text-zinc-500">
                  Stored locally for paramedics — add only your real medical details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingIce((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200"
              >
                {editingIce ? 'Cancel' : 'Edit ICE'}
              </button>
            </div>

            {editingIce ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={iceDraft.fullName}
                    onChange={(e) => setIceDraft({ ...iceDraft, fullName: e.target.value })}
                    placeholder="Full Name"
                    className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
                  />
                  <input
                    type="text"
                    value={iceDraft.bloodGroup}
                    onChange={(e) => setIceDraft({ ...iceDraft, bloodGroup: e.target.value })}
                    placeholder="Blood Group (e.g. O+)"
                    className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
                  />
                  <input
                    type="text"
                    value={iceDraft.allergies}
                    onChange={(e) => setIceDraft({ ...iceDraft, allergies: e.target.value })}
                    placeholder="Allergies"
                    className="col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
                  />
                  <input
                    type="text"
                    value={iceDraft.medications}
                    onChange={(e) => setIceDraft({ ...iceDraft, medications: e.target.value })}
                    placeholder="Current Medications"
                    className="col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
                  />
                  <input
                    type="text"
                    value={iceDraft.conditions}
                    onChange={(e) => setIceDraft({ ...iceDraft, conditions: e.target.value })}
                    placeholder="Medical Conditions"
                    className="col-span-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
                  />
                </div>

                {/* Add Emergency Contact */}
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                  <div className="text-[11px] font-semibold text-zinc-400">Emergency Contacts</div>
                  {iceDraft.contacts.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between text-xs bg-zinc-900 px-3 py-2 rounded-lg"
                    >
                      <span>
                        {c.name} ({c.relation}) · {c.phone}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setIceDraft((prev) => ({
                            ...prev,
                            contacts: prev.contacts.filter((x) => x.id !== c.id),
                          }))
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      type="text"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      placeholder="Name"
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                    />
                    <input
                      type="text"
                      value={newContactRelation}
                      onChange={(e) => setNewContactRelation(e.target.value)}
                      placeholder="Relation"
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                    />
                    <input
                      type="tel"
                      value={newContactPhone}
                      onChange={(e) => setNewContactPhone(e.target.value)}
                      placeholder="Phone"
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddContact}
                    className="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 font-medium flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Contact
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSaveIce}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs"
                >
                  Save ICE Card Offline
                </button>
              </div>
            ) : !iceCard.fullName && !iceCard.bloodGroup && iceCard.contacts.length === 0 ? (
              <div className="p-5 rounded-xl bg-zinc-950 border border-dashed border-zinc-800 text-center space-y-2">
                <p className="text-xs text-zinc-400">
                  No ICE medical details configured yet.
                </p>
                <button
                  type="button"
                  onClick={() => setEditingIce(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
                >
                  Set Up My ICE Card
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
                    <div className="text-[10px] text-zinc-500">Full Name</div>
                    <div className="font-semibold text-zinc-100 mt-0.5">
                      {iceCard.fullName || 'Not set'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
                    <div className="text-[10px] text-zinc-500">Blood Group</div>
                    <div className="font-bold text-red-400 mt-0.5">
                      {iceCard.bloodGroup || 'Not set'}
                    </div>
                  </div>
                  <div className="col-span-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
                    <div className="text-[10px] text-zinc-500">Allergies / Meds / Conditions</div>
                    <div className="text-zinc-200 mt-0.5">
                      {[iceCard.allergies, iceCard.medications, iceCard.conditions]
                        .filter(Boolean)
                        .join(' · ') || 'None recorded'}
                    </div>
                  </div>
                </div>

                {iceCard.contacts.length > 0 && (
                  <div className="space-y-1.5">
                    {iceCard.contacts.map((c) => (
                      <div
                        key={c.id}
                        className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-semibold text-zinc-100">{c.name}</div>
                          <div className="text-[11px] text-zinc-500">
                            {c.relation} · {c.phone}
                          </div>
                        </div>
                        <a
                          href={`tel:${c.phone}`}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-semibold flex items-center gap-1"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> Call
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <MedicalReportsVault
            reports={medicalReports}
            onAddReport={onAddMedicalReport}
            onDeleteReport={onDeleteMedicalReport}
          />
        </div>
      )}
    </div>
  );
};
