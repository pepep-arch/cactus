import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  PhoneCall,
  Save,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import type { MedicalCheckupRecord } from '../types';
import { nativeBridge } from '../services/nativeBridge';

interface MedicalCheckupWizardProps {
  emergencyNumber: string;
  checkups: MedicalCheckupRecord[];
  onSaveCheckup: (record: MedicalCheckupRecord) => void;
  onDeleteCheckup: (id: string) => void;
}

export const MedicalCheckupWizard: React.FC<MedicalCheckupWizardProps> = ({
  emergencyNumber,
  checkups,
  onSaveCheckup,
  onDeleteCheckup,
}) => {
  const [patientName, setPatientName] = useState('');
  const [airway, setAirway] = useState<'Clear' | 'Noisy / Wheezing' | 'Blocked / Swollen'>('Clear');
  const [breathingRate, setBreathingRate] = useState('16');
  const [circulationPulse, setCirculationPulse] = useState('76');
  const [disabilityAvpu, setDisabilityAvpu] = useState<'Alert (A)' | 'Voice (V)' | 'Pain (P)' | 'Unresponsive (U)'>('Alert (A)');
  const [exposureTemp, setExposureTemp] = useState('37.0');

  const [symptoms, setSymptoms] = useState('');
  const [allergies, setAllergies] = useState('');
  const [medications, setMedications] = useState('');
  const [pastHistory, setPastHistory] = useState('');
  const [lastIntake, setLastIntake] = useState('');
  const [events, setEvents] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const redFlags = useMemo(() => {
    const flags: string[] = [];
    if (airway !== 'Clear') flags.push(`Airway compromised (${airway})`);
    const br = parseFloat(breathingRate);
    if (Number.isFinite(br) && (br < 10 || br > 24)) {
      flags.push(`Abnormal breathing rate (${br}/min — normal adult 12–20)`);
    }
    const hr = parseFloat(circulationPulse);
    if (Number.isFinite(hr) && (hr < 50 || hr > 120)) {
      flags.push(`Abnormal pulse (${hr} bpm — normal adult 60–100)`);
    }
    if (disabilityAvpu === 'Pain (P)' || disabilityAvpu === 'Unresponsive (U)') {
      flags.push(`Reduced consciousness (${disabilityAvpu})`);
    }
    const temp = parseFloat(exposureTemp);
    if (Number.isFinite(temp) && (temp >= 39.5 || temp <= 35.0)) {
      flags.push(`Critical body temperature (${temp}°C)`);
    }
    return flags;
  }, [airway, breathingRate, circulationPulse, disabilityAvpu, exposureTemp]);

  const buildSummaryText = () => {
    const who = patientName.trim() || 'Patient';
    return [
      `WHO–ICRC ABCDE + SAMPLE Checkup (${who})`,
      `Time: ${new Date().toLocaleString()}`,
      `A-Airway: ${airway} | B-Breathing: ${breathingRate}/min | C-Pulse: ${circulationPulse} bpm | D-AVPU: ${disabilityAvpu} | E-Temp: ${exposureTemp}°C`,
      redFlags.length > 0 ? `RED FLAGS: ${redFlags.join('; ')}` : 'Red Flags: None detected',
      `S-Symptoms: ${symptoms || 'None'} | A-Allergies: ${allergies || 'None'} | M-Meds: ${medications || 'None'}`,
      `P-History: ${pastHistory || 'None'} | L-Last Intake: ${lastIntake || 'Unknown'} | E-Events: ${events || 'None'}`,
    ].join('\n');
  };

  const handleSave = () => {
    const record: MedicalCheckupRecord = {
      id: `chk-${Date.now()}`,
      timestamp: Date.now(),
      patientName: patientName.trim() || 'Self / Patient',
      abcde: {
        airway,
        breathingRate: `${breathingRate}/min`,
        circulationPulse: `${circulationPulse} bpm`,
        disabilityAvpu,
        exposureTemp: `${exposureTemp}°C`,
      },
      sample: {
        symptoms: symptoms.trim(),
        allergies: allergies.trim(),
        medications: medications.trim(),
        pastHistory: pastHistory.trim(),
        lastIntake: lastIntake.trim(),
        events: events.trim(),
      },
      redFlags,
      summary: buildSummaryText(),
    };
    onSaveCheckup(record);
    setFeedback('Saved checkup summary offline.');
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleCopy = async () => {
    const ok = await nativeBridge.copyText(buildSummaryText());
    setFeedback(ok ? 'Copied EMS handover summary.' : 'Could not copy summary.');
    setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                ABCDE + SAMPLE Medical Checkup
              </h3>
              <p className="text-[11px] text-zinc-500">
                WHO–ICRC Basic Emergency Care deterministic triage
              </p>
            </div>
          </div>
        </div>

        {/* Red Flag Alert */}
        {redFlags.length > 0 && (
          <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 space-y-2.5">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="text-xs text-red-200 space-y-1">
                <div className="font-semibold text-red-300">
                  Red-Flag Emergency Indicators Detected
                </div>
                {redFlags.map((flag, i) => (
                  <div key={i}>• {flag}</div>
                ))}
              </div>
            </div>
            <a
              href={`tel:${emergencyNumber}`}
              className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5" /> Call {emergencyNumber} Immediately
            </a>
          </div>
        )}

        {/* Patient Name */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium block mb-1">Patient Name</label>
          <input
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Self or patient name"
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        {/* ABCDE Grid */}
        <div className="space-y-2.5">
          <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
            1. ABCDE Primary Survey
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="col-span-2">
              <label className="text-[11px] text-zinc-400 block mb-1">A · Airway</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Clear', 'Noisy / Wheezing', 'Blocked / Swollen'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAirway(opt)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-medium border transition-colors ${
                      airway === opt
                        ? opt === 'Clear'
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
                          : 'bg-red-500/20 border-red-500/50 text-red-200'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">B · Breaths / min</label>
              <input
                type="number"
                value={breathingRate}
                onChange={(e) => setBreathingRate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
              />
            </div>

            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">C · Pulse (bpm)</label>
              <input
                type="number"
                value={circulationPulse}
                onChange={(e) => setCirculationPulse(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
              />
            </div>

            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">D · Alertness (AVPU)</label>
              <select
                value={disabilityAvpu}
                onChange={(e) => setDisabilityAvpu(e.target.value as typeof disabilityAvpu)}
                className="w-full px-2.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
              >
                <option value="Alert (A)">Alert (A)</option>
                <option value="Voice (V)">Voice (V)</option>
                <option value="Pain (P)">Pain (P)</option>
                <option value="Unresponsive (U)">Unresponsive (U)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">E · Temp (°C)</label>
              <input
                type="number"
                step="0.1"
                value={exposureTemp}
                onChange={(e) => setExposureTemp(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
              />
            </div>
          </div>
        </div>

        {/* SAMPLE Grid */}
        <div className="space-y-2.5 pt-1">
          <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
            2. SAMPLE History
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="S · Signs & Symptoms"
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="A · Allergies"
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
            <input
              type="text"
              value={medications}
              onChange={(e) => setMedications(e.target.value)}
              placeholder="M · Current Medications"
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
            <input
              type="text"
              value={pastHistory}
              onChange={(e) => setPastHistory(e.target.value)}
              placeholder="P · Past Medical History"
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
            <input
              type="text"
              value={lastIntake}
              onChange={(e) => setLastIntake(e.target.value)}
              placeholder="L · Last Food / Drink & Time"
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
            <input
              type="text"
              value={events}
              onChange={(e) => setEvents(e.target.value)}
              placeholder="E · Events Leading Up"
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Offline
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-xs flex items-center gap-1.5"
          >
            <ClipboardCopy className="w-3.5 h-3.5" /> Copy EMS
          </button>
        </div>

        {feedback && (
          <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> {feedback}
          </div>
        )}
      </div>

      {/* Saved Checkups */}
      {checkups.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold px-1">
            Saved Offline Checkups ({checkups.length})
          </div>
          {checkups.map((chk) => (
            <div
              key={chk.id}
              className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-zinc-200">
                  {chk.patientName}{' '}
                  <span className="text-[10px] font-normal text-zinc-500">
                    · {new Date(chk.timestamp).toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCheckup(chk.id)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
                  aria-label="Delete checkup"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-[11px] text-zinc-400">
                Airway: {chk.abcde.airway} · Breaths: {chk.abcde.breathingRate} · Pulse:{' '}
                {chk.abcde.circulationPulse} · {chk.abcde.disabilityAvpu} · {chk.abcde.exposureTemp}
              </div>
              {chk.redFlags.length > 0 && (
                <div className="text-[11px] text-red-400 font-medium">
                  Red Flags: {chk.redFlags.join(' · ')}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
