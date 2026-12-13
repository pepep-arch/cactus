import type { EmergencyPlaybook } from '../types';

/**
 * SAFETY RULE:
 * All emergency protocols below are verified, hardcoded, deterministic offline checklists.
 * Never generate or mutate medical or emergency instructions with AI models.
 */
export const EMERGENCY_PLAYBOOKS: EmergencyPlaybook[] = [
  {
    id: 'cpr',
    title: 'CPR & Unresponsive',
    category: 'Medical',
    urgency: 'Immediate',
    summary: 'Adult & child cardiac arrest protocol when person is unresponsive and not breathing normally.',
    callEmergencyNote: 'Call 112 / 911 immediately on speakerphone and send someone for an AED.',
    keywords: ['cpr', 'unresponsive', 'unconscious', 'not breathing', 'heart', 'cardiac', 'pulse', 'collapsed', 'fainted'],
    hasCprMetronome: true,
    steps: [
      {
        id: 'cpr-1',
        instruction: 'Check scene safety and responsiveness',
        detail: 'Tap shoulders firmly and shout "Are you okay?" Look for normal breathing for no more than 10 seconds. Occasional gasping is not normal breathing.',
        critical: true,
      },
      {
        id: 'cpr-2',
        instruction: 'Call emergency services and request an AED',
        detail: 'Dial 112/911 on speakerphone. Point to a specific bystander to retrieve an Automated External Defibrillator (AED).',
        critical: true,
      },
      {
        id: 'cpr-3',
        instruction: 'Begin hard, fast chest compressions',
        detail: 'Place the heel of one hand on the center of the chest (lower half of breastbone), interlock the other hand on top. Push straight down 5–6 cm (2–2.4 in) at 100–120 compressions per minute. Allow full chest recoil.',
        critical: true,
      },
      {
        id: 'cpr-4',
        instruction: 'Give 2 rescue breaths (if trained) or continue hands-only',
        detail: 'After 30 compressions, tilt head back, lift chin, pinch nose, and give 2 breaths (1 second each) watching for chest rise. If untrained or without barrier, continue uninterrupted chest compressions.',
      },
      {
        id: 'cpr-5',
        instruction: 'Use AED as soon as it arrives',
        detail: 'Power on the AED, bare and dry the chest, apply pads as shown on diagram, stand clear during rhythm analysis and shock delivery, then immediately resume compressions.',
      },
    ],
    doNot: [
      'Do not delay compressions to search for a pulse if the person is unresponsive and not breathing normally.',
      'Do not lean on the chest between compressions; allow complete recoil.',
      'Do not stop CPR until emergency responders take over or the person shows clear signs of life.',
    ],
  },
  {
    id: 'bleeding',
    title: 'Severe Bleeding',
    category: 'Trauma',
    urgency: 'Immediate',
    summary: 'Life-threatening hemorrhage control using direct pressure, packing, and tourniquet placement.',
    callEmergencyNote: 'Call 112 / 911 immediately for spurting blood, pooling blood, or soaked clothing.',
    keywords: ['bleeding', 'blood', 'hemorrhage', 'cut', 'wound', 'stab', 'laceration', 'tourniquet', 'gash'],
    steps: [
      {
        id: 'bleed-1',
        instruction: 'Expose the wound and locate the exact bleeding source',
        detail: 'Cut or remove clothing around the injury so you can see where blood is actively coming from. Use gloves if immediately available.',
        critical: true,
      },
      {
        id: 'bleed-2',
        instruction: 'Apply firm, continuous direct pressure',
        detail: 'Press sterile gauze or clean cloth directly onto the bleeding point with both hands using full body weight. Hold continuously without lifting to peek.',
        critical: true,
      },
      {
        id: 'bleed-3',
        instruction: 'Pack deep wounds if bleeding continues',
        detail: 'For deep junctional wounds (groin, armpit, neck-base), pack hemostatic or plain gauze tightly into the wound cavity and maintain steady pressure for at least 3–5 minutes.',
      },
      {
        id: 'bleed-4',
        instruction: 'Apply a commercial tourniquet for uncontrollable limb bleeding',
        detail: 'Place 5–8 cm (2–3 in) above the wound (never over a joint), tighten until bright-red bleeding stops completely, lock the windlass, and note the exact time applied.',
        critical: true,
      },
      {
        id: 'bleed-5',
        instruction: 'Prevent shock and keep warm',
        detail: 'Lay the person flat on their back, cover with a blanket or jacket to retain body heat, and monitor breathing continuously until EMS arrives.',
      },
    ],
    doNot: [
      'Do not remove blood-soaked gauze; stack fresh dressings directly on top.',
      'Do not pull out embedded or impaled objects; stabilize them in place and press around the edges.',
      'Do not loosen a tourniquet once bleeding has stopped—leave removal to hospital clinicians.',
    ],
  },
  {
    id: 'choking',
    title: 'Choking (Airway Blocked)',
    category: 'Medical',
    urgency: 'Immediate',
    summary: 'Conscious adult/child severe airway obstruction unable to cough, speak, or breathe.',
    callEmergencyNote: 'Call 112 / 911 immediately if airway does not clear or person becomes unresponsive.',
    keywords: ['choking', 'choke', 'airway', 'heimlich', 'swallowed', 'stuck', 'throat', 'suffocating'],
    steps: [
      {
        id: 'choke-1',
        instruction: 'Confirm severe choking',
        detail: 'Ask "Are you choking?" If they can cough forcefully or speak, encourage them to keep coughing. If silent, unable to breathe, or clutching throat, intervene immediately.',
        critical: true,
      },
      {
        id: 'choke-2',
        instruction: 'Deliver 5 firm back blows',
        detail: 'Stand slightly behind and to the side, support their chest with one hand, lean them forward, and give 5 sharp blows between the shoulder blades with the heel of your hand.',
        critical: true,
      },
      {
        id: 'choke-3',
        instruction: 'Deliver 5 abdominal thrusts (Heimlich)',
        detail: 'Stand behind the person, place a closed fist thumb-side in just above the navel (below the breastbone), grasp fist with other hand, and pull sharply inward and upward 5 times.',
        critical: true,
      },
      {
        id: 'choke-4',
        instruction: 'Alternate 5 back blows and 5 thrusts',
        detail: 'For pregnant or obese individuals, use chest thrusts at the center of the breastbone instead of abdominal thrusts. Continue cycles until object is expelled.',
      },
      {
        id: 'choke-5',
        instruction: 'If person becomes unresponsive, lower to ground and start CPR',
        detail: 'Call 112/911 immediately. Begin chest compressions. Before giving breaths, look inside the mouth and remove any visible object—never perform a blind finger sweep.',
      },
    ],
    doNot: [
      'Do not perform blind finger sweeps in the throat—this can push the object deeper.',
      'Do not give water or food while someone is choking.',
      'Do not skip medical evaluation after abdominal thrusts due to possible internal bruising.',
    ],
  },
  {
    id: 'burns',
    title: 'Thermal & Chemical Burns',
    category: 'Trauma',
    urgency: 'High',
    summary: 'Immediate cooling and sterile protection for scalds, flame burns, or chemical splashes.',
    callEmergencyNote: 'Call 112 / 911 for burns on face, airway, hands, groin, large areas, or electrical burns.',
    keywords: ['burn', 'burns', 'scald', 'boiling', 'hot', 'blister', 'chemical burn', 'acid'],
    steps: [
      {
        id: 'burn-1',
        instruction: 'Stop the burning process safely',
        detail: 'Move away from heat or flames. For chemical burns, brush off dry powder first with gloved/protected hand before flushing. For electrical burns, disconnect power before touching.',
        critical: true,
      },
      {
        id: 'burn-2',
        instruction: 'Cool with cool running water for 20 minutes',
        detail: 'Run gently flowing cool (not icy) tap water continuously over the burn for a full 20 minutes. Keep the rest of the person warm to avoid hypothermia.',
        critical: true,
      },
      {
        id: 'burn-3',
        instruction: 'Remove constricting items before swelling starts',
        detail: 'Gently remove rings, watches, belts, and loose clothing near the burn. Leave any fabric stuck to burned skin intact.',
      },
      {
        id: 'burn-4',
        instruction: 'Cover loosely with sterile non-stick dressing or clean plastic wrap',
        detail: 'Lay clean cling film lengthwise (do not wrap tightly around limbs) or apply sterile non-adherent gauze to shield exposed nerve endings from air and infection.',
      },
    ],
    doNot: [
      'Do not apply ice, iced water, butter, toothpaste, oils, or home ointments.',
      'Do not pop blisters—intact skin protects against severe infection.',
      'Do not peel away melted fabric adhered to the wound.',
    ],
  },
  {
    id: 'heatstroke',
    title: 'Heatstroke & Heat Exhaustion',
    category: 'Environmental',
    urgency: 'Immediate',
    summary: 'Rapid active cooling when core temperature spikes with confusion, hot skin, or collapse.',
    callEmergencyNote: 'Call 112 / 911 immediately if confused, slurring speech, seizing, or unconscious.',
    keywords: ['heatstroke', 'heat stroke', 'overheated', 'sunstroke', 'dehydrated', 'heat exhaustion', 'hot'],
    steps: [
      {
        id: 'heat-1',
        instruction: 'Move immediately to shade or air-conditioned shelter',
        detail: 'Stop all physical activity, lay the person down, and loosen or remove heavy outer clothing.',
        critical: true,
      },
      {
        id: 'heat-2',
        instruction: 'Begin aggressive rapid cooling immediately',
        detail: 'Soak clothing/skin with cool water and fan vigorously. Place ice packs or cold wet towels on the neck, armpits, and groin where major blood vessels pass near the skin.',
        critical: true,
      },
      {
        id: 'heat-3',
        instruction: 'Assess mental alertness before offering fluids',
        detail: 'If fully awake, alert, and not vomiting, offer small sips of cool water or electrolyte drink. If drowsy, confused, or nauseous, give NOTHING by mouth.',
      },
      {
        id: 'heat-4',
        instruction: 'Monitor continuously until emergency care arrives',
        detail: 'If vomiting or unresponsive, place on their side in the recovery position while continuing external cooling.',
      },
    ],
    doNot: [
      'Do not force fluids into an altered, confused, or vomiting person.',
      'Do not give alcohol, caffeine, or fever-reducing pills (aspirin/acetaminophen do not treat heatstroke).',
    ],
  },
  {
    id: 'earthquake',
    title: 'Earthquake Safety',
    category: 'Hazard',
    urgency: 'Immediate',
    summary: 'Drop, Cover, Hold On during shaking and immediate post-quake hazard checks.',
    callEmergencyNote: 'Reserve calls for life-threatening injuries; use SMS or Plus Code location when networks are congested.',
    keywords: ['earthquake', 'quake', 'tremor', 'shaking', 'seismic', 'collapse', 'aftershock'],
    steps: [
      {
        id: 'eq-1',
        instruction: 'DROP onto hands and knees',
        detail: 'Drop immediately before shaking knocks you down. This protects you from falling while letting you crawl to cover.',
        critical: true,
      },
      {
        id: 'eq-2',
        instruction: 'COVER head and neck under sturdy shelter',
        detail: 'Crawl beneath a heavy desk or table away from windows, glass, and tall unsecured furniture. If outdoors, stay in an open area clear of buildings, streetlights, and power lines.',
        critical: true,
      },
      {
        id: 'eq-3',
        instruction: 'HOLD ON until shaking completely stops',
        detail: 'Grip the shelter leg with one hand and shield your head/neck with the other. Stay inside until shaking stops—falling exterior facade debris is a major hazard at exits.',
        critical: true,
      },
      {
        id: 'eq-4',
        instruction: 'Post-shaking check: evacuate damaged structures and watch for gas leaks',
        detail: 'Put on sturdy shoes before walking near broken glass. If you smell gas or hear hissing, evacuate immediately without flipping light switches or using flames. Expect aftershocks.',
      },
    ],
    doNot: [
      'Do not run outside during active shaking or stand in modern doorways.',
      'Do not use elevators after an earthquake.',
      'Do not light matches, lighters, or electrical switches if a gas leak is possible.',
    ],
  },
  {
    id: 'fire',
    title: 'Structure Fire & Smoke',
    category: 'Hazard',
    urgency: 'Immediate',
    summary: 'Immediate smoke-escape protocol, door heat testing, and shelter-in-place fallback if trapped.',
    callEmergencyNote: 'Evacuate first, then call 112 / 911 from a safe assembly point outside.',
    keywords: ['fire', 'smoke', 'flames', 'burning', 'evacuate', 'trapped'],
    steps: [
      {
        id: 'fire-1',
        instruction: 'Alert occupants and evacuate immediately',
        detail: 'Shout "FIRE!", activate the nearest pull alarm, and leave belongings behind. Close doors behind you as you exit to slow fire and smoke spread.',
        critical: true,
      },
      {
        id: 'fire-2',
        instruction: 'Stay low beneath the smoke layer',
        detail: 'Toxic gases and heat rise. Crawl on hands and knees keeping your head 30–60 cm (1–2 ft) above the floor where air is cleaner and cooler.',
        critical: true,
      },
      {
        id: 'fire-3',
        instruction: 'Test closed doors with the back of your hand before opening',
        detail: 'Check the doorknob and door surface. If hot or smoke seeps through gaps, do not open—use your secondary exit route.',
        critical: true,
      },
      {
        id: 'fire-4',
        instruction: 'If clothing catches fire: Stop, Drop, and Roll',
        detail: 'Cover your face with your hands, drop flat to the ground, and roll repeatedly until flames are smothered. Never run.',
      },
      {
        id: 'fire-5',
        instruction: 'If trapped, seal the room and signal rescuers',
        detail: 'Close the door, stuff wet towels or clothing under door gaps, call 112/911 with your exact floor and room, and wave a bright cloth or phone strobe at the window.',
      },
    ],
    doNot: [
      'Do not use elevators during a fire.',
      'Do not re-enter a burning building for any reason once outside.',
      'Do not open a hot door into an active fire compartment.',
    ],
  },
];

