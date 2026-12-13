import type { EmergencyPlaybook } from '../types';

/**
 * SAFETY RULE:
 * All 12 emergency and common medical first-aid guides below are hardcoded, verified,
 * deterministic offline checklists adapted from open public health guidance
 * (Red Cross, WHO, NDMA). Reference only — never generated or altered by AI.
 */
export const EMERGENCY_PLAYBOOKS: EmergencyPlaybook[] = [
  {
    id: 'cpr',
    title: 'CPR & Unresponsive',
    category: 'Medical',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from Red Cross & WHO Basic Life Support',
    summary: 'Adult & child cardiac arrest protocol when person is unresponsive and not breathing normally.',
    callEmergencyNote: 'Call 112 / 108 immediately on speakerphone and send someone for an AED.',
    keywords: ['cpr', 'unresponsive', 'unconscious', 'not breathing', 'heart', 'cardiac', 'pulse', 'collapsed'],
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
        detail: 'Dial 112/108 on speakerphone. Direct a specific bystander to retrieve an Automated External Defibrillator (AED).',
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
        detail: 'Power on the AED, bare and dry the chest, apply pads as shown on diagram, stand clear during analysis and shock, then immediately resume compressions.',
      },
    ],
    doNot: [
      'Do not delay compressions to search for a pulse if unresponsive and not breathing normally.',
      'Do not lean on the chest between compressions; allow complete recoil.',
      'Do not stop CPR until responders take over or clear signs of life return.',
    ],
  },
  {
    id: 'bleeding',
    title: 'Severe Bleeding',
    category: 'Trauma',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from Red Cross & WHO Trauma Care',
    summary: 'Life-threatening hemorrhage control using direct pressure, wound packing, and tourniquet placement.',
    callEmergencyNote: 'Call 112 / 108 immediately for spurting blood, pooling blood, or soaked clothing.',
    keywords: ['bleeding', 'blood', 'hemorrhage', 'cut', 'wound', 'stab', 'laceration', 'tourniquet', 'gash'],
    steps: [
      {
        id: 'bleed-1',
        instruction: 'Expose the wound and locate the bleeding source',
        detail: 'Remove or cut clothing around the injury to see where active blood flow originates. Wear gloves if immediately available.',
        critical: true,
      },
      {
        id: 'bleed-2',
        instruction: 'Apply firm, continuous direct pressure',
        detail: 'Press sterile gauze or clean cloth directly onto the bleeding point with both hands using steady weight. Hold without lifting to peek.',
        critical: true,
      },
      {
        id: 'bleed-3',
        instruction: 'Pack deep wounds if bleeding persists',
        detail: 'For deep junctional wounds (groin, armpit, neck-base), pack gauze tightly into the cavity and maintain steady pressure for 3–5 minutes.',
      },
      {
        id: 'bleed-4',
        instruction: 'Apply a commercial tourniquet for uncontrollable limb bleeding',
        detail: 'Place 5–8 cm above the wound (never over a joint), tighten until bright-red bleeding stops, lock windlass, and record the exact time applied.',
        critical: true,
      },
      {
        id: 'bleed-5',
        instruction: 'Prevent shock and maintain warmth',
        detail: 'Lay the person flat, cover with a blanket or jacket to retain body heat, and monitor breathing continuously until EMS arrives.',
      },
    ],
    doNot: [
      'Do not remove blood-soaked dressings; stack fresh gauze directly on top.',
      'Do not pull out embedded objects; stabilize them in place and press around the edges.',
      'Do not loosen a tourniquet once bleeding has stopped.',
    ],
  },
  {
    id: 'choking',
    title: 'Choking (Airway Blocked)',
    category: 'Medical',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from Red Cross First Aid Guidelines',
    summary: 'Conscious adult/child severe airway obstruction unable to cough, speak, or breathe.',
    callEmergencyNote: 'Call 112 / 108 immediately if airway does not clear or person becomes unresponsive.',
    keywords: ['choking', 'choke', 'airway', 'heimlich', 'swallowed', 'stuck', 'throat', 'suffocating'],
    steps: [
      {
        id: 'choke-1',
        instruction: 'Confirm severe airway blockage',
        detail: 'Ask "Are you choking?" If they can cough forcefully or speak, encourage coughing. If silent or unable to breathe, intervene immediately.',
        critical: true,
      },
      {
        id: 'choke-2',
        instruction: 'Deliver 5 firm back blows',
        detail: 'Stand slightly behind and to the side, support their chest, lean them forward, and give 5 sharp blows between the shoulder blades with the heel of your hand.',
        critical: true,
      },
      {
        id: 'choke-3',
        instruction: 'Deliver 5 abdominal thrusts (Heimlich)',
        detail: 'Stand behind, place a closed fist thumb-side in just above the navel, grasp fist with other hand, and pull sharply inward and upward 5 times.',
        critical: true,
      },
      {
        id: 'choke-4',
        instruction: 'Alternate 5 back blows and 5 thrusts',
        detail: 'For pregnant or obese individuals, use chest thrusts at the center of the breastbone instead of abdominal thrusts.',
      },
      {
        id: 'choke-5',
        instruction: 'If unresponsive, lower safely and begin CPR',
        detail: 'Call 112/108 immediately. Before rescue breaths, check the mouth and remove any visible object only—never perform a blind finger sweep.',
      },
    ],
    doNot: [
      'Do not perform blind finger sweeps in the throat.',
      'Do not give water or food while someone is choking.',
      'Do not skip medical follow-up after abdominal thrusts.',
    ],
  },
  {
    id: 'burns',
    title: 'Thermal & Chemical Burns',
    category: 'Trauma',
    urgency: 'High',
    sourceAttribution: 'Adapted from WHO & Red Cross Burn Care',
    summary: 'Immediate cooling and sterile protection for scalds, flame burns, or chemical splashes.',
    callEmergencyNote: 'Call 112 / 108 for burns on face, airway, hands, groin, large areas, or electrical burns.',
    keywords: ['burn', 'burns', 'scald', 'boiling', 'blister', 'chemical burn', 'acid'],
    steps: [
      {
        id: 'burn-1',
        instruction: 'Stop the burning process safely',
        detail: 'Move away from heat or flames. For dry chemical powder, brush off with a protected hand before flushing. For electrical burns, turn off power first.',
        critical: true,
      },
      {
        id: 'burn-2',
        instruction: 'Cool under cool running water for 20 minutes',
        detail: 'Run gently flowing cool (not icy) tap water continuously over the burn for 20 minutes while keeping the rest of the body warm.',
        critical: true,
      },
      {
        id: 'burn-3',
        instruction: 'Remove tight items before swelling starts',
        detail: 'Gently remove rings, watches, and loose clothing near the burn. Leave any fabric stuck to burned skin intact.',
      },
      {
        id: 'burn-4',
        instruction: 'Cover loosely with sterile non-stick dressing or clean cling film',
        detail: 'Lay clean plastic wrap lengthwise (do not wrap tightly around limbs) or apply sterile non-adherent gauze.',
      },
    ],
    doNot: [
      'Do not apply ice, iced water, butter, toothpaste, oil, or home remedies.',
      'Do not pop blisters.',
      'Do not peel away melted fabric adhered to skin.',
    ],
  },
  {
    id: 'snake_bite',
    title: 'Snake & Insect Bites',
    category: 'Environmental',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from WHO & NDMA Envenomation Guidelines',
    summary: 'Limb immobilization and rapid transport for venomous snakebites, scorpion stings, or severe insect bites.',
    callEmergencyNote: 'Call 112 / 108 immediately for any suspected snakebite—antivenom at a hospital is the only definitive cure.',
    keywords: ['snake', 'bite', 'venom', 'scorpion', 'sting', 'bee', 'wasp', 'spider', 'insect'],
    steps: [
      {
        id: 'bite-1',
        instruction: 'Move to safety and keep the person completely calm and still',
        detail: 'Reassure the patient and keep them lying down. Physical exertion and panic accelerate venom circulation through the bloodstream.',
        critical: true,
      },
      {
        id: 'bite-2',
        instruction: 'Immobilize the bitten limb at or slightly below heart level',
        detail: 'Use a makeshift splint and light sling to keep the limb still without restricting blood flow. Remove rings, bangles, shoes, and tight clothing immediately before swelling occurs.',
        critical: true,
      },
      {
        id: 'bite-3',
        instruction: 'For bee/wasp stings, scrape out stinger and apply cold pack',
        detail: 'Scrape away a visible bee stinger sideways with a flat card edge (do not squeeze venom sac). Wash gently with soap and water and apply a cool compress.',
      },
      {
        id: 'bite-4',
        instruction: 'Transport immediately to the nearest hospital with antivenom',
        detail: 'Note the exact time of the bite and monitor breathing, drooping eyelids, slurred speech, or spreading swelling. Share a safe-distance photo only if already taken—never chase the snake.',
        critical: true,
      },
    ],
    doNot: [
      'Do not cut the wound, suck out venom, or apply a tight tourniquet.',
      'Do not apply ice, electric shock, herbal pastes, or alcohol to a snakebite.',
      'Do not attempt to catch or kill the snake.',
    ],
  },
  {
    id: 'heatstroke',
    title: 'Heatstroke & Dehydration',
    category: 'Environmental',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from WHO & NDMA Heatwave Action Plan',
    summary: 'Rapid active cooling for heatstroke and oral rehydration (ORS) for heat exhaustion.',
    callEmergencyNote: 'Call 112 / 108 immediately if confused, slurring speech, hot dry skin, seizing, or unconscious.',
    keywords: ['heatstroke', 'heat stroke', 'dehydration', 'dehydrated', 'ors', 'overheated', 'sunstroke', 'heat exhaustion'],
    steps: [
      {
        id: 'heat-1',
        instruction: 'Move immediately to shade or cool indoor shelter',
        detail: 'Stop all exertion, lay the person flat with legs slightly elevated, and loosen or remove outer clothing.',
        critical: true,
      },
      {
        id: 'heat-2',
        instruction: 'Begin aggressive rapid cooling immediately',
        detail: 'Drench skin/clothing with cool water and fan continuously. Place cold wet cloths or ice packs on neck, armpits, and groin.',
        critical: true,
      },
      {
        id: 'heat-3',
        instruction: 'Check alertness before giving Oral Rehydration Solution (ORS)',
        detail: 'If fully alert and not vomiting, give slow sips of ORS or cool water. If confused, drowsy, or vomiting, give NOTHING by mouth.',
      },
      {
        id: 'heat-4',
        instruction: 'Monitor continuously until emergency care arrives',
        detail: 'Place on their side in the recovery position if vomiting or unresponsive while continuing external cooling.',
      },
    ],
    doNot: [
      'Do not force fluids into a confused, drowsy, or vomiting person.',
      'Do not give alcohol, caffeine, or fever-reducing drugs for heatstroke.',
    ],
  },
  {
    id: 'fever_vomiting',
    title: 'Fever & Vomiting',
    category: 'Medical',
    urgency: 'High',
    sourceAttribution: 'Adapted from WHO Primary Care & Hydration Guidance',
    summary: 'Safe temperature monitoring, dehydration prevention with ORS, and urgent red-flag recognition.',
    callEmergencyNote: 'Seek urgent medical care if fever > 39.5°C (103°F), stiff neck, rash, persistent vomiting, confusion, or infant < 3 months.',
    keywords: ['fever', 'temperature', 'vomiting', 'vomit', 'diarrhea', 'nausea', 'dehydrated', 'chills'],
    steps: [
      {
        id: 'fev-1',
        instruction: 'Assess danger signs first',
        detail: 'Check for stiff neck, purple/non-fading rash, severe headache, difficulty breathing, seizures, sunken eyes, or inability to keep any liquids down. Call 112/108 if present.',
        critical: true,
      },
      {
        id: 'fev-2',
        instruction: 'Prevent dehydration with small, frequent ORS sips',
        detail: 'After vomiting, wait 15–20 minutes, then give 1–2 teaspoons of WHO Oral Rehydration Solution (ORS) or clear water every 5 minutes. Gradually increase as tolerated.',
        critical: true,
      },
      {
        id: 'fev-3',
        instruction: 'Ensure comfort cooling and rest',
        detail: 'Dress in light breathable layers, keep the room moderately ventilated, and sponge forehead/limbs with lukewarm (not cold) water.',
      },
      {
        id: 'fev-4',
        instruction: 'Track urine output and temperature every 4 hours',
        detail: 'Decreased urination (no wet diaper/urine for 6–8 hours), dry mouth, or extreme lethargy signals severe dehydration requiring clinic IV fluids.',
      },
    ],
    doNot: [
      'Do not use ice baths or rubbing alcohol sponges to bring down fever.',
      'Do not give aspirin to children or teenagers due to Reye syndrome risk.',
      'Do not force large gulps of water right after vomiting.',
    ],
  },
  {
    id: 'fainting_low_sugar',
    title: 'Fainting & Low Blood Sugar',
    category: 'Medical',
    urgency: 'High',
    sourceAttribution: 'Adapted from Red Cross First Aid Reference',
    summary: 'Immediate recovery positioning for fainting (syncope) and fast-acting glucose for conscious hypoglycemia.',
    callEmergencyNote: 'Call 112 / 108 if the person does not regain consciousness within 1 minute, has chest pain, or has diabetes and cannot swallow safely.',
    keywords: ['faint', 'fainting', 'fainted', 'dizzy', 'low sugar', 'hypoglycemia', 'diabetes', 'shaking', 'lightheaded'],
    steps: [
      {
        id: 'fnt-1',
        instruction: 'Lay the person flat and elevate legs 20–30 cm',
        detail: 'If breathing normally and no head/neck injury, help them lie flat on their back and gently raise legs to restore blood flow to the brain. Loosen tight collars or belts.',
        critical: true,
      },
      {
        id: 'fnt-2',
        instruction: 'Ensure fresh air and check for injuries from falling',
        detail: 'Clear crowding bystanders, open windows or fan gently, and inspect for head bumps or cuts.',
      },
      {
        id: 'fnt-3',
        instruction: 'If awake and suspecting low blood sugar, give 15g fast-acting sugar',
        detail: 'Look for sweating, trembling, hunger, or medical ID for diabetes. If fully awake and able to swallow, give glucose tablets, half a glass of fruit juice, or 1 tablespoon of sugar/honey in water.',
        critical: true,
      },
      {
        id: 'fnt-4',
        instruction: 'Recheck in 15 minutes and recover slowly',
        detail: 'Keep the person resting horizontally for at least 10–15 minutes before sitting up gradually. If symptoms persist or worsen, seek medical attention.',
      },
    ],
    doNot: [
      'Do not splash cold water on the face or shake an unconscious person.',
      'Do not put food, juice, or sugar into the mouth of an unconscious or drowsy person.',
      'Do not let them stand up immediately after regaining consciousness.',
    ],
  },
  {
    id: 'fracture_sprain',
    title: 'Fracture & Sprain',
    category: 'Trauma',
    urgency: 'High',
    sourceAttribution: 'Adapted from Red Cross & WHO Musculoskeletal First Aid',
    summary: 'Immobilization, swelling control, and circulation checks for suspected broken bones or joint sprains.',
    callEmergencyNote: 'Call 112 / 108 for open fractures (bone through skin), neck/back injuries, pelvic/thigh fractures, or pale/numb limb below injury.',
    keywords: ['fracture', 'broken', 'bone', 'sprain', 'twisted', 'ankle', 'wrist', 'splint', 'dislocation'],
    steps: [
      {
        id: 'frc-1',
        instruction: 'Immobilize the injured limb in the position found',
        detail: 'Support the limb gently above and below the injury site with hands, folded blankets, or padded splints to prevent movement.',
        critical: true,
      },
      {
        id: 'frc-2',
        instruction: 'Control any bleeding and cover open wounds gently',
        detail: 'If bone pierces the skin, do not push it back in. Cover lightly with sterile gauze and apply gentle pressure around—not directly on—the protruding bone.',
        critical: true,
      },
      {
        id: 'frc-3',
        instruction: 'Apply a wrapped cold pack to reduce swelling',
        detail: 'Wrap ice or a cold pack in a cloth and apply for 15–20 minutes at a time. Never place ice directly on bare skin.',
      },
      {
        id: 'frc-4',
        instruction: 'Check circulation below the injury every 10 minutes',
        detail: 'Verify fingers or toes remain warm, pink, and can sense touch. Loosen any bandage immediately if numbness, tingling, or bluish color appears.',
      },
    ],
    doNot: [
      'Do not attempt to straighten or realign a visibly deformed bone or joint.',
      'Do not move someone with suspected spine, neck, or hip fracture unless in immediate danger.',
      'Do not wrap compression bandages too tightly.',
    ],
  },
  {
    id: 'allergic_reaction',
    title: 'Allergic Reaction (Anaphylaxis)',
    category: 'Medical',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from Red Cross & WHO Anaphylaxis Protocol',
    summary: 'Emergency epinephrine auto-injector use and airway positioning for severe allergic reactions.',
    callEmergencyNote: 'Call 112 / 108 immediately for swelling of lips/tongue/throat, wheezing, hives with dizziness, or trouble breathing.',
    keywords: ['allergy', 'allergic', 'anaphylaxis', 'epipen', 'epinephrine', 'hives', 'swelling', 'peanut', 'wheezing'],
    steps: [
      {
        id: 'alg-1',
        instruction: 'Recognize severe anaphylaxis and call 112 / 108 immediately',
        detail: 'Watch for sudden throat tightness, hoarse voice, wheezing, swollen tongue/lips, widespread hives, vomiting, or sudden dizziness/collapse.',
        critical: true,
      },
      {
        id: 'alg-2',
        instruction: 'Use prescribed epinephrine auto-injector immediately',
        detail: 'Check if the person carries an EpiPen/auto-injector (check ICE Medical Card). Inject firmly into the outer mid-thigh (works through clothing) and hold for 3–10 seconds per device label.',
        critical: true,
      },
      {
        id: 'alg-3',
        instruction: 'Position safely based on breathing',
        detail: 'If dizzy or faint, lay flat with legs raised. If struggling to breathe, allow them to sit upright leaning slightly forward. Never force them to stand or walk.',
        critical: true,
      },
      {
        id: 'alg-4',
        instruction: 'Prepare a second dose if symptoms persist after 5–15 minutes',
        detail: 'Record the exact time of injection to hand to paramedics. If breathing stops, start CPR immediately.',
      },
    ],
    doNot: [
      'Do not delay epinephrine to give oral antihistamines alone during anaphylaxis.',
      'Do not let a person in anaphylaxis stand up suddenly (risk of sudden blood pressure drop).',
      'Do not skip hospital observation even if symptoms improve—secondary reactions can occur hours later.',
    ],
  },
  {
    id: 'earthquake',
    title: 'Earthquake Safety',
    category: 'Hazard',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from NDMA & Red Cross Disaster Preparedness',
    summary: 'Drop, Cover, Hold On during shaking and immediate post-quake hazard checks.',
    callEmergencyNote: 'Reserve calls for life-threatening injuries; share your offline Plus Code via SMS when networks congest.',
    keywords: ['earthquake', 'quake', 'tremor', 'shaking', 'seismic', 'collapse', 'aftershock'],
    steps: [
      {
        id: 'eq-1',
        instruction: 'DROP onto hands and knees',
        detail: 'Drop immediately before shaking knocks you down so you can crawl safely to cover.',
        critical: true,
      },
      {
        id: 'eq-2',
        instruction: 'COVER head and neck under sturdy shelter',
        detail: 'Crawl beneath a heavy desk or table away from windows and tall furniture. Outdoors, stay clear of buildings, facades, and power lines.',
        critical: true,
      },
      {
        id: 'eq-3',
        instruction: 'HOLD ON until shaking completely stops',
        detail: 'Grip the shelter leg with one hand and protect your head/neck with the other. Stay inside until shaking ceases.',
        critical: true,
      },
      {
        id: 'eq-4',
        instruction: 'Post-shaking check: evacuate damaged buildings and check for gas leaks',
        detail: 'Wear sturdy shoes near broken glass. If smelling gas or hearing hissing, leave immediately without flipping electrical switches. Expect aftershocks.',
      },
    ],
    doNot: [
      'Do not run outdoors during active shaking or stand under modern doorways.',
      'Do not use elevators after an earthquake.',
      'Do not use lighters, matches, or switches if a gas leak is possible.',
    ],
  },
  {
    id: 'fire',
    title: 'Structure Fire & Smoke',
    category: 'Hazard',
    urgency: 'Immediate',
    sourceAttribution: 'Adapted from NDMA & Red Cross Fire Safety',
    summary: 'Immediate smoke-escape protocol, door heat testing, and shelter-in-place fallback if trapped.',
    callEmergencyNote: 'Evacuate first, then call 112 / 101 from a safe outdoor assembly point.',
    keywords: ['fire', 'smoke', 'flames', 'burning', 'evacuate', 'trapped'],
    steps: [
      {
        id: 'fire-1',
        instruction: 'Alert occupants and evacuate immediately',
        detail: 'Shout "FIRE!", trigger nearest pull alarm, leave belongings behind, and close doors behind you to slow smoke and flame spread.',
        critical: true,
      },
      {
        id: 'fire-2',
        instruction: 'Stay low beneath the smoke layer',
        detail: 'Crawl on hands and knees keeping your head 30–60 cm above the floor where air is cleaner and cooler.',
        critical: true,
      },
      {
        id: 'fire-3',
        instruction: 'Test closed doors with the back of your hand before opening',
        detail: 'Check knob and door surface. If hot or smoke seeps through gaps, do not open—take your secondary escape route.',
        critical: true,
      },
      {
        id: 'fire-4',
        instruction: 'If clothing catches fire: Stop, Drop, and Roll',
        detail: 'Cover face with hands, drop flat, and roll repeatedly until flames are smothered.',
      },
      {
        id: 'fire-5',
        instruction: 'If trapped, seal room gaps and signal rescuers',
        detail: 'Close the door, pack wet towels under door cracks, call 112/101 with your floor and room, and signal with your phone strobe at the window.',
      },
    ],
    doNot: [
      'Do not use elevators during a fire.',
      'Do not re-enter a burning building once outside.',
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
 */
export function matchEmergencyIntent(transcript: string): EmergencyVoiceAction {
  const normalized = transcript.toLowerCase().trim();
  if (!normalized) {
    return { type: 'none', confidence: 0 };
  }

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
