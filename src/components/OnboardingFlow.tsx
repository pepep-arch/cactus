import React, { useState } from 'react';
import { ArrowRight, Check, PhoneCall, ShieldCheck, Sparkles, User } from 'lucide-react';
import type { AccentTheme, IceMedicalCard, UserProfile } from '../types';

interface OnboardingFlowProps {
  profile: UserProfile;
  iceCard: IceMedicalCard;
  onComplete: (nextProfile: UserProfile, nextIce?: IceMedicalCard) => void;
}

const ACCENTS: Array<{ id: AccentTheme; label: string; dot: string; ring: string }> = [
  { id: 'emerald', label: 'Emerald', dot: 'bg-emerald-500', ring: 'ring-emerald-400' },
  { id: 'cyan', label: 'Cyan', dot: 'bg-cyan-500', ring: 'ring-cyan-400' },
  { id: 'amber', label: 'Amber', dot: 'bg-amber-500', ring: 'ring-amber-400' },
  { id: 'violet', label: 'Violet', dot: 'bg-violet-500', ring: 'ring-violet-400' },
  { id: 'rose', label: 'Rose', dot: 'bg-rose-500', ring: 'ring-rose-400' },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  profile,
  iceCard,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState(profile.displayName || '');
  const [accent, setAccent] = useState<AccentTheme>(profile.accent || 'emerald');
  const [emergencyNumber, setEmergencyNumber] = useState(profile.emergencyNumber || '112');
  const [bloodGroup, setBloodGroup] = useState(iceCard.bloodGroup || '');
  const [allergies, setAllergies] = useState(iceCard.allergies || '');
  const [iceName, setIceName] = useState(iceCard.contacts[0]?.name || '');
  const [icePhone, setIcePhone] = useState(iceCard.contacts[0]?.phone || '');

  const finish = () => {
    const cleanName = displayName.trim();
    const nextProfile: UserProfile = {
      ...profile,
      displayName: cleanName,
      accent,
      emergencyNumber: emergencyNumber.trim() || '112',
      onboardingCompleted: true,
    };

    const hasIceInput =
      bloodGroup.trim() || allergies.trim() || (iceName.trim() && icePhone.trim());

    let nextIce: IceMedicalCard | undefined;
    if (hasIceInput) {
      const contacts =
        iceName.trim() && icePhone.trim()
          ? [
              {
                id: iceCard.contacts[0]?.id || `ice-${Date.now()}`,
                name: iceName.trim(),
                relation: iceCard.contacts[0]?.relation || 'Emergency Contact',
                phone: icePhone.trim(),
              },
              ...iceCard.contacts.slice(1),
            ]
          : iceCard.contacts;

      nextIce = {
        ...iceCard,
        fullName: iceCard.fullName || cleanName,
        bloodGroup: bloodGroup.trim(),
        allergies: allergies.trim(),
        contacts,
        updatedAt: Date.now(),
      };
    }

    onComplete(nextProfile, nextIce);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050507] text-zinc-100 flex flex-col justify-between p-6 overflow-y-auto">
      {/* Top progress indicator */}
      <div className="max-w-md w-full mx-auto pt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/pwa-192x192.png" alt="Cactus Field" className="w-7 h-7 rounded-lg" />
          <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
            Cactus Field
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-1.5 rounded-full transition-all ${
                n === step ? 'w-6 bg-emerald-400' : n < step ? 'w-2 bg-emerald-600' : 'w-2 bg-zinc-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Center Step Body */}
      <div className="max-w-md w-full mx-auto my-auto py-8">
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h1
                className="text-4xl sm:text-5xl text-zinc-50 leading-tight"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                How should we call you?
              </h1>
              <p className="text-sm text-zinc-400 mt-2">
                Everything stays 100% private and offline on your device.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Your Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Suveash"
                autoFocus
                className="w-full px-4 py-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-base text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div className="space-y-2.5">
              <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                Accent Color
              </label>
              <div className="flex items-center gap-3">
                {ACCENTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAccent(item.id)}
                    aria-label={item.label}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform ${
                      item.dot
                    } ${accent === item.id ? `ring-2 ring-offset-2 ring-offset-[#050507] ${item.ring} scale-110` : 'opacity-65 hover:opacity-100'}`}
                  >
                    {accent === item.id && <Check className="w-4 h-4 text-zinc-950 stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1
                className="text-3xl sm:text-4xl text-zinc-50 leading-tight"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                Emergency basics (optional)
              </h1>
              <p className="text-sm text-zinc-400 mt-1.5">
                Used by Swipe-to-SOS and your offline ICE Card. Leave blank to skip for now.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold block mb-1">
                  Emergency Dial
                </label>
                <input
                  type="tel"
                  value={emergencyNumber}
                  onChange={(e) => setEmergencyNumber(e.target.value)}
                  placeholder="112"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500/60"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold block mb-1">
                  Blood Group
                </label>
                <input
                  type="text"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  placeholder="e.g. O+"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold block mb-1">
                Known Allergies
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="None, or list meds/foods"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-2.5">
              <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-red-400" /> Primary ICE Contact
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={iceName}
                  onChange={(e) => setIceName(e.target.value)}
                  placeholder="Contact Name"
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500/60"
                />
                <input
                  type="tel"
                  value={icePhone}
                  onChange={(e) => setIcePhone(e.target.value)}
                  placeholder="+91 ..."
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h1
                className="text-4xl text-zinc-50 leading-tight"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                {displayName.trim() ? `Ready, ${displayName.trim()}.` : 'You are ready.'}
              </h1>
              <p className="text-sm text-zinc-400 mt-2">
                Your offline-first agent, vision scanner, and 220+ emergency protocols are loaded locally.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-zinc-100">Private Local Agent & Memories</div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Save notes, memories, timers, and run Shizuku Android controls offline.
                  </div>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-zinc-100">Zero-AI Emergency & Field Library</div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Swipe-to-SOS dials {emergencyNumber || '112'}, hardware torch, ABCDE medical checkup, and 220+ verified tips.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="max-w-md w-full mx-auto pb-4 flex items-center justify-between gap-3">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            className="px-4 py-3 rounded-xl text-sm text-zinc-400 hover:text-zinc-200"
          >
            Back
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            className="px-4 py-3 rounded-xl text-sm text-zinc-500 hover:text-zinc-300"
          >
            Skip
          </button>
        )}

        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-colors"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={finish}
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-colors"
          >
            Start Cactus Field <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