export type EmergencyVoiceAction =
  | { type: 'playbook'; playbookId: string; confidence: number; matchedKeyword: string }
  | { type: 'siren'; confidence: number; matchedKeyword: string }
  | { type: 'ice_card'; confidence: number; matchedKeyword: string }
  | { type: 'gps'; confidence: number; matchedKeyword: string }
  | { type: 'none'; confidence: number };

/**
 * Instant 0ms deterministic keyword router for hands-free Emergency Voice commands.
 * Guarantees deterministic matching even before or without neural inference.
 */
export function matchEmergencyIntent(transcript: string): EmergencyVoiceAction {
  const normalized = transcript.toLowerCase().trim();
  if (!normalized) {
    return { type: 'none', confidence: 0 };
  }

  // Instant hardware / card triggers
  const sirenTriggers = ['siren', 'alarm', 'sos', 'distress', 'loud'];
  for (const kw of sirenTriggers) {
    if (normalized.includes(kw)) {
      return { type: 'siren', confidence: 0.99, matchedKeyword: kw };
    }
  }

  const iceTriggers = ['ice', 'medical card', 'blood', 'allergies', 'id card', 'emergency contact'];
  for (const kw of iceTriggers) {
    if (normalized.includes(kw)) {
      return { type: 'ice_card', confidence: 0.98, matchedKeyword: kw };
    }
  }

  const gpsTriggers = ['location', 'gps', 'plus code', 'coordinates', 'where am i'];
  for (const kw of gpsTriggers) {
    if (normalized.includes(kw)) {
      return { type: 'gps', confidence: 0.97, matchedKeyword: kw };
    }
  }

  // Hardcoded verified playbook matching
  for (const playbook of EMERGENCY_PLAYBOOKS) {
    for (const kw of playbook.keywords) {
      if (normalized.includes(kw)) {
        return {
          type: 'playbook',
          playbookId: playbook.id,
          confidence: 0.96,
          matchedKeyword: kw,
        };
      }
    }
  }

  return { type: 'none', confidence: 0.2 };
}
