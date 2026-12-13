import type { FieldDiagramId, FieldLibraryCategory, FieldTip } from '../types';

export const FIELD_LIBRARY_CATEGORIES: FieldLibraryCategory[] = [
  'Immediate Life-Saving',
  'Medical Checkup & Triage',
  'Trauma & Wounds',
  'Bites, Stings & Toxins',
  'Environmental & Heat/Cold',
  'Water & Sanitation',
  'Shelter & Fire',
  'Navigation & Signaling',
  'Natural Disasters',
  'Grid-Down & Home Prep',
];

export const FIELD_DIAGRAM_PATHS: Record<FieldDiagramId, string> = {
  cpr: '/diagrams/cpr.jpg',
  bleeding: '/diagrams/bleeding.jpg',
  choking: '/diagrams/choking.jpg',
  snakebite: '/diagrams/snakebite.jpg',
  burns: '/diagrams/burns.jpg',
  earthquake: '/diagrams/earthquake.jpg',
};

export const FIELD_LIBRARY_DISCLAIMER =
  'Reference guide adapted from public WHO–ICRC Basic Emergency Care, U.S. Army FM 3-05.70, NDMA, and Red Cross / IFRC materials. 100% deterministic & offline — not affiliated with any government agency. Call 112 in life-threatening emergencies.';

export const FIELD_LIBRARY_TIPS: FieldTip[] = [
  {
    "id": "cpr-adult",
    "title": "Adult & Child CPR",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC / IFRC",
    "summary": "Unresponsive person not breathing normally. Immediate chest compressions preserve brain oxygen until EMS arrives.",
    "steps": [
      {
        "text": "Check scene safety, tap shoulders firmly, shout 'Are you okay?' and check breathing for max 10 seconds.",
        "timerSec": 10,
        "critical": true
      },
      {
        "text": "Call 112 immediately on speakerphone and send someone for an AED if available.",
        "critical": true
      },
      {
        "text": "Place heel of one hand on the center of the chest (lower half of sternum), interlock second hand on top, lock elbows.",
        "critical": true
      },
      {
        "text": "Push hard and fast: 5–6 cm deep at 100–120 compressions/min. Allow full chest recoil after each push.",
        "timerSec": 120,
        "critical": true
      },
      {
        "text": "If trained, give 2 rescue breaths after 30 compressions (head-tilt chin-lift). Otherwise continue Hands-Only CPR without stopping."
      },
      {
        "text": "Swap rescuers every 2 minutes to prevent fatigue. Stop only if person breathes normally or EMS takes over.",
        "timerSec": 120
      }
    ],
    "doNot": [
      "Do NOT delay compressions to search for a wrist pulse.",
      "Do NOT lean on the chest between compressions — let it recoil fully.",
      "Do NOT stop compressions for more than 10 seconds."
    ],
    "keywords": [
      "cpr",
      "cardiac",
      "heart stopped",
      "not breathing",
      "unconscious",
      "compressions"
    ],
    "featuredOrder": 1,
    "diagramId": "cpr",
    "hasCprMetronome": true
  },
  {
    "id": "severe-bleeding",
    "title": "Severe Bleeding & Tourniquet",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC / Stop the Bleed",
    "summary": "Life-threatening arterial or deep limb bleeding can cause fatal shock in under 3 minutes. Direct pressure comes first.",
    "steps": [
      {
        "text": "Expose the wound quickly to see exact bleeding source. Put on gloves or use a plastic barrier if available.",
        "critical": true
      },
      {
        "text": "Apply firm, continuous direct pressure with both hands using clean gauze or cloth directly over the bleeding point.",
        "timerSec": 180,
        "critical": true
      },
      {
        "text": "If cloth soaks through, stack fresh gauze ON TOP and press harder — never lift the first layer.",
        "critical": true
      },
      {
        "text": "For deep junctional wounds (groin/armpit), pack gauze tightly into the wound cavity and hold steady pressure for 3+ min.",
        "timerSec": 180,
        "critical": true
      },
      {
        "text": "If limb bleeding is uncontrolled by direct pressure, apply a tourniquet 5–7 cm above the wound (never over a joint) and tighten until bleeding stops.",
        "critical": true
      },
      {
        "text": "Write the exact tourniquet application time on the strap or patient's forehead and keep patient warm."
      }
    ],
    "doNot": [
      "Do NOT remove soaked bandages — it rips away forming clots.",
      "Do NOT loosen a correctly placed tourniquet in the field.",
      "Do NOT use thin wire or shoelaces as a tourniquet."
    ],
    "keywords": [
      "bleeding",
      "hemorrhage",
      "tourniquet",
      "cut",
      "arterial",
      "blood"
    ],
    "featuredOrder": 2,
    "diagramId": "bleeding"
  },
  {
    "id": "choking-airway",
    "title": "Choking & Airway Obstruction",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "IFRC / Red Cross",
    "summary": "Complete airway blockage: person cannot speak, cough forcefully, or breathe, and clutches their throat.",
    "steps": [
      {
        "text": "Ask 'Are you choking?' If they can cough forcefully, encourage coughing — do not slap their back."
      },
      {
        "text": "If silent or unable to breathe, stand to the side, lean them forward at the waist, and deliver 5 firm back blows between shoulder blades.",
        "critical": true
      },
      {
        "text": "If still blocked, stand behind them, place a fist thumb-side in just above the navel, wrap other hand over it, and give 5 sharp inward-and-upward abdominal thrusts.",
        "critical": true
      },
      {
        "text": "Alternate 5 back blows and 5 abdominal thrusts until the object clears or they lose responsiveness.",
        "critical": true
      },
      {
        "text": "For pregnant or large individuals, perform chest thrusts on the center of the breastbone instead of abdominal thrusts."
      },
      {
        "text": "If the person becomes unresponsive, lower them gently to the floor, call 112, and start CPR immediately (check mouth before breaths).",
        "critical": true
      }
    ],
    "doNot": [
      "Do NOT perform blind finger sweeps in the throat — it pushes objects deeper.",
      "Do NOT give abdominal thrusts to infants under 1 year (use 5 back slaps + 5 chest thrusts)."
    ],
    "keywords": [
      "choking",
      "heimlich",
      "airway",
      "back blows",
      "swallowed",
      "suffocating"
    ],
    "featuredOrder": 3,
    "diagramId": "choking"
  },
  {
    "id": "snakebite-protocol",
    "title": "Snakebite Immobilization",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / NDMA India",
    "summary": "Venom spreads primarily through the lymphatic system via muscle movement. Absolute stillness and rapid hospital antivenom save lives.",
    "steps": [
      {
        "text": "Move away from the snake safely. Do NOT attempt to catch or kill it; note color/pattern only from a safe distance.",
        "critical": true
      },
      {
        "text": "Keep the victim completely calm and still — reassure them to keep heart rate low.",
        "critical": true
      },
      {
        "text": "Remove rings, bangles, watches, and tight clothing from the bitten limb immediately before swelling starts.",
        "critical": true
      },
      {
        "text": "Immobilize the entire bitten limb with a padded splint and keep it at or slightly below heart level.",
        "critical": true
      },
      {
        "text": "Mark the leading edge of swelling/redness with a pen and write the exact bite time."
      },
      {
        "text": "Transport urgently to the nearest hospital stocked with polyvalent Anti-Snake Venom (ASV). Monitor breathing continuously.",
        "critical": true
      }
    ],
    "doNot": [
      "Do NOT cut the wound or try to suck out venom.",
      "Do NOT apply a tight tourniquet — it causes tissue necrosis and sudden venom surge on release.",
      "Do NOT apply ice, herbs, cow dung, or give alcohol/aspirin."
    ],
    "keywords": [
      "snake",
      "snakebite",
      "venom",
      "cobra",
      "viper",
      "krait",
      "bite"
    ],
    "featuredOrder": 4,
    "diagramId": "snakebite"
  },
  {
    "id": "burns-cooling",
    "title": "Thermal & Scald Burns",
    "category": "Trauma & Wounds",
    "severity": "High",
    "sourceBadge": "WHO–ICRC / IFRC",
    "summary": "Immediate cool running water halts deep tissue cooking, reduces pain, and prevents severe scarring.",
    "steps": [
      {
        "text": "Remove the person from the heat source safely. If clothes are on fire: Stop, Drop, and Roll.",
        "critical": true
      },
      {
        "text": "Cool the burn under cool (not icy) gently running tap water for a full 20 continuous minutes.",
        "timerSec": 1200,
        "critical": true
      },
      {
        "text": "Gently remove rings, watches, and non-sticking clothing near the burn before swelling traps them."
      },
      {
        "text": "After 20 minutes of cooling, loosely cover the burn lengthwise with clean plastic cling film or a sterile non-stick dressing."
      },
      {
        "text": "Keep the rest of the body warm to prevent hypothermia, especially in children."
      },
      {
        "text": "Seek emergency care for burns on face, hands, feet, groin, major joints, circumferential burns, or larger than the victim's palm.",
        "critical": true
      }
    ],
    "doNot": [
      "Do NOT apply ice, toothpaste, butter, ghee, oil, turmeric, or raw egg.",
      "Do NOT pop blisters — intact skin is a sterile natural dressing.",
      "Do NOT peel off melted fabric stuck to skin."
    ],
    "keywords": [
      "burn",
      "scald",
      "fire",
      "hot water",
      "blister",
      "steam"
    ],
    "featuredOrder": 5,
    "diagramId": "burns"
  },
  {
    "id": "earthquake-response",
    "title": "Earthquake: Drop, Cover, Hold",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / Ready.gov",
    "summary": "Most earthquake injuries come from falling debris and rushing outside while shaking is active.",
    "steps": [
      {
        "text": "INDOORS: Immediately DROP to hands and knees, take COVER under a sturdy table/desk, and HOLD ON until shaking stops.",
        "timerSec": 60,
        "critical": true
      },
      {
        "text": "Protect your head and neck with your arms; stay away from windows, glass partitions, shelves, and heavy light fixtures.",
        "critical": true
      },
      {
        "text": "OUTDOORS: Move to an open area away from buildings, streetlights, trees, and overhead power lines; drop low.",
        "critical": true
      },
      {
        "text": "IN A VEHICLE: Pull over in a clear spot away from bridges/overpasses/wires, set parking brake, stay inside until shaking ends."
      },
      {
        "text": "After shaking stops, expect aftershocks. Check for gas smells (leave immediately, no switches/flames) and structural cracks.",
        "critical": true
      },
      {
        "text": "Use text messages instead of voice calls to keep cellular networks open; check neighbors and injured persons."
      }
    ],
    "doNot": [
      "Do NOT run outside during active shaking — falling masonry kills at building exits.",
      "Do NOT stand in doorways (modern doorways are no stronger than walls).",
      "Do NOT use elevators after an earthquake."
    ],
    "keywords": [
      "earthquake",
      "tremor",
      "quake",
      "seismic",
      "shaking",
      "aftershock"
    ],
    "featuredOrder": 6,
    "diagramId": "earthquake"
  },
  {
    "id": "heart-attack-stroke",
    "title": "Heart Attack & Stroke (FAST)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC / AHA",
    "summary": "Rapid recognition of chest pain or stroke signs cuts permanent disability and death dramatically.",
    "steps": [
      {
        "text": "HEART ATTACK signs: Crushing/tight chest pressure >5 min, pain spreading to left arm/jaw/back, cold sweat, nausea, shortness of breath.",
        "critical": true
      },
      {
        "text": "Sit the person upright in a calm, supported position (knees bent). Call 112 immediately.",
        "critical": true
      },
      {
        "text": "If conscious, not allergic, and no active bleeding, give 300 mg non-enteric aspirin to chew slowly (if available)."
      },
      {
        "text": "STROKE FAST check: Face drooping on one side? Arm weakness when lifting both? Speech slurred? Time to call 112 immediately.",
        "critical": true
      },
      {
        "text": "Note the exact time symptoms were first seen ('Last Known Well') — hospitals need this for clot-busting therapy.",
        "critical": true
      },
      {
        "text": "Do not give food or water to a suspected stroke patient (swallowing may be impaired). Monitor breathing closely."
      }
    ],
    "doNot": [
      "Do NOT let a suspected heart attack patient walk or drive themselves to the hospital.",
      "Do NOT give aspirin to a suspected stroke patient (it can worsen a brain bleed)."
    ],
    "keywords": [
      "heart attack",
      "chest pain",
      "stroke",
      "fast",
      "paralysis",
      "slurred speech"
    ],
    "featuredOrder": 7
  },
  {
    "id": "water-purification",
    "title": "Emergency Water Purification",
    "category": "Water & Sanitation",
    "severity": "High",
    "sourceBadge": "WHO / FM 3-05.70",
    "summary": "Unsafe water causes rapid dehydration from diarrheal illness. Always clarify muddy water before disinfecting.",
    "steps": [
      {
        "text": "Pre-filter turbid water through folded clean cotton cloth, coffee filter, or improvised sand/charcoal/gravel funnel."
      },
      {
        "text": "BOILING (Gold Standard): Bring clear water to a full rolling boil for 1 full minute (3 minutes above 2,000 m elevation).",
        "timerSec": 60,
        "critical": true
      },
      {
        "text": "CHLORINE BLEACH (Unscented 5–6% NaOCl): Add 2 drops per 1 liter of clear water (4 drops if cloudy), stir, wait 30 minutes.",
        "timerSec": 1800
      },
      {
        "text": "SODIS (Solar Disinfection): Fill clear PET bottles with clear water, lay flat in full sun for 6 hours (2 days if cloudy)."
      },
      {
        "text": "Store disinfected water in clean, covered narrow-mouth containers and aerate boiled water by pouring between clean vessels."
      }
    ],
    "doNot": [
      "Do NOT use scented, color-safe, or thickened gel bleach.",
      "Do NOT drink seawater, urine, or chemical-contaminated runoff.",
      "Do NOT rely on boiling alone to remove heavy metals or industrial fuel."
    ],
    "keywords": [
      "water",
      "boil",
      "purify",
      "bleach",
      "sodis",
      "filter",
      "hydration"
    ],
    "featuredOrder": 8
  },
  {
    "id": "recovery-position",
    "title": "Recovery Position (Unconscious Breathing)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "IFRC / WHO–ICRC",
    "summary": "Keeps the airway open and prevents choking on vomit or tongue collapse in an unconscious person who is breathing normally.",
    "steps": [
      {
        "text": "Kneel beside the person and straighten both legs.",
        "critical": true
      },
      {
        "text": "Place their near arm at a right angle to the body, palm up."
      },
      {
        "text": "Bring their far hand across to rest against their near cheek."
      },
      {
        "text": "Bend their far knee upright and roll them gently toward you onto their side."
      },
      {
        "text": "Tilt head slightly back so airway stays open; check breathing every 2 minutes."
      }
    ],
    "doNot": [
      "Do NOT place in recovery position if major spinal trauma is suspected unless vomiting threatens airway."
    ],
    "keywords": [
      "unconscious",
      "fainted",
      "recovery",
      "side",
      "breathing"
    ]
  },
  {
    "id": "infant-cpr",
    "title": "Infant CPR (Under 1 Year)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "IFRC / AHA",
    "summary": "Gentle two-finger or two-thumb chest compressions adapted for fragile infant anatomy.",
    "steps": [
      {
        "text": "Tap the bottom of the infant's foot and shout; check breathing for max 10 seconds.",
        "critical": true
      },
      {
        "text": "Place 2 fingers (or 2 thumbs encircling chest) just below the nipple line."
      },
      {
        "text": "Compress ~4 cm deep (1/3 chest depth) at 100–120/min."
      },
      {
        "text": "After 30 compressions, seal mouth over infant's nose and mouth and give 2 gentle puffs."
      },
      {
        "text": "Call 112 after 2 minutes if alone and phone not in reach; continue until help arrives."
      }
    ],
    "doNot": [
      "Do NOT tilt an infant's head far back — keep neck in neutral sniffing position.",
      "Do NOT use full-hand adult force."
    ],
    "keywords": [
      "infant",
      "baby",
      "cpr",
      "newborn"
    ]
  },
  {
    "id": "anaphylaxis-shock",
    "title": "Severe Allergic Reaction (Anaphylaxis)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / Red Cross",
    "summary": "Rapidly fatal airway swelling and blood pressure drop triggered by food, stings, or medication.",
    "steps": [
      {
        "text": "Look for hives, lip/tongue swelling, wheezing, hoarse voice, or dizziness.",
        "critical": true
      },
      {
        "text": "Call 112 immediately and inject epinephrine (EpiPen) into outer mid-thigh through clothing if available."
      },
      {
        "text": "Lay patient flat with legs elevated (or sit upright if breathing is severely labored)."
      },
      {
        "text": "If symptoms do not improve in 5–15 minutes and a second auto-injector is available, administer it."
      },
      {
        "text": "Be ready to start CPR if breathing stops."
      }
    ],
    "doNot": [
      "Do NOT make the patient stand or walk suddenly (can trigger fatal blood pressure collapse).",
      "Do NOT rely solely on oral antihistamines for severe airway swelling."
    ],
    "keywords": [
      "allergy",
      "anaphylaxis",
      "epipen",
      "swelling",
      "hives",
      "wheezing"
    ]
  },
  {
    "id": "drowning-rescue",
    "title": "Near-Drowning & Water Rescue",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "IFRC / WHO",
    "summary": "Oxygen deprivation is the primary killer in drowning. Rescue breaths are prioritized.",
    "steps": [
      {
        "text": "Reach or throw a flotation aid first — do not enter dangerous water without training/flotation.",
        "critical": true
      },
      {
        "text": "Once on firm ground, check responsiveness and breathing for 10 seconds."
      },
      {
        "text": "If not breathing, give 5 initial rescue breaths before starting 30:2 CPR."
      },
      {
        "text": "Expect water/froth from mouth; roll briefly to clear if blocking airway, then resume CPR."
      },
      {
        "text": "Every near-drowning survivor must go to hospital for delayed pulmonary edema monitoring."
      }
    ],
    "doNot": [
      "Do NOT waste time trying to drain water from the lungs using abdominal thrusts."
    ],
    "keywords": [
      "drowning",
      "water",
      "pool",
      "river",
      "submersion"
    ]
  },
  {
    "id": "seizure-care",
    "title": "Active Seizure First Aid",
    "category": "Immediate Life-Saving",
    "severity": "High",
    "sourceBadge": "WHO–ICRC / IFRC",
    "summary": "Protect the head from injury while the seizure runs its course; most stop within 2–3 minutes.",
    "steps": [
      {
        "text": "Note the exact start time of the seizure."
      },
      {
        "text": "Clear hard or sharp objects away and cushion their head with a folded jacket."
      },
      {
        "text": "Loosen tight neckwear and roll gently onto their side once jerking slows."
      },
      {
        "text": "Call 112 if seizure lasts >5 minutes, repeats back-to-back, or happens in water/pregnancy."
      },
      {
        "text": "Stay calmly with them until full awareness returns."
      }
    ],
    "doNot": [
      "Do NOT put anything (spoons, fingers, cloth) into their mouth.",
      "Do NOT hold down or restrain their limbs."
    ],
    "keywords": [
      "seizure",
      "epilepsy",
      "convulsion",
      "fits"
    ]
  },
  {
    "id": "hypoglycemia-low-sugar",
    "title": "Severe Low Blood Sugar (Diabetic)",
    "category": "Immediate Life-Saving",
    "severity": "High",
    "sourceBadge": "IFRC / Red Cross",
    "summary": "Shaking, cold sweat, confusion, or sudden irritability in a diabetic indicates dangerously low glucose.",
    "steps": [
      {
        "text": "If awake and able to swallow, immediately give 15–20g fast sugar (3 glucose tablets, 150ml fruit juice, or 1 tbsp sugar/honey)."
      },
      {
        "text": "Wait 15 minutes and recheck symptoms or blood glucose."
      },
      {
        "text": "Repeat 15g sugar if still shaky or below 70 mg/dL."
      },
      {
        "text": "Once recovered, give a complex carb snack (biscuits/sandwich)."
      },
      {
        "text": "If drowsy or unconscious, place in recovery position and call 112 immediately."
      }
    ],
    "doNot": [
      "Do NOT pour liquids into an unconscious or severely drowsy person's mouth."
    ],
    "keywords": [
      "diabetes",
      "sugar",
      "hypoglycemia",
      "insulin",
      "shaky"
    ]
  },
  {
    "id": "asthma-attack",
    "title": "Severe Asthma Attack",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / IFRC",
    "summary": "Tight chest, audible wheezing, inability to finish full sentences in one breath.",
    "steps": [
      {
        "text": "Help the person sit upright leaning slightly forward; keep them calm.",
        "critical": true
      },
      {
        "text": "Assist with their reliever inhaler (salbutamol/albuterol): 1 puff via spacer every 30–60 seconds up to 10 puffs if needed."
      },
      {
        "text": "Call 112 immediately if no relief after inhaler, lips turn bluish, or they become exhausted."
      },
      {
        "text": "Loosen tight collar/belt and move away from smoke, dust, or triggers."
      }
    ],
    "doNot": [
      "Do NOT lay an asthma patient flat on their back.",
      "Do NOT give sedatives."
    ],
    "keywords": [
      "asthma",
      "inhaler",
      "wheezing",
      "breathing",
      "shortness"
    ]
  },
  {
    "id": "electrocution-rescue",
    "title": "Electrical Shock & High Voltage",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / NDMA",
    "summary": "Live current causes cardiac arrest and deep internal burns; scene safety prevents a second casualty.",
    "steps": [
      {
        "text": "NEVER touch the victim until the power source is switched off at the breaker/main switch.",
        "critical": true
      },
      {
        "text": "For high-voltage downed lines, stay at least 10 meters back and call emergency power/112."
      },
      {
        "text": "For low-voltage home shock where breaker is inaccessible, separate using dry wood/plastic pole while standing on dry insulated surface."
      },
      {
        "text": "Check breathing immediately; begin CPR if unresponsive and not breathing."
      },
      {
        "text": "Treat both entry and exit burn wounds and seek hospital ECG monitoring."
      }
    ],
    "doNot": [
      "Do NOT touch victim with bare hands or wet objects while circuit is live."
    ],
    "keywords": [
      "electric",
      "shock",
      "electrocution",
      "wire",
      "voltage"
    ]
  },
  {
    "id": "shock-circulation",
    "title": "Circulatory Shock Management",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Pale clammy skin, rapid weak pulse, fast breathing, anxiety, or confusion after trauma or fluid loss.",
    "steps": [
      {
        "text": "Treat the obvious cause first (stop any active bleeding).",
        "critical": true
      },
      {
        "text": "Lay the person flat on a blanket/insulating layer to conserve body heat."
      },
      {
        "text": "Elevate legs ~30 cm ONLY if no head, neck, spine, pelvis, or leg fracture is suspected."
      },
      {
        "text": "Cover with a jacket/foil blanket to prevent hypothermia."
      },
      {
        "text": "Call 112 and monitor pulse and breathing every 5 minutes."
      }
    ],
    "doNot": [
      "Do NOT give food, water, or alcohol to a person in shock."
    ],
    "keywords": [
      "shock",
      "pale",
      "clammy",
      "weak pulse",
      "faint"
    ]
  },
  {
    "id": "fainting-syncope",
    "title": "Fainting (Syncope)",
    "category": "Immediate Life-Saving",
    "severity": "Standard",
    "sourceBadge": "IFRC",
    "summary": "Brief loss of consciousness caused by temporary drop in blood flow to the brain.",
    "steps": [
      {
        "text": "Lay the person flat on their back and raise legs 20–30 cm."
      },
      {
        "text": "Loosen tight collars/belts and ensure fresh cool air."
      },
      {
        "text": "If they do not wake within 1 minute, check airway/breathing and call 112."
      },
      {
        "text": "After waking, keep them lying down for 5–10 minutes before sitting up slowly."
      }
    ],
    "doNot": [
      "Do NOT splash ice water or slap their face.",
      "Do NOT force them to stand immediately."
    ],
    "keywords": [
      "faint",
      "syncope",
      "dizzy",
      "passed out"
    ]
  },
  {
    "id": "aed-defibrillator",
    "title": "Using an Automated External Defibrillator (AED)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "AHA / IFRC",
    "summary": "An AED analyzes heart rhythm automatically and delivers a shock only if needed.",
    "steps": [
      {
        "text": "Power on the AED immediately and follow voice prompts.",
        "critical": true
      },
      {
        "text": "Bare and dry the chest; shave heavy chest hair only if pads won't stick."
      },
      {
        "text": "Place one pad upper-right chest (below collarbone), one pad lower-left side (below armpit)."
      },
      {
        "text": "Shout 'CLEAR!' and ensure nobody touches the patient during analysis and shock."
      },
      {
        "text": "Resume chest compressions immediately after shock or 'No shock advised'."
      }
    ],
    "doNot": [
      "Do NOT place pads directly over a pacemaker lump or medication patch."
    ],
    "keywords": [
      "aed",
      "defibrillator",
      "shock",
      "cardiac"
    ]
  },
  {
    "id": "opioid-overdose",
    "title": "Suspected Opioid Overdose",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO / Red Cross",
    "summary": "Pinpoint pupils, slow/gasping breathing, blue lips, unresponsive to loud voice or sternal rub.",
    "steps": [
      {
        "text": "Call 112 immediately.",
        "critical": true
      },
      {
        "text": "Administer Naloxone (Narcan) nasal spray or injection if available."
      },
      {
        "text": "Begin rescue breathing or full CPR if breathing is absent or gasping."
      },
      {
        "text": "If no response in 2–3 minutes, give a second Naloxone dose."
      },
      {
        "text": "Place in recovery position once breathing resumes and watch for re-sedation."
      }
    ],
    "doNot": [
      "Do NOT leave the person alone to 'sleep it off'."
    ],
    "keywords": [
      "overdose",
      "naloxone",
      "narcan",
      "pinpoint pupils"
    ]
  },
  {
    "id": "carbon-monoxide-poisoning",
    "title": "Carbon Monoxide (CO) Exposure",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "Ready.gov / WHO",
    "summary": "Odorless, colorless gas from generators, stoves, or exhaust causing headache, dizziness, nausea, and collapse.",
    "steps": [
      {
        "text": "Move all people immediately into fresh outdoor air.",
        "critical": true
      },
      {
        "text": "Call 112 even if symptoms seem mild — high-flow oxygen is needed."
      },
      {
        "text": "Shut off generator/engine only if safe to do so without re-entering thick fumes."
      },
      {
        "text": "Start CPR if an exposed victim is not breathing."
      }
    ],
    "doNot": [
      "Do NOT run generators, charcoal grills, or camp stoves inside homes, garages, or tents."
    ],
    "keywords": [
      "carbon monoxide",
      "co",
      "generator",
      "fumes",
      "gas"
    ]
  },
  {
    "id": "chest-trauma-sucking",
    "title": "Open Chest Wound (Sucking Chest)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC / TCCC",
    "summary": "Penetrating chest injury producing bubbling blood or air sound can collapse the lung.",
    "steps": [
      {
        "text": "Call 112 immediately.",
        "critical": true
      },
      {
        "text": "Cover the wound with a vented chest seal or a clean plastic sheet taped on 3 sides (leaving bottom edge open as a flutter valve)."
      },
      {
        "text": "Position conscious patient leaning slightly toward the injured side."
      },
      {
        "text": "Monitor for worsening breathlessness — if trapped air builds, briefly lift one corner of seal."
      }
    ],
    "doNot": [
      "Do NOT pack gauze deep inside the chest cavity.",
      "Do NOT pull out an impaled knife or rod."
    ],
    "keywords": [
      "chest wound",
      "puncture",
      "pneumothorax",
      "lung"
    ]
  },
  {
    "id": "spinal-precaution",
    "title": "Suspected Neck or Spine Injury",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "High-speed crashes, falls from height, or diving accidents risk spinal cord damage.",
    "steps": [
      {
        "text": "Tell the conscious victim not to move their head or neck.",
        "critical": true
      },
      {
        "text": "Kneel behind their head and gently hold both sides of the head in neutral inline alignment."
      },
      {
        "text": "Keep airway open with jaw-thrust (not head tilt) if trained."
      },
      {
        "text": "Wait for trained EMS extraction unless fire/flood forces immediate emergency drag along body axis."
      }
    ],
    "doNot": [
      "Do NOT twist, sit up, or remove a motorcycle helmet unless airway is blocked."
    ],
    "keywords": [
      "spine",
      "neck",
      "back injury",
      "fall",
      "crash"
    ]
  },
  {
    "id": "child-choking-infant",
    "title": "Infant Choking (Under 1 Year)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "IFRC / Red Cross",
    "summary": "Silent cough, blue color, or inability to cry in a baby under 12 months.",
    "steps": [
      {
        "text": "Support infant face-down along your forearm with head lower than chest, supporting jaw (not neck).",
        "critical": true
      },
      {
        "text": "Give 5 firm back slaps between the shoulder blades with heel of hand."
      },
      {
        "text": "Turn infant face-up on your other forearm, supporting head."
      },
      {
        "text": "Give 5 two-finger chest thrusts in the center of the chest."
      },
      {
        "text": "Repeat 5 slaps + 5 thrusts until object clears or infant goes limp (then start infant CPR)."
      }
    ],
    "doNot": [
      "Do NOT give abdominal thrusts to an infant.",
      "Do NOT hold infant upside down by feet."
    ],
    "keywords": [
      "baby choking",
      "infant choking",
      "airway"
    ]
  },
  {
    "id": "cyanosis-hypoxia",
    "title": "Recognizing Silent Hypoxia / Cyanosis",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Bluish/gray lips, nailbeds, or tongue indicate critically low blood oxygen.",
    "steps": [
      {
        "text": "Check airway immediately for obstruction or secretions.",
        "critical": true
      },
      {
        "text": "Sit patient upright to maximize lung expansion."
      },
      {
        "text": "Loosen tight clothing and move to fresh ventilated air."
      },
      {
        "text": "Call 112 for emergency oxygen and prepare for CPR if consciousness drops."
      }
    ],
    "doNot": [
      "Do NOT ignore bluish lips even if the person says they feel 'fine'."
    ],
    "keywords": [
      "blue lips",
      "oxygen",
      "hypoxia",
      "cyanosis"
    ]
  },
  {
    "id": "emergency-childbirth",
    "title": "Unplanned Emergency Childbirth",
    "category": "Immediate Life-Saving",
    "severity": "High",
    "sourceBadge": "WHO–ICRC / Red Cross",
    "summary": "When contractions are <2 minutes apart and crowning is visible before hospital arrival.",
    "steps": [
      {
        "text": "Call 112 immediately and keep mother calm, semi-reclined, with clean towels underneath."
      },
      {
        "text": "Wash hands thoroughly; support the baby's head gently as it emerges — never pull."
      },
      {
        "text": "Check if cord is looped loosely around neck; gently slip over head if loose."
      },
      {
        "text": "Dry the newborn vigorously with a warm clean cloth and place skin-to-skin on mother's chest immediately."
      },
      {
        "text": "Tie cord tightly in two places (15 cm and 20 cm from baby) only if EMS is hours away; never pull the placenta."
      }
    ],
    "doNot": [
      "Do NOT pull on the baby or umbilical cord.",
      "Do NOT wash off the white protective vernix immediately — keep baby warm."
    ],
    "keywords": [
      "birth",
      "labor",
      "delivery",
      "baby",
      "pregnant"
    ]
  },
  {
    "id": "abcde-primary-survey",
    "title": "ABCDE Primary Triage Sequence",
    "category": "Medical Checkup & Triage",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Universal 60-second order to find and fix what kills fastest before checking minor injuries.",
    "steps": [
      {
        "text": "A – Airway: Can they speak clearly? Check for obstruction, swelling, or blood; protect C-spine.",
        "critical": true
      },
      {
        "text": "B – Breathing: Count breaths/min (normal adult 12–20), look for symmetrical chest rise and wheeze."
      },
      {
        "text": "C – Circulation: Check radial pulse, skin warmth/color, capillary refill (<2 sec), and stop severe bleeding."
      },
      {
        "text": "D – Disability: Score AVPU (Alert, Voice, Pain, Unresponsive) and check pupil equality & blood glucose."
      },
      {
        "text": "E – Exposure: Check whole body for hidden wounds/rashes/burns while preventing hypothermia."
      }
    ],
    "doNot": [
      "Do NOT jump to splinting a broken wrist before verifying Airway, Breathing, and Bleeding."
    ],
    "keywords": [
      "abcde",
      "triage",
      "primary survey",
      "checkup"
    ]
  },
  {
    "id": "sample-history",
    "title": "SAMPLE Medical History Interview",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Structured 6-question handover checklist that gives paramedics/doctors everything they need.",
    "steps": [
      {
        "text": "S – Signs & Symptoms: What hurts, when did it start, and what makes it better/worse?"
      },
      {
        "text": "A – Allergies: Medications, foods, latex, insect stings."
      },
      {
        "text": "M – Medications: Prescription, over-the-counter, herbal, and missed doses."
      },
      {
        "text": "P – Past Medical History: Diabetes, asthma, heart disease, surgeries, pregnancy."
      },
      {
        "text": "L – Last Oral Intake: Last food or drink and exact time."
      },
      {
        "text": "E – Events Leading Up: What were they doing right before symptoms began?"
      }
    ],
    "doNot": [
      "Do NOT delay emergency life-saving treatment just to finish asking questions."
    ],
    "keywords": [
      "sample",
      "history",
      "handover",
      "interview"
    ]
  },
  {
    "id": "vital-signs-adult",
    "title": "Normal Adult Vital Signs Reference",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Baseline adult ranges to spot early deterioration before collapse.",
    "steps": [
      {
        "text": "Heart Rate (Pulse): 60–100 beats/min at rest (>120 or <50 is a red flag)."
      },
      {
        "text": "Respiratory Rate: 12–20 breaths/min (>24 or <10 is a red flag)."
      },
      {
        "text": "Body Temperature: 36.5–37.5°C (97.7–99.5°F); >38°C is fever, <35°C is hypothermia."
      },
      {
        "text": "Capillary Refill: Press fingernail 5 seconds; pink color should return in <2 seconds."
      },
      {
        "text": "Alertness: Fully oriented to person, place, and time."
      }
    ],
    "doNot": [
      "Do NOT rely on a single normal reading — recheck vitals every 15 minutes in sick patients."
    ],
    "keywords": [
      "vitals",
      "pulse",
      "breathing rate",
      "temperature",
      "normal"
    ]
  },
  {
    "id": "vital-signs-pediatric",
    "title": "Pediatric Vital Signs by Age",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Children breathe faster and have higher heart rates than adults; low numbers are late danger signs.",
    "steps": [
      {
        "text": "Infant (<1 yr): Pulse 100–160/min, Breaths 30–60/min."
      },
      {
        "text": "Toddler (1–3 yrs): Pulse 90–150/min, Breaths 24–40/min."
      },
      {
        "text": "Child (4–12 yrs): Pulse 70–120/min, Breaths 18–30/min."
      },
      {
        "text": "Red flags in children: chest wall indrawing, nasal flaring, grunting, or inconsolable lethargy."
      }
    ],
    "doNot": [
      "Do NOT wait for a child's blood pressure to drop — children compensate until sudden collapse."
    ],
    "keywords": [
      "pediatric",
      "child vitals",
      "infant pulse",
      "breathing"
    ]
  },
  {
    "id": "pulse-check-technique",
    "title": "How to Measure Pulse Accurately",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "IFRC / WHO",
    "summary": "Count heart rate and feel rhythm strength without equipment.",
    "steps": [
      {
        "text": "Use index and middle fingers (never your thumb, which has its own pulse)."
      },
      {
        "text": "Radial pulse: Press gently on the thumb-side of the inner wrist."
      },
      {
        "text": "Carotid pulse (if wrist absent): Slide 2 fingers gently into the groove beside the windpipe on one side only."
      },
      {
        "text": "Count beats for 30 seconds and multiply by 2 (or full 60 seconds if irregular)."
      }
    ],
    "doNot": [
      "Do NOT press both sides of the neck simultaneously."
    ],
    "keywords": [
      "pulse",
      "heart rate",
      "wrist",
      "carotid"
    ]
  },
  {
    "id": "avpu-consciousness",
    "title": "AVPU Consciousness Scale",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Rapid neurological check for head injury, stroke, poisoning, or shock.",
    "steps": [
      {
        "text": "A (Alert): Eyes open spontaneously, speaks coherently, knows where they are."
      },
      {
        "text": "V (Voice): Responds only when you speak loudly or call their name."
      },
      {
        "text": "P (Pain): Responds only to a gentle trapezius shoulder pinch."
      },
      {
        "text": "U (Unresponsive): No eye, voice, or motor response — treat as airway emergency (Call 112)."
      }
    ],
    "doNot": [
      "Do NOT assume a 'P' or 'U' score is just sleep or intoxication."
    ],
    "keywords": [
      "avpu",
      "consciousness",
      "alert",
      "neuro"
    ]
  },
  {
    "id": "dehydration-assessment",
    "title": "Checking Dehydration Severity",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "WHO–ICRC / Hesperian",
    "summary": "Especially critical during diarrhea, vomiting, fever, or extreme heat.",
    "steps": [
      {
        "text": "Mild: Thirsty, dry lips, darker yellow urine — give ORS sips steadily."
      },
      {
        "text": "Moderate: Sunken eyes, very dry tongue, rapid pulse, skin pinch on abdomen snaps back slowly (>2 sec)."
      },
      {
        "text": "Severe: Lethargy/confusion, unable to drink, no urine for >8 hours, rapid weak pulse — emergency IV fluids needed."
      }
    ],
    "doNot": [
      "Do NOT give sugary sodas or undiluted fruit juice for diarrhea dehydration."
    ],
    "keywords": [
      "dehydration",
      "thirst",
      "urine",
      "skin pinch",
      "ors"
    ]
  },
  {
    "id": "fever-triage",
    "title": "Fever Assessment & Red Flags",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "WHO / Hesperian",
    "summary": "Fever is a symptom; watch for danger signs of meningitis, sepsis, dengue, or heatstroke.",
    "steps": [
      {
        "text": "Measure temperature under tongue or armpit; keep patient in light cotton clothing."
      },
      {
        "text": "Encourage frequent small sips of water or ORS."
      },
      {
        "text": "Seek urgent medical care if fever >39.5°C, lasts >3 days, or occurs in an infant under 3 months."
      },
      {
        "text": "RED FLAGS (Call 112): Stiff neck, non-blanching purple rash, confusion, breathing difficulty, or persistent vomiting."
      }
    ],
    "doNot": [
      "Do NOT sponge with ice water or rubbing alcohol — shivering raises core temperature."
    ],
    "keywords": [
      "fever",
      "temperature",
      "meningitis",
      "dengue",
      "sepsis"
    ]
  },
  {
    "id": "sepsis-warning-signs",
    "title": "Spotting Sepsis Early",
    "category": "Medical Checkup & Triage",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC",
    "summary": "Life-threatening organ response to infection; early antibiotics are critical.",
    "steps": [
      {
        "text": "Watch for recent infection/wound PLUS: slurred speech/confusion, extreme shivering or muscle pain, no urine all day, severe breathlessness, or mottled/ashen skin.",
        "critical": true
      },
      {
        "text": "Check heart rate (>100) and breathing (>22/min)."
      },
      {
        "text": "Transport urgently to hospital and report suspected sepsis."
      }
    ],
    "doNot": [
      "Do NOT wait until morning if a feverish patient becomes confused or breathless."
    ],
    "keywords": [
      "sepsis",
      "infection",
      "chills",
      "confusion"
    ]
  },
  {
    "id": "concussion-red-flags",
    "title": "Head Injury & Concussion Check",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "IFRC / WHO",
    "summary": "Monitor anyone who struck their head for 24–48 hours for delayed brain bleeding.",
    "steps": [
      {
        "text": "Check for headache, dizziness, nausea, blurred vision, memory gaps, or sensitivity to light."
      },
      {
        "text": "CALL 112 IMMEDIATELY for: worsening severe headache, repeated vomiting, unequal pupils, slurred speech, clear fluid/blood from ear or nose, or drowsiness."
      },
      {
        "text": "Rest physically and mentally; avoid screens and alcohol."
      }
    ],
    "doNot": [
      "Do NOT give aspirin or ibuprofen in the first 24 hours after a head injury (bleeding risk)."
    ],
    "keywords": [
      "concussion",
      "head injury",
      "pupils",
      "headache"
    ]
  },
  {
    "id": "abdominal-pain-triage",
    "title": "Acute Abdominal Pain Red Flags",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "WHO–ICRC / Hesperian",
    "summary": "Distinguish mild indigestion from surgical emergencies like appendicitis or ectopic pregnancy.",
    "steps": [
      {
        "text": "Note pain location (lower right = appendicitis risk; upper right = gallbladder; sudden tearing = vascular)."
      },
      {
        "text": "RED FLAGS: Rigid board-like belly, pain worse on coughing/bumping, high fever, bloody vomit/stool, fainting, or possible pregnancy."
      },
      {
        "text": "Keep patient resting and give nothing by mouth (NPO) if surgical red flags are present."
      }
    ],
    "doNot": [
      "Do NOT give laxatives or strong painkillers before a surgical cause is ruled out."
    ],
    "keywords": [
      "stomach",
      "abdomen",
      "appendicitis",
      "belly pain"
    ]
  },
  {
    "id": "chest-pain-differentiation",
    "title": "Evaluating Chest Pain Safely",
    "category": "Medical Checkup & Triage",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Always treat unexplained chest pressure as cardiac until proven otherwise.",
    "steps": [
      {
        "text": "Ask OPQRST: Onset, Provocation (exertion?), Quality (pressure/squeezing?), Radiation (jaw/arm?), Severity (1–10), Time.",
        "critical": true
      },
      {
        "text": "Check for sweating, nausea, shortness of breath, or lightheadedness."
      },
      {
        "text": "Any high-risk pain requires immediate 112 call and seated rest."
      }
    ],
    "doNot": [
      "Do NOT dismiss chest pain in diabetics, women, or older adults — symptoms can be atypical."
    ],
    "keywords": [
      "chest pain",
      "opqrst",
      "angina",
      "cardiac"
    ]
  },
  {
    "id": "blood-pressure-crisis",
    "title": "Hypertensive Crisis Recognition",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "WHO / AHA",
    "summary": "Dangerously high blood pressure (>180/120 mmHg) with organ symptoms needs emergency care.",
    "steps": [
      {
        "text": "Rest quietly seated for 5 minutes and recheck cuff reading."
      },
      {
        "text": "Call 112 immediately if >180/120 WITH chest pain, shortness of breath, vision changes, numbness, or severe headache."
      },
      {
        "text": "If >180/120 without symptoms, contact a doctor promptly and never double up missed pills without guidance."
      }
    ],
    "doNot": [
      "Do NOT try to crash blood pressure rapidly with unprescribed extra doses."
    ],
    "keywords": [
      "blood pressure",
      "hypertension",
      "bp",
      "headache"
    ]
  },
  {
    "id": "mass-casualty-start",
    "title": "START Multi-Casualty Triage",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "NDMA / FEMA",
    "summary": "When multiple people are injured and rescuers are outnumbered, sort quickly to save the most lives.",
    "steps": [
      {
        "text": "GREEN (Minor): Anyone who can walk to a designated safe area."
      },
      {
        "text": "RED (Immediate): Not breathing until airway repositioned, breathing >30/min, no radial pulse, or cannot follow simple commands."
      },
      {
        "text": "YELLOW (Delayed): Serious injuries (fractures/burns) with normal breathing, pulse, and alertness."
      },
      {
        "text": "BLACK (Expectant): Not breathing even after opening airway."
      }
    ],
    "doNot": [
      "Do NOT spend 10 minutes on one minor cut while someone nearby is bleeding out."
    ],
    "keywords": [
      "triage",
      "mass casualty",
      "start",
      "disaster"
    ]
  },
  {
    "id": "meningitis-glass-test",
    "title": "Meningitis Rash & Stiff Neck Check",
    "category": "Medical Checkup & Triage",
    "severity": "Critical",
    "sourceBadge": "WHO / Red Cross",
    "summary": "Bacterial meningitis can become fatal within hours.",
    "steps": [
      {
        "text": "Check for high fever, severe headache, stiff neck (chin cannot touch chest), light sensitivity, and confusion.",
        "critical": true
      },
      {
        "text": "Press a clear drinking glass firmly against any purple/red spots — if spots do NOT fade under pressure, call 112 immediately."
      }
    ],
    "doNot": [
      "Do NOT wait for a rash to appear before seeking emergency care for fever + stiff neck."
    ],
    "keywords": [
      "meningitis",
      "rash",
      "stiff neck",
      "glass test"
    ]
  },
  {
    "id": "eye-red-flags",
    "title": "Emergency Eye Symptoms",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "WHO–ICRC",
    "summary": "Sudden vision loss or chemical splash requires rapid action to save sight.",
    "steps": [
      {
        "text": "RED FLAGS: Sudden painless vision loss, curtain over vision, severe eye pain with halos around lights, or penetrating object."
      },
      {
        "text": "For chemical splash, flush immediately with clean water for 20 minutes before anything else."
      },
      {
        "text": "Shield an injured eye with a rigid paper cup without pressing on the eyeball."
      }
    ],
    "doNot": [
      "Do NOT rub the eye or apply steroid/home drops to an undiagnosed eye injury."
    ],
    "keywords": [
      "eye",
      "vision loss",
      "chemical eye",
      "blindness"
    ]
  },
  {
    "id": "mental-health-grounding",
    "title": "Acute Panic & Trauma Grounding (5-4-3-2-1)",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "WHO Psychological First Aid",
    "summary": "Calms hyperventilation and acute panic during crises without medication.",
    "steps": [
      {
        "text": "Speak slowly in a low, calm voice; move to a quieter spot if safe."
      },
      {
        "text": "Guide paced breathing: inhale 4 sec, hold 2 sec, exhale slowly 6 sec."
      },
      {
        "text": "Run 5-4-3-2-1: name 5 things seen, 4 felt, 3 heard, 2 smelled, 1 tasted."
      },
      {
        "text": "Offer water and confirm immediate physical safety."
      }
    ],
    "doNot": [
      "Do NOT have a panicking person breathe into a paper bag (can dangerously lower oxygen)."
    ],
    "keywords": [
      "panic",
      "anxiety",
      "hyperventilating",
      "grounding",
      "pfa"
    ]
  },
  {
    "id": "dengue-warning-signs",
    "title": "Dengue Fever Warning Signs",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "WHO / NDMA India",
    "summary": "Critical phase often starts right as fever drops (days 3–7).",
    "steps": [
      {
        "text": "Monitor for severe abdominal pain, persistent vomiting, bleeding gums/nose, rapid breathing, or extreme fatigue."
      },
      {
        "text": "Maintain steady oral hydration (ORS, coconut water, soups)."
      },
      {
        "text": "Use paracetamol ONLY for fever/pain; get platelet/hematocrit check if fever >2 days."
      }
    ],
    "doNot": [
      "Do NOT take ibuprofen, aspirin, or diclofenac in suspected dengue — severe bleeding risk."
    ],
    "keywords": [
      "dengue",
      "platelets",
      "mosquito",
      "fever"
    ]
  },
  {
    "id": "diarrhea-ors-mix",
    "title": "Homemade WHO Oral Rehydration Solution (ORS)",
    "category": "Medical Checkup & Triage",
    "severity": "High",
    "sourceBadge": "WHO / Hesperian",
    "summary": "Exact ratio replaces lost water and electrolytes safely when commercial ORS packets are unavailable.",
    "steps": [
      {
        "text": "Wash hands and clean a 1-liter vessel thoroughly."
      },
      {
        "text": "Pour 1 liter of clean, safe (boiled & cooled) drinking water."
      },
      {
        "text": "Add 1/2 level teaspoon of salt and 6 level teaspoons of sugar; stir until fully dissolved."
      },
      {
        "text": "Taste it — it should be no saltier than tears."
      },
      {
        "text": "Give frequent small sips (every 5 minutes) and discard unused mix after 24 hours."
      }
    ],
    "doNot": [
      "Do NOT add extra salt — excess salt worsens dehydration and can be dangerous for children."
    ],
    "keywords": [
      "ors",
      "rehydration",
      "diarrhea",
      "salt sugar",
      "electrolytes"
    ]
  },
  {
    "id": "handover-mist",
    "title": "EMS Handover Script (MIST)",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Give responders a crisp 20-second report so treatment starts immediately.",
    "steps": [
      {
        "text": "M – Mechanism: What happened (fall, bite, crash, medical onset time)."
      },
      {
        "text": "I – Injuries / Illness found during checkup."
      },
      {
        "text": "S – Signs: Pulse, breathing rate, AVPU alertness, bleeding status."
      },
      {
        "text": "T – Treatments already given (tourniquet time, EpiPen, aspirin, cooling duration)."
      }
    ],
    "doNot": [
      "Do NOT omit exact times of medications or tourniquet placement."
    ],
    "keywords": [
      "handover",
      "ems",
      "mist",
      "paramedic",
      "report"
    ]
  },
  {
    "id": "wound-irrigation",
    "title": "Cleaning & Irrigating Cuts Safely",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "WHO–ICRC / FM 3-05.70",
    "summary": "Flushing dirt out with high-volume clean water is the #1 way to prevent wound infection.",
    "steps": [
      {
        "text": "Wash your hands and control minor bleeding with direct pressure first."
      },
      {
        "text": "Flush the wound thoroughly with clean drinking water or sterile saline using steady stream pressure."
      },
      {
        "text": "Gently remove visible gravel/splinters with clean tweezers wiped in alcohol."
      },
      {
        "text": "Apply a thin layer of plain petroleum jelly or antibiotic ointment and cover with sterile gauze."
      },
      {
        "text": "Change dressing daily or immediately if wet/dirty; check tetanus status."
      }
    ],
    "doNot": [
      "Do NOT pour hydrogen peroxide, undiluted Dettol, or iodine directly inside deep open tissue (kills healing cells)."
    ],
    "keywords": [
      "cut",
      "wound",
      "scrape",
      "clean",
      "irrigation",
      "infection"
    ]
  },
  {
    "id": "impaled-object",
    "title": "Impaled Object Stabilization",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / IFRC",
    "summary": "An embedded knife, glass shard, or rebar often acts as a plug preventing massive internal hemorrhage.",
    "steps": [
      {
        "text": "Call 112 immediately.",
        "critical": true
      },
      {
        "text": "Control surrounding bleeding with direct pressure around (not on) the object."
      },
      {
        "text": "Build bulky gauze pads around both sides of the object to hold it completely still."
      },
      {
        "text": "Tape or bandage over the padding so the object cannot wobble during transport."
      }
    ],
    "doNot": [
      "Do NOT pull out an impaled object in the field (except if blocking airway through a cheek)."
    ],
    "keywords": [
      "impaled",
      "stab",
      "glass",
      "knife",
      "rebar"
    ]
  },
  {
    "id": "fracture-splinting",
    "title": "Immobilizing a Suspected Fracture",
    "category": "Trauma & Wounds",
    "severity": "High",
    "sourceBadge": "IFRC / FM 3-05.70",
    "summary": "Splinting reduces pain, prevents bone ends from severing blood vessels, and stabilizes transport.",
    "steps": [
      {
        "text": "Check circulation, sensation, and movement (CSM) in fingers/toes beyond the injury."
      },
      {
        "text": "Pad a rigid splint (cardboard, rolled magazine, stick) with soft cloth."
      },
      {
        "text": "Immobilize the joint ABOVE and the joint BELOW the break."
      },
      {
        "text": "Tie bandages snugly (not tightly) above and below the fracture site — never directly over the break."
      },
      {
        "text": "Recheck finger/toe warmth and color after tying; loosen if pale, cold, or numb."
      }
    ],
    "doNot": [
      "Do NOT try to push a protruding bone back under the skin.",
      "Do NOT force a deformed limb straight if resistance or severe pain occurs."
    ],
    "keywords": [
      "fracture",
      "broken bone",
      "splint",
      "arm",
      "leg"
    ]
  },
  {
    "id": "arm-sling-improvised",
    "title": "Improvised Arm Sling & Swathe",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "IFRC / FM 3-05.70",
    "summary": "Supports collarbone, shoulder, elbow, or forearm injuries comfortably.",
    "steps": [
      {
        "text": "Support the injured forearm gently across the chest with wrist slightly higher than elbow."
      },
      {
        "text": "Use a triangular bandage, scarf, or button-up shirt hem pinned up to cradle the forearm."
      },
      {
        "text": "Tie behind the neck on the uninjured side with padding under the knot."
      },
      {
        "text": "Add a second horizontal cloth band (swathe) around chest and arm to prevent swinging."
      }
    ],
    "doNot": [
      "Do NOT leave fingers hidden inside the sling — keep fingertips visible to check circulation."
    ],
    "keywords": [
      "sling",
      "shoulder",
      "collarbone",
      "clavicle",
      "arm"
    ]
  },
  {
    "id": "sprain-rice",
    "title": "Ankle/Wrist Sprain Care (RICE)",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "IFRC",
    "summary": "Reduces swelling and protects ligaments in the first 48 hours.",
    "steps": [
      {
        "text": "Rest: Stop weight-bearing on the injured joint."
      },
      {
        "text": "Ice: Wrap ice/cold pack in cloth and apply for 15–20 minutes every 2 hours."
      },
      {
        "text": "Compression: Wrap gently with elastic bandage from toes/fingers upward (not tight enough to tingle)."
      },
      {
        "text": "Elevation: Prop limb above heart level whenever seated or lying down."
      }
    ],
    "doNot": [
      "Do NOT place ice directly on bare skin.",
      "Do NOT apply heat or massage in the first 48 hours."
    ],
    "keywords": [
      "sprain",
      "ankle",
      "twist",
      "swelling",
      "rice"
    ]
  },
  {
    "id": "nosebleed-control",
    "title": "Nosebleed (Epistaxis) Control",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "IFRC / Red Cross",
    "summary": "Most nosebleeds originate from fragile vessels in the soft front septum.",
    "steps": [
      {
        "text": "Sit upright and lean slightly FORWARD so blood drains out instead of down the throat."
      },
      {
        "text": "Pinch the entire soft lower part of the nose firmly against the septum for 10 continuous minutes without peeking."
      },
      {
        "text": "Breathe through the mouth and spit out any blood in the mouth."
      },
      {
        "text": "Place a cool compress across the bridge of the nose."
      },
      {
        "text": "Seek care if bleeding continues beyond 20 minutes or follows head trauma."
      }
    ],
    "doNot": [
      "Do NOT tilt the head backward (causes swallowing blood and vomiting).",
      "Do NOT stuff tissue deep inside nostrils."
    ],
    "keywords": [
      "nosebleed",
      "nose",
      "bleeding",
      "epistaxis"
    ]
  },
  {
    "id": "amputation-care",
    "title": "Severed Finger or Limb Preservation",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / Red Cross",
    "summary": "Control stump bleeding first; proper cooling preserves tissue for surgical reattachment.",
    "steps": [
      {
        "text": "Stop bleeding at the stump with firm direct pressure (or tourniquet if uncontrolled) and call 112.",
        "critical": true
      },
      {
        "text": "Gently rinse the severed part with clean saline/water only if heavily soiled."
      },
      {
        "text": "Wrap the part in damp sterile gauze and seal inside a waterproof plastic bag."
      },
      {
        "text": "Place that sealed bag inside a second bag/container of ice water — keep tissue cool, never frozen."
      },
      {
        "text": "Label bag with name and exact time of injury."
      }
    ],
    "doNot": [
      "Do NOT place the severed finger/limb directly on ice or dry ice (causes frostbite necrosis)."
    ],
    "keywords": [
      "amputation",
      "severed",
      "finger",
      "cut off"
    ]
  },
  {
    "id": "chemical-burns",
    "title": "Chemical Burn Decontamination",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / NDMA",
    "summary": "Continuous dilution stops ongoing tissue destruction from acids or alkalis.",
    "steps": [
      {
        "text": "Protect your own hands with gloves; brush off any DRY chemical powder (like lime) before adding water.",
        "critical": true
      },
      {
        "text": "Flush the affected skin with large volumes of cool running water for at least 20–30 minutes."
      },
      {
        "text": "Remove contaminated clothing and jewelry while flushing."
      },
      {
        "text": "Cover loosely with sterile dressing and transport to hospital with the chemical container label."
      }
    ],
    "doNot": [
      "Do NOT try to neutralize acid with alkali (or vice versa) — the chemical reaction generates severe heat."
    ],
    "keywords": [
      "chemical",
      "acid",
      "alkali",
      "bleach",
      "burn"
    ]
  },
  {
    "id": "eye-foreign-body",
    "title": "Dust or Debris in Eye",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "IFRC",
    "summary": "Safe flushing removes loose particles without scratching the cornea.",
    "steps": [
      {
        "text": "Wash hands first; do not rub the eye."
      },
      {
        "text": "Tilt head with injured eye downward and flush gently from inner corner outward using clean water or saline."
      },
      {
        "text": "If particle is visible on the white of the eye, lift gently with a moistened clean cotton swab."
      },
      {
        "text": "Seek medical care if embedded in the colored iris, metal/glass shard, or pain persists."
      }
    ],
    "doNot": [
      "Do NOT use tweezers or try to remove objects stuck in the cornea."
    ],
    "keywords": [
      "eye",
      "dust",
      "debris",
      "cornea",
      "flush"
    ]
  },
  {
    "id": "knocked-out-tooth",
    "title": "Knocked-Out Permanent Tooth",
    "category": "Trauma & Wounds",
    "severity": "High",
    "sourceBadge": "Red Cross",
    "summary": "Reimplantation within 30–60 minutes has the highest survival rate.",
    "steps": [
      {
        "text": "Pick up the tooth ONLY by the white crown — never touch the root."
      },
      {
        "text": "If dirty, rinse gently in milk or saline for max 10 seconds without scrubbing."
      },
      {
        "text": "If adult is calm, gently reinsert into socket and bite softly on clean gauze; otherwise store tooth in cold milk or patient's saliva."
      },
      {
        "text": "See an emergency dentist within 30 minutes."
      }
    ],
    "doNot": [
      "Do NOT scrub the root or store the tooth dry in tissue or plain tap water."
    ],
    "keywords": [
      "tooth",
      "dental",
      "knocked out",
      "mouth"
    ]
  },
  {
    "id": "wound-infection-signs",
    "title": "Spotting Wound Infection Early",
    "category": "Trauma & Wounds",
    "severity": "High",
    "sourceBadge": "WHO / Hesperian",
    "summary": "Untreated skin infections can progress to cellulitis or sepsis.",
    "steps": [
      {
        "text": "Check wounds daily for spreading redness (outline edge with a pen to track growth)."
      },
      {
        "text": "Watch for increasing warmth, throbbing pain, pus/cloudy drainage, red streaks up the limb, or fever."
      },
      {
        "text": "Seek medical evaluation for antibiotics promptly if spreading redness or fever develops."
      }
    ],
    "doNot": [
      "Do NOT squeeze or pop deep abscesses near the face, joints, or groin."
    ],
    "keywords": [
      "infection",
      "pus",
      "redness",
      "cellulitis",
      "wound"
    ]
  },
  {
    "id": "blister-field-care",
    "title": "Friction Blister Care",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70 / Red Cross",
    "summary": "Intact blisters protect raw skin from backcountry infection.",
    "steps": [
      {
        "text": "Keep small unbroken blisters intact; pad around them with a donut-shaped moleskin or folded gauze ring."
      },
      {
        "text": "Wash gently with mild soap and water if a blister ruptures naturally."
      },
      {
        "text": "Leave the loose skin roof flat over the raw base, apply plain ointment, and cover with sterile dressing."
      }
    ],
    "doNot": [
      "Do NOT rip off the skin roof of a torn blister."
    ],
    "keywords": [
      "blister",
      "foot",
      "hiking",
      "friction"
    ]
  },
  {
    "id": "crush-injury-alert",
    "title": "Crush Injury & Entrapment",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / NDMA",
    "summary": "Releasing a heavy object after >15 minutes can release toxic potassium into the bloodstream.",
    "steps": [
      {
        "text": "Call 112 immediately before lifting heavy rubble if victim has been pinned >15 minutes.",
        "critical": true
      },
      {
        "text": "If trapped <15 minutes and safe to lift, remove weight, control bleeding, and monitor vitals."
      },
      {
        "text": "If pinned >15 minutes, keep airway clear, keep warm, and wait for EMS IV fluids unless imminent collapse/fire threatens life."
      }
    ],
    "doNot": [
      "Do NOT abruptly release long-term (>15 min) crush weights without medical support if avoidable."
    ],
    "keywords": [
      "crush",
      "rubble",
      "trapped",
      "entrapment"
    ]
  },
  {
    "id": "abdominal-evisceration",
    "title": "Open Abdominal Wound",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Protect exposed internal organs from drying out and infection.",
    "steps": [
      {
        "text": "Call 112 immediately and lay victim on their back with knees bent slightly to ease abdominal tension.",
        "critical": true
      },
      {
        "text": "Cover exposed organs loosely with sterile gauze soaked in clean saline/water, then a clean plastic sheet to retain moisture."
      },
      {
        "text": "Keep patient warm and give nothing by mouth."
      }
    ],
    "doNot": [
      "Do NOT attempt to push protruding organs back inside the abdomen."
    ],
    "keywords": [
      "abdomen",
      "evisceration",
      "open belly",
      "organs"
    ]
  },
  {
    "id": "pelvic-fracture-care",
    "title": "Suspected Pelvic Fracture",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC BEC",
    "summary": "Pelvic breaks can cause massive hidden internal bleeding.",
    "steps": [
      {
        "text": "Suspect after high falls, vehicle crashes, or severe hip/groin pain.",
        "critical": true
      },
      {
        "text": "Keep victim flat and still; pad between knees and gently bind knees/ankles together."
      },
      {
        "text": "Wrap a folded bedsheet snugly around the greater trochanters (hip bones) as an improvised pelvic binder if trained."
      },
      {
        "text": "Call 112 immediately and monitor for shock."
      }
    ],
    "doNot": [
      "Do NOT rock or press down repeatedly on the hip bones to 'test' stability."
    ],
    "keywords": [
      "pelvis",
      "hip",
      "fracture",
      "internal bleeding"
    ]
  },
  {
    "id": "dislocation-care",
    "title": "Joint Dislocation (Shoulder/Finger)",
    "category": "Trauma & Wounds",
    "severity": "High",
    "sourceBadge": "IFRC",
    "summary": "Deformed, locked joint with severe pain after fall or impact.",
    "steps": [
      {
        "text": "Support the joint in the exact position found using pillows or a sling."
      },
      {
        "text": "Check pulse, warmth, and sensation beyond the joint."
      },
      {
        "text": "Apply a wrapped cold pack for 15 minutes to ease swelling."
      },
      {
        "text": "Transport to hospital for X-ray and safe reduction."
      }
    ],
    "doNot": [
      "Do NOT try to yank or pop a dislocated joint back into place in the field."
    ],
    "keywords": [
      "dislocation",
      "shoulder",
      "joint",
      "popped out"
    ]
  },
  {
    "id": "splinter-removal",
    "title": "Deep Splinter or Fishhook Removal",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "Red Cross / FM 3-05.70",
    "summary": "Clean removal prevents tetanus and deep abscess formation.",
    "steps": [
      {
        "text": "Wash area and sterilize tweezers with rubbing alcohol."
      },
      {
        "text": "Pull small wood/glass splinters out smoothly along the exact angle of entry."
      },
      {
        "text": "For barbed fishhooks near eyes, tendons, or deep vessels, stabilize with gauze and seek medical care."
      },
      {
        "text": "Flush area thoroughly after removal and apply bandage."
      }
    ],
    "doNot": [
      "Do NOT dig deeply into skin with unsterilized needles."
    ],
    "keywords": [
      "splinter",
      "thorn",
      "fishhook",
      "wood"
    ]
  },
  {
    "id": "tetanus-window",
    "title": "When a Wound Needs a Tetanus Shot",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "WHO / CDC",
    "summary": "Tetanus bacteria thrive in soil, rust, animal bites, and deep puncture wounds.",
    "steps": [
      {
        "text": "Clean any puncture, dirty cut, burn, or animal bite immediately."
      },
      {
        "text": "Check vaccination history: booster needed within 48 hours if >5 years since last dose for dirty wounds (>10 years for clean minor cuts)."
      },
      {
        "text": "Seek clinic care promptly if vaccination status is unknown."
      }
    ],
    "doNot": [
      "Do NOT assume only rusty nails carry tetanus — garden soil and animal saliva carry high risk."
    ],
    "keywords": [
      "tetanus",
      "puncture",
      "nail",
      "rust",
      "vaccine"
    ]
  },
  {
    "id": "dog-animal-bite",
    "title": "Dog, Monkey or Bat Bite (Rabies Protocol)",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO / NDMA India",
    "summary": "Rabies is nearly 100% fatal once symptoms appear, but 100% preventable with immediate washing and vaccine.",
    "steps": [
      {
        "text": "Immediately wash the wound vigorously with soap and running water for a full 15 continuous minutes.",
        "critical": true
      },
      {
        "text": "Apply povidone-iodine or 70% alcohol antiseptic after washing."
      },
      {
        "text": "Go to a clinic the SAME DAY for Rabies Post-Exposure Prophylaxis (PEP) vaccine (and RIG for deep Category III bites)."
      },
      {
        "text": "Note if the animal was stray or vaccinated, but never delay starting PEP."
      }
    ],
    "doNot": [
      "Do NOT stitch a fresh animal bite closed tightly unless medically directed.",
      "Do NOT apply chili powder, turmeric, or lime to the bite."
    ],
    "keywords": [
      "dog bite",
      "rabies",
      "animal bite",
      "monkey",
      "bat",
      "cat"
    ]
  },
  {
    "id": "scorpion-sting",
    "title": "Scorpion Sting First Aid",
    "category": "Bites, Stings & Toxins",
    "severity": "High",
    "sourceBadge": "WHO / NDMA India",
    "summary": "Most stings cause intense local pain; Indian red scorpion stings can cause dangerous heart/lung effects in children.",
    "steps": [
      {
        "text": "Wash the sting site with soap and clean water."
      },
      {
        "text": "Apply a cool cloth compress for 10 minutes on / 10 minutes off to reduce pain."
      },
      {
        "text": "Keep the victim calm and still; elevate limb slightly if comfortable."
      },
      {
        "text": "Seek immediate hospital care for children, elderly, or any sweating, vomiting, drooling, rapid heart rate, or breathing difficulty."
      }
    ],
    "doNot": [
      "Do NOT cut the sting site or apply a tourniquet."
    ],
    "keywords": [
      "scorpion",
      "sting",
      "venom",
      "pain"
    ]
  },
  {
    "id": "bee-wasp-sting",
    "title": "Bee, Wasp & Hornet Stings",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "IFRC / Red Cross",
    "summary": "Remove honeybee stingers promptly and monitor for allergic anaphylaxis.",
    "steps": [
      {
        "text": "Scrape out a visible stinger sideways using a flat card edge or fingernail — avoid pinching the venom sac."
      },
      {
        "text": "Wash with soap and water and apply a wrapped cold pack for 15 minutes."
      },
      {
        "text": "Watch closely for 30 minutes for hives, facial swelling, or wheezing (call 112 immediately if present)."
      },
      {
        "text": "Seek urgent care if stung inside the mouth/throat or if >10 stings occurred."
      }
    ],
    "doNot": [
      "Do NOT squeeze the stinger bulb with tweezers."
    ],
    "keywords": [
      "bee",
      "wasp",
      "hornet",
      "stinger",
      "insect"
    ]
  },
  {
    "id": "swallowed-poison",
    "title": "Swallowed Poison or Chemical",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / Poison Control",
    "summary": "Do not induce vomiting — corrosive chemicals burn the esophagus a second time coming back up.",
    "steps": [
      {
        "text": "Call 112 / Poison Control immediately and keep the exact container or pill bottle handy.",
        "critical": true
      },
      {
        "text": "Check breathing and responsiveness; wipe any remaining chemical from mouth with a damp cloth."
      },
      {
        "text": "Note approximate amount swallowed, person's weight, and exact time."
      },
      {
        "text": "Place in recovery position if drowsy and be ready for CPR."
      }
    ],
    "doNot": [
      "Do NOT force vomiting or give saltwater, raw eggs, or milk unless explicitly told by Poison Control."
    ],
    "keywords": [
      "poison",
      "swallowed",
      "bleach",
      "pesticide",
      "chemical",
      "pills"
    ]
  },
  {
    "id": "pesticide-exposure",
    "title": "Agricultural Pesticide Exposure",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO / NDMA India",
    "summary": "Organophosphate pesticides absorb rapidly through skin and lungs.",
    "steps": [
      {
        "text": "Protect yourself with gloves/mask before assisting; move victim to fresh air.",
        "critical": true
      },
      {
        "text": "Remove all contaminated clothing immediately and seal in a plastic bag."
      },
      {
        "text": "Wash skin and hair thoroughly with soap and copious water for 15+ minutes."
      },
      {
        "text": "Transport urgently to hospital (watch for pinpoint pupils, heavy sweating, drooling, twitching, or breathing difficulty)."
      }
    ],
    "doNot": [
      "Do NOT touch wet pesticide clothing with bare skin."
    ],
    "keywords": [
      "pesticide",
      "farm",
      "organophosphate",
      "poison",
      "spray"
    ]
  },
  {
    "id": "jellyfish-sting",
    "title": "Jellyfish Sting Care",
    "category": "Bites, Stings & Toxins",
    "severity": "High",
    "sourceBadge": "IFRC / Red Cross",
    "summary": "Neutralize remaining stinging cells before removing tentacles.",
    "steps": [
      {
        "text": "Get out of the water immediately."
      },
      {
        "text": "Rinse with household vinegar for 30 seconds (for tropical box/Indo-Pacific jellyfish) OR seawater if vinegar unavailable."
      },
      {
        "text": "Pick off visible tentacles using tweezers or gloved fingers — never bare hands."
      },
      {
        "text": "Immerse affected skin in hot (non-scalding, ~42–45°C) water for 20 minutes to relieve pain."
      },
      {
        "text": "Call 112 if chest pain, breathing trouble, or widespread rash develops."
      }
    ],
    "doNot": [
      "Do NOT rinse jellyfish stings with fresh tap water or urine (triggers more venom discharge)."
    ],
    "keywords": [
      "jellyfish",
      "ocean",
      "marine",
      "sting",
      "tentacle"
    ]
  },
  {
    "id": "tick-removal",
    "title": "Safe Tick Removal",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "CDC / FM 3-05.70",
    "summary": "Prompt clean removal lowers risk of tick-borne infections.",
    "steps": [
      {
        "text": "Grasp the tick as close to the skin surface as possible with fine-tipped tweezers."
      },
      {
        "text": "Pull upward with steady, even pressure — do not twist or jerk."
      },
      {
        "text": "Wash bite area and hands thoroughly with soap and alcohol."
      },
      {
        "text": "Watch for expanding bullseye rash or fever over the next 30 days."
      }
    ],
    "doNot": [
      "Do NOT burn the tick with a match or coat it in petroleum jelly/nail polish."
    ],
    "keywords": [
      "tick",
      "lyme",
      "forest",
      "bite"
    ]
  },
  {
    "id": "spider-bite",
    "title": "Venomous Spider Bite Care",
    "category": "Bites, Stings & Toxins",
    "severity": "High",
    "sourceBadge": "Red Cross / WHO",
    "summary": "Clean locally and watch for systemic muscle cramps or spreading necrosis.",
    "steps": [
      {
        "text": "Wash bite thoroughly with soap and water."
      },
      {
        "text": "Apply a cool compress for 15 minutes and elevate the limb."
      },
      {
        "text": "Seek prompt medical care for severe abdominal/muscle cramps, sweating, fever, spreading blister/ulcer, or child victim."
      }
    ],
    "doNot": [
      "Do NOT cut the bite or apply a tourniquet."
    ],
    "keywords": [
      "spider",
      "widow",
      "recluse",
      "bite"
    ]
  },
  {
    "id": "food-poisoning-care",
    "title": "Acute Food Poisoning",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "WHO / Hesperian",
    "summary": "Prevent dehydration while the stomach clears toxins.",
    "steps": [
      {
        "text": "Rest the stomach for 1–2 hours after vomiting, then take small frequent sips of ORS or clear broth."
      },
      {
        "text": "Gradually reintroduce bland foods (rice, bananas, toast) once vomiting stops."
      },
      {
        "text": "Seek medical care for bloody diarrhea, high fever (>38.5°C), inability to keep fluids down >24h, or dizziness."
      }
    ],
    "doNot": [
      "Do NOT take anti-diarrheal pills if you have high fever or bloody stools."
    ],
    "keywords": [
      "food poisoning",
      "vomiting",
      "diarrhea",
      "stomach"
    ]
  },
  {
    "id": "poison-ivy-plant",
    "title": "Irritant Plant Rash (Urushiol / Nettles)",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70 / Red Cross",
    "summary": "Washing plant oils off within 15 minutes prevents widespread blistering.",
    "steps": [
      {
        "text": "Wash exposed skin immediately with cool water and dish soap/degreasing soap."
      },
      {
        "text": "Scrub under fingernails and wash contaminated clothes/boots separately."
      },
      {
        "text": "Apply cool compresses and calamine lotion for itching."
      },
      {
        "text": "Seek urgent care if rash affects eyes, mouth, or breathing (from burning plant smoke)."
      }
    ],
    "doNot": [
      "Do NOT burn poison ivy/oak — inhaled smoke causes severe lung inflammation."
    ],
    "keywords": [
      "plant",
      "rash",
      "ivy",
      "nettle",
      "itch"
    ]
  },
  {
    "id": "leech-removal",
    "title": "Safe Leech Removal",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Detach gently so mouthparts don't tear into skin.",
    "steps": [
      {
        "text": "Slide a fingernail or flat card gently under the narrow head sucker to break the seal, then detach the rear sucker."
      },
      {
        "text": "Wash bite with clean water and apply direct pressure (leech saliva contains an anticoagulant so oozing lasts 15–30 min)."
      },
      {
        "text": "Apply clean bandage once bleeding slows."
      }
    ],
    "doNot": [
      "Do NOT yank the leech off forcibly or burn it with salt/fire."
    ],
    "keywords": [
      "leech",
      "jungle",
      "monsoon",
      "blood"
    ]
  },
  {
    "id": "centipede-bite",
    "title": "Centipede Bite Care",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "Red Cross",
    "summary": "Painful local venom rarely dangerous to healthy adults.",
    "steps": [
      {
        "text": "Wash site with soap and clean water."
      },
      {
        "text": "Apply a warm soak or cool compress (whichever eases pain more)."
      },
      {
        "text": "Monitor for allergic swelling or secondary infection over 48 hours."
      }
    ],
    "doNot": [
      "Do NOT apply tourniquets or home caustics."
    ],
    "keywords": [
      "centipede",
      "bite",
      "monsoon",
      "sting"
    ]
  },
  {
    "id": "inhaled-fumes",
    "title": "Toxic Gas or Smoke Inhalation",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC / NDMA",
    "summary": "Chemical fumes and fire smoke damage airways rapidly, sometimes with delayed swelling.",
    "steps": [
      {
        "text": "Move victim immediately to fresh outdoor air without putting yourself in the plume.",
        "critical": true
      },
      {
        "text": "Call 112 — check for soot around mouth/nose, hoarse voice, coughing, or wheezing."
      },
      {
        "text": "Sit upright and loosen tight clothing."
      },
      {
        "text": "Monitor continuously; airway swelling can worsen hours after exposure."
      }
    ],
    "doNot": [
      "Do NOT re-enter a smoke-filled room without breathing apparatus."
    ],
    "keywords": [
      "smoke",
      "gas",
      "fumes",
      "inhalation",
      "chlorine"
    ]
  },
  {
    "id": "methanol-alcohol-poison",
    "title": "Suspected Alcohol or Methanol Poisoning",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO",
    "summary": "Illicit/tainted alcohol (methanol) causes blindness and fatal acidosis.",
    "steps": [
      {
        "text": "Call 112 immediately for slow breathing (<8/min), vomiting while drowsy, cold clammy skin, or blurred 'snowstorm' vision.",
        "critical": true
      },
      {
        "text": "Place in recovery position so they cannot choke on vomit."
      },
      {
        "text": "Keep warm and monitor breathing continuously."
      }
    ],
    "doNot": [
      "Do NOT give coffee, cold showers, or force them to walk."
    ],
    "keywords": [
      "alcohol",
      "methanol",
      "poisoning",
      "drunk",
      "blindness"
    ]
  },
  {
    "id": "wild-mushroom-plant",
    "title": "Suspected Wild Mushroom or Berry Ingestion",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO / FM 3-05.70",
    "summary": "Many deadly mushrooms cause delayed liver failure 12–24 hours after initial nausea passes.",
    "steps": [
      {
        "text": "Call 112 / Poison Control immediately.",
        "critical": true
      },
      {
        "text": "Save a sample or clear photo of the exact mushroom/plant eaten for identification."
      },
      {
        "text": "Seek hospital care even if stomach upset temporarily improves."
      }
    ],
    "doNot": [
      "Do NOT wait for symptoms to worsen before going to hospital."
    ],
    "keywords": [
      "mushroom",
      "berry",
      "foraging",
      "poison"
    ]
  },
  {
    "id": "krait-silent-bite",
    "title": "Nighttime Krait Bite Awareness (India)",
    "category": "Bites, Stings & Toxins",
    "severity": "Critical",
    "sourceBadge": "WHO / NDMA India",
    "summary": "Common kraits often bite painlessly while sleeping on the floor; paralysis develops hours later.",
    "steps": [
      {
        "text": "Suspect krait bite if waking with unexplained abdominal pain, drooping eyelids (ptosis), slurred speech, or difficulty swallowing.",
        "critical": true
      },
      {
        "text": "Transport immediately to a hospital with ASV and ventilator support."
      },
      {
        "text": "Keep airway clear and lie on side if secretions pool."
      }
    ],
    "doNot": [
      "Do NOT sleep directly on the ground in rural monsoon areas without a tucked mosquito net."
    ],
    "keywords": [
      "krait",
      "ptosis",
      "paralysis",
      "snake",
      "india"
    ]
  },
  {
    "id": "fire-ant-stings",
    "title": "Fire Ant Multiple Stings",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "Red Cross",
    "summary": "Move off the mound immediately and cool the skin.",
    "steps": [
      {
        "text": "Brush ants off briskly with a gloved hand or cloth (water alone doesn't detach gripping ants)."
      },
      {
        "text": "Wash area with soap and cool water and apply wrapped ice pack."
      },
      {
        "text": "Watch closely for systemic allergic reaction (wheezing/dizziness)."
      }
    ],
    "doNot": [
      "Do NOT pop the small white pustules that form 24 hours later."
    ],
    "keywords": [
      "ant",
      "fire ant",
      "sting",
      "mound"
    ]
  },
  {
    "id": "stingray-wound",
    "title": "Stingray Barb Injury",
    "category": "Bites, Stings & Toxins",
    "severity": "High",
    "sourceBadge": "IFRC",
    "summary": "Heat denatures stingray venom proteins and relieves intense pain.",
    "steps": [
      {
        "text": "Exit water and control any heavy bleeding."
      },
      {
        "text": "Immerse wound in hot non-scalding water (~42–45°C) for 30–60 minutes."
      },
      {
        "text": "Seek medical care to irrigate, remove embedded barb fragments, and prevent marine bacterial infection."
      }
    ],
    "doNot": [
      "Do NOT pull out a deeply embedded barb near the chest or neck."
    ],
    "keywords": [
      "stingray",
      "beach",
      "marine",
      "barb"
    ]
  },
  {
    "id": "antihistamine-mild",
    "title": "Mild Local Allergic Reaction",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "Red Cross",
    "summary": "Localized itching or mild hives without any airway or breathing symptoms.",
    "steps": [
      {
        "text": "Remove the trigger (wash skin, step away from allergen)."
      },
      {
        "text": "Apply cool damp compresses to itchy areas."
      },
      {
        "text": "An over-the-counter oral antihistamine may ease itching if no contraindications."
      },
      {
        "text": "Monitor continuously for 1 hour — if tongue swells or breathing tightens, treat as Anaphylaxis immediately."
      }
    ],
    "doNot": [
      "Do NOT ignore voice hoarseness or throat tightness."
    ],
    "keywords": [
      "hives",
      "itch",
      "allergy",
      "mild"
    ]
  },
  {
    "id": "heatstroke-emergency",
    "title": "Heatstroke (Life-Threatening)",
    "category": "Environmental & Heat/Cold",
    "severity": "Critical",
    "sourceBadge": "WHO / NDMA India",
    "summary": "Core temp >40°C with confusion, slurred speech, collapse, or seizures. Cool FIRST, transport FAST.",
    "steps": [
      {
        "text": "Call 112 immediately and move victim out of sun into shade/AC.",
        "critical": true
      },
      {
        "text": "Remove excess outer clothing."
      },
      {
        "text": "RAPID COOLING: Immerse in cool water if possible, or douse continuously with cool water while fanning vigorously."
      },
      {
        "text": "Place cold wet cloths/ice packs at neck, armpits, and groin."
      },
      {
        "text": "Stop aggressive cooling once shivering starts or person becomes fully alert."
      }
    ],
    "doNot": [
      "Do NOT give aspirin or paracetamol for heatstroke.",
      "Do NOT force fluids into a confused or drowsy heatstroke victim."
    ],
    "keywords": [
      "heatstroke",
      "sunstroke",
      "heatwave",
      "hot",
      "collapse"
    ]
  },
  {
    "id": "heat-exhaustion",
    "title": "Heat Exhaustion",
    "category": "Environmental & Heat/Cold",
    "severity": "High",
    "sourceBadge": "NDMA / Ready.gov",
    "summary": "Heavy sweating, weakness, dizziness, headache, muscle cramps, nausea — precursor to heatstroke.",
    "steps": [
      {
        "text": "Stop activity immediately and move to shade or cool ventilated room."
      },
      {
        "text": "Loosen clothing and sip cool water or ORS steadily."
      },
      {
        "text": "Apply cool wet towels to forehead, neck, and forearms and fan gently."
      },
      {
        "text": "If vomiting occurs or symptoms do not improve within 30 minutes, seek medical care."
      }
    ],
    "doNot": [
      "Do NOT return to heavy outdoor work the same day."
    ],
    "keywords": [
      "heat exhaustion",
      "sweating",
      "cramps",
      "summer",
      "heat"
    ]
  },
  {
    "id": "hypothermia-care",
    "title": "Hypothermia (Dangerous Body Cooling)",
    "category": "Environmental & Heat/Cold",
    "severity": "Critical",
    "sourceBadge": "FM 3-05.70 / IFRC",
    "summary": "Uncontrollable shivering, slurred speech, fumbling hands, confusion, or cessation of shivering.",
    "steps": [
      {
        "text": "Move out of wind and rain; remove ALL wet clothing gently.",
        "critical": true
      },
      {
        "text": "Insulate underneath the person (pad/blankets) and wrap in dry blankets/foil sheet covering head and neck."
      },
      {
        "text": "Handle gently — rough jarring can trigger heart arrhythmia in severe hypothermia."
      },
      {
        "text": "If fully alert, give warm sweet non-alcoholic drinks."
      },
      {
        "text": "Apply warm (not hot) water bottles wrapped in cloth to chest, armpits, and groin; call 112 for confusion or stopped shivering."
      }
    ],
    "doNot": [
      "Do NOT rub frozen limbs or place severe hypothermia victims in a hot bath.",
      "Do NOT give alcohol or caffeine."
    ],
    "keywords": [
      "hypothermia",
      "cold",
      "shivering",
      "freezing",
      "wet"
    ]
  },
  {
    "id": "frostbite-care",
    "title": "Frostbite Field Management",
    "category": "Environmental & Heat/Cold",
    "severity": "High",
    "sourceBadge": "FM 3-05.70 / Red Cross",
    "summary": "Waxy white/gray numb skin on fingers, toes, ears, or nose.",
    "steps": [
      {
        "text": "Move to warm shelter and remove wet gloves/socks and tight rings."
      },
      {
        "text": "Rewarm ONLY if there is ZERO chance of refreezing during evacuation."
      },
      {
        "text": "Immerse gently in warm (37–39°C, comfortable to wrist) water for 20–30 minutes until soft and pink."
      },
      {
        "text": "Place clean sterile gauze between frostbitten fingers/toes and elevate."
      }
    ],
    "doNot": [
      "Do NOT rub frostbite with snow or hold over an open fire/stove."
    ],
    "keywords": [
      "frostbite",
      "snow",
      "frozen",
      "toes",
      "fingers"
    ]
  },
  {
    "id": "lightning-safety",
    "title": "Lightning Storm Safety",
    "category": "Environmental & Heat/Cold",
    "severity": "High",
    "sourceBadge": "NDMA / Ready.gov",
    "summary": "30/30 Rule: If thunder follows lightning in <30 seconds, seek enclosed shelter immediately.",
    "steps": [
      {
        "text": "Go inside a fully enclosed building with wiring/plumbing OR a hard-topped metal vehicle (windows up)."
      },
      {
        "text": "Stay away from corded electronics, plumbing/showers, and concrete walls/floors."
      },
      {
        "text": "If trapped outdoors: descend ridges/peaks, stay away from isolated trees, water, and metal fences."
      },
      {
        "text": "Wait 30 full minutes after the last thunder before resuming outdoor activity."
      },
      {
        "text": "Lightning strike victims carry NO residual electrical charge — safe to touch and start CPR immediately."
      }
    ],
    "doNot": [
      "Do NOT shelter under a lone tall tree or open picnic pavilion."
    ],
    "keywords": [
      "lightning",
      "thunder",
      "storm",
      "strike"
    ]
  },
  {
    "id": "altitude-sickness",
    "title": "Acute Mountain Sickness (AMS / HAPE / HACE)",
    "category": "Environmental & Heat/Cold",
    "severity": "High",
    "sourceBadge": "WHO / Wilderness Med",
    "summary": "Headache, nausea, fatigue above 2,500 m; progression to staggering or wet cough is fatal without descent.",
    "steps": [
      {
        "text": "Mild AMS: Stop ascending, rest, hydrate well, and avoid alcohol/sleeping pills."
      },
      {
        "text": "RED FLAGS (HACE/HAPE): Loss of balance (ataxia), confusion, blue lips, or pink frothy cough at rest."
      },
      {
        "text": "DESCEND IMMEDIATELY by at least 500–1,000 meters if red flags appear."
      }
    ],
    "doNot": [
      "Do NOT ascend higher with active altitude headache or nausea."
    ],
    "keywords": [
      "altitude",
      "mountain",
      "ams",
      "hape",
      "trek"
    ]
  },
  {
    "id": "sunburn-severe",
    "title": "Severe Sunburn Care",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "Red Cross",
    "summary": "Red, hot, painful skin; blistering over large areas causes fluid loss.",
    "steps": [
      {
        "text": "Move out of sun immediately and take cool (not cold) baths or apply cool wet cloths."
      },
      {
        "text": "Drink extra water to replace fluid drawn to the skin."
      },
      {
        "text": "Apply fragrance-free aloe vera or gentle moisturizer."
      },
      {
        "text": "Seek care for widespread blisters, chills, fever, or dizziness."
      }
    ],
    "doNot": [
      "Do NOT apply petroleum jelly or butter to fresh hot sunburn."
    ],
    "keywords": [
      "sunburn",
      "uv",
      "sun",
      "blister"
    ]
  },
  {
    "id": "heat-cramps",
    "title": "Exertional Heat Cramps",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "Red Cross",
    "summary": "Painful calf, thigh, or abdominal spasms during heavy sweating.",
    "steps": [
      {
        "text": "Stop activity and rest in shade."
      },
      {
        "text": "Drink ORS or salted water (1/4 tsp salt per liter)."
      },
      {
        "text": "Gently stretch and massage cramped muscles."
      },
      {
        "text": "Avoid strenuous exertion for several hours after cramps subside."
      }
    ],
    "doNot": [
      "Do NOT take dry salt tablets without ample water."
    ],
    "keywords": [
      "cramps",
      "muscle",
      "sweat",
      "electrolyte"
    ]
  },
  {
    "id": "dust-storm-protection",
    "title": "Dust Storm / Haboob Protection",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "NDMA / Ready.gov",
    "summary": "Zero visibility and fine particulate inhalation hazard.",
    "steps": [
      {
        "text": "If driving, pull completely off the highway, turn OFF all headlights/taillights, set brake, stay buckled."
      },
      {
        "text": "Cover nose and mouth with a damp cloth or N95 mask."
      },
      {
        "text": "Protect eyes with wraparound glasses or goggles and shelter indoors until wind clears."
      }
    ],
    "doNot": [
      "Do NOT stop in an active travel lane with hazard lights flashing during zero-visibility dust."
    ],
    "keywords": [
      "dust",
      "sandstorm",
      "visibility",
      "driving"
    ]
  },
  {
    "id": "cold-water-immersion",
    "title": "Cold Water Immersion (1-10-1 Rule)",
    "category": "Environmental & Heat/Cold",
    "severity": "Critical",
    "sourceBadge": "Coast Guard / FM 3-05.70",
    "summary": "Survival timeline when falling into cold water.",
    "steps": [
      {
        "text": "1 Minute: Control cold-shock gasp reflex — keep airway above water and slow breathing.",
        "critical": true
      },
      {
        "text": "10 Minutes: Use meaningful movement before limbs numb to self-rescue or grab flotation."
      },
      {
        "text": "1 Hour: If awaiting rescue, assume HELP posture (knees pulled to chest, arms crossed) to retain core heat."
      }
    ],
    "doNot": [
      "Do NOT discard clothes in cold water — trapped water layers insulate slightly."
    ],
    "keywords": [
      "cold water",
      "immersion",
      "boat",
      "hypothermia"
    ]
  },
  {
    "id": "wildfire-smoke-air",
    "title": "Wildfire & Heavy Smoke Air Safety",
    "category": "Environmental & Heat/Cold",
    "severity": "High",
    "sourceBadge": "Ready.gov / WHO",
    "summary": "Fine PM2.5 smoke penetrates deep into lungs and triggers asthma/heart events.",
    "steps": [
      {
        "text": "Stay indoors with windows/doors sealed; run AC on recirculate mode."
      },
      {
        "text": "Wear a snug N95/KN95 respirator if you must go outdoors."
      },
      {
        "text": "Create a 'clean air room' with a damp towel at door gaps and HEPA/box-fan filter if available."
      },
      {
        "text": "Evacuate early if authorities issue advisory or embers reach your area."
      }
    ],
    "doNot": [
      "Do NOT burn candles, incense, or vacuum indoors during smoke events."
    ],
    "keywords": [
      "smoke",
      "wildfire",
      "air quality",
      "n95"
    ]
  },
  {
    "id": "trench-foot",
    "title": "Immersion / Trench Foot Prevention",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Prolonged wet, cold feet cause nerve and skin breakdown even above freezing.",
    "steps": [
      {
        "text": "Remove wet boots and socks at least once daily; gently air-dry feet completely."
      },
      {
        "text": "Put on dry wool/synthetic socks and elevate feet."
      },
      {
        "text": "Warm gradually — never rub peeling or numb foot skin."
      }
    ],
    "doNot": [
      "Do NOT sleep in wet socks or boots."
    ],
    "keywords": [
      "trench foot",
      "wet feet",
      "monsoon",
      "boots"
    ]
  },
  {
    "id": "wind-chill-awareness",
    "title": "Wind Chill & Wet-Bulb Heat Danger",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "WHO / NDMA",
    "summary": "Humidity blocks sweat cooling; wind strips body heat rapidly.",
    "steps": [
      {
        "text": "High heat + high humidity (wet-bulb >31°C) stops sweat evaporation — move to shade/airflow and cool skin with water."
      },
      {
        "text": "In cold wind, prioritize a windproof outer shell over extra cotton layers."
      },
      {
        "text": "Avoid cotton in cold/wet environments ('cotton kills' by losing insulation when damp)."
      }
    ],
    "doNot": [
      "Do NOT judge heat or cold danger by air temperature alone."
    ],
    "keywords": [
      "humidity",
      "wet bulb",
      "wind chill",
      "clothing"
    ]
  },
  {
    "id": "avalanche-survival",
    "title": "Avalanche Survival Actions",
    "category": "Environmental & Heat/Cold",
    "severity": "Critical",
    "sourceBadge": "Wilderness Med",
    "summary": "Immediate actions if caught in sliding snow.",
    "steps": [
      {
        "text": "Try to ski/move diagonally toward the side edge of the slide.",
        "critical": true
      },
      {
        "text": "Discard heavy pack/poles if pulling you under; 'swim' vigorously to stay near the surface."
      },
      {
        "text": "As snow slows, cup hands firmly in front of mouth/nose to create a breathing air pocket."
      },
      {
        "text": "Spit to sense gravity (which way is down) and stay calm to conserve oxygen."
      }
    ],
    "doNot": [
      "Do NOT shout continuously under snow — it wastes oxygen and snow blocks sound."
    ],
    "keywords": [
      "avalanche",
      "snow",
      "buried",
      "mountain"
    ]
  },
  {
    "id": "rip-current-escape",
    "title": "Escaping a Rip Current",
    "category": "Environmental & Heat/Cold",
    "severity": "Critical",
    "sourceBadge": "NOAA / Red Cross",
    "summary": "Rip currents pull swimmers seaward in a narrow channel; fighting directly causes exhaustion.",
    "steps": [
      {
        "text": "Stay calm and float/tread water — rip currents do NOT pull you underwater.",
        "critical": true
      },
      {
        "text": "Swim PARALLEL to the shoreline to exit the narrow current channel."
      },
      {
        "text": "Once free of the pull, swim diagonally back toward the beach."
      },
      {
        "text": "If tired, float on your back and wave one arm for help."
      }
    ],
    "doNot": [
      "Do NOT swim directly against the current straight toward shore."
    ],
    "keywords": [
      "rip current",
      "ocean",
      "beach",
      "swim"
    ]
  },
  {
    "id": "carbon-dioxide-pits",
    "title": "Confined Space & Well Gas Hazard",
    "category": "Environmental & Heat/Cold",
    "severity": "Critical",
    "sourceBadge": "NDMA",
    "summary": "Old wells, septic tanks, and grain silos accumulate deadly heavy gases (H2S / CO2).",
    "steps": [
      {
        "text": "Never descend into an unventilated well, pit, or tank to rescue someone who collapsed inside.",
        "critical": true
      },
      {
        "text": "Call fire/rescue immediately — multiple rescuers die in chain-reaction collapses."
      },
      {
        "text": "Ventilate from above only with powered blowers if trained."
      }
    ],
    "doNot": [
      "Do NOT enter a pit where someone just fainted without self-contained breathing air."
    ],
    "keywords": [
      "well",
      "gas",
      "confined space",
      "septic"
    ]
  },
  {
    "id": "heatwave-home-prep",
    "title": "Cooling a Home Without AC During Heatwave",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "NDMA India",
    "summary": "Passive cooling keeps indoor temperatures 4–6°C lower during grid-down heatwaves.",
    "steps": [
      {
        "text": "Close windows and draw thick curtains/wet khus mats on sun-facing windows from 10 AM to 5 PM."
      },
      {
        "text": "Cross-ventilate fully overnight when outdoor air drops below indoor temperature."
      },
      {
        "text": "Wet wrists, neck, and ankles periodically; sleep on lower floors where heat is lowest."
      }
    ],
    "doNot": [
      "Do NOT use an electric fan blowing directly on you when indoor air exceeds 38–40°C with dry heat."
    ],
    "keywords": [
      "heatwave",
      "cooling",
      "home",
      "summer"
    ]
  },
  {
    "id": "monsoon-leptospirosis",
    "title": "Floodwater & Monsoon Infection Safety",
    "category": "Environmental & Heat/Cold",
    "severity": "High",
    "sourceBadge": "NDMA / WHO",
    "summary": "Wading through stagnant floodwater risks leptospirosis, tetanus, and hidden live wires.",
    "steps": [
      {
        "text": "Avoid wading in floodwater whenever possible; wear rubber boots if unavoidable."
      },
      {
        "text": "Cover any cuts or scratches with waterproof dressings before exposure."
      },
      {
        "text": "Wash legs and feet thoroughly with soap and clean water immediately afterward."
      },
      {
        "text": "Seek medical care for fever, calf pain, or red eyes within 2 weeks of flood exposure."
      }
    ],
    "doNot": [
      "Do NOT wade barefoot through urban floodwater."
    ],
    "keywords": [
      "floodwater",
      "monsoon",
      "leptospirosis",
      "wading"
    ]
  },
  {
    "id": "snow-blindness",
    "title": "Snow Blindness (UV Keratitis)",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Painful corneal sunburn from snow/water glare.",
    "steps": [
      {
        "text": "Wear UV sunglasses or improvise slit goggles from cardboard/tape with narrow horizontal slots."
      },
      {
        "text": "If eyes feel gritty and painful after snow glare, rest in a dark room with cool wet cloths over closed eyelids."
      },
      {
        "text": "Lubricating eye drops help; usually heals in 24–48 hours."
      }
    ],
    "doNot": [
      "Do NOT rub eyes or wear contact lenses while recovering."
    ],
    "keywords": [
      "snow blindness",
      "glare",
      "eyes",
      "uv"
    ]
  },
  {
    "id": "dehydration-prevention-ratio",
    "title": "Field Hydration Pacing",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70 / WHO",
    "summary": "Drink to stay ahead of thirst without over-hydrating pure water.",
    "steps": [
      {
        "text": "Aim for 2.5–4 liters/day in hot weather (up to 1L/hour during heavy exertion)."
      },
      {
        "text": "Monitor urine color: pale straw = well hydrated; dark amber = drink immediately."
      },
      {
        "text": "Include salty snacks or ORS when sweating heavily for >2 hours to prevent hyponatremia."
      }
    ],
    "doNot": [
      "Do NOT ration water in your canteen while already dehydrated."
    ],
    "keywords": [
      "hydration",
      "water intake",
      "urine",
      "sweat"
    ]
  },
  {
    "id": "improvised-sand-filter",
    "title": "Layered Sand & Charcoal Pre-Filter",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Removes mud, silt, and odor before boiling or chemical disinfection.",
    "steps": [
      {
        "text": "Cut the bottom off a clean plastic bottle and tie cloth tightly over the neck."
      },
      {
        "text": "Layer from bottom (neck) up: clean cloth → crushed hardwood charcoal (5 cm) → fine sand (5 cm) → small gravel (5 cm)."
      },
      {
        "text": "Pour muddy water slowly through top; discard first murky cup."
      },
      {
        "text": "ALWAYS boil or chlorinate the filtered water afterward — sand filters do NOT kill viruses/bacteria."
      }
    ],
    "doNot": [
      "Do NOT drink sand-filtered water without boiling or disinfecting."
    ],
    "keywords": [
      "filter",
      "charcoal",
      "sand",
      "bottle",
      "water"
    ]
  },
  {
    "id": "water-bleach-dosage",
    "title": "Household Bleach Water Disinfection Chart",
    "category": "Water & Sanitation",
    "severity": "High",
    "sourceBadge": "CDC / WHO",
    "summary": "Exact drop counts for unscented 5–6% sodium hypochlorite bleach.",
    "steps": [
      {
        "text": "1 Liter clear water: 2 drops (4 drops if cloudy)."
      },
      {
        "text": "4 Liters (1 Gallon) clear water: 8 drops (16 drops if cloudy)."
      },
      {
        "text": "20 Liters clear water: 1/2 teaspoon (1 tsp if cloudy)."
      },
      {
        "text": "Stir thoroughly and let stand for 30 full minutes; water should have a faint chlorine smell."
      }
    ],
    "doNot": [
      "Do NOT use scented, splash-less, or color-safe bleach."
    ],
    "keywords": [
      "bleach",
      "chlorine",
      "drops",
      "disinfect"
    ]
  },
  {
    "id": "rainwater-harvesting",
    "title": "Safe Emergency Rainwater Collection",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70 / Ready.gov",
    "summary": "Rain is among the cleanest natural water sources when collected properly.",
    "steps": [
      {
        "text": "Wait 5–10 minutes after rain begins so roof dust/bird droppings flush away first."
      },
      {
        "text": "Stretch a clean tarp or poncho sloping into a clean bucket/container."
      },
      {
        "text": "Filter through clean cloth and boil or chlorinate before drinking if collected off roofs."
      }
    ],
    "doNot": [
      "Do NOT collect runoff from asbestos, lead-painted, or chemically treated roofs."
    ],
    "keywords": [
      "rain",
      "tarp",
      "collect",
      "water"
    ]
  },
  {
    "id": "finding-water-nature",
    "title": "Locating Water Sources in the Field",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Follow terrain gravity and natural indicators to find hidden water.",
    "steps": [
      {
        "text": "Head downhill into valleys, canyon bottoms, and green lush vegetation lines."
      },
      {
        "text": "Watch converging animal trails and evening bird flight paths."
      },
      {
        "text": "Dig in the outside bend of a dry sandy streambed — groundwater often pools 30–60 cm below."
      },
      {
        "text": "Collect morning dew by wiping grass with an absorbent clean cloth and wringing into a container."
      }
    ],
    "doNot": [
      "Do NOT drink stagnant water with green algae blooms or dead animals nearby unless heavily filtered and treated."
    ],
    "keywords": [
      "find water",
      "stream",
      "dew",
      "valley",
      "wilderness"
    ]
  },
  {
    "id": "water-storage-home",
    "title": "Emergency Household Water Storage",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "Ready.gov / NDMA",
    "summary": "Store at least 4 liters (1 gallon) per person per day for 3–7 days.",
    "steps": [
      {
        "text": "Use food-grade HDPE containers or unopened factory-sealed water jugs."
      },
      {
        "text": "Sanitize reusable jugs with 1 tsp bleach per liter of water, swish, and air dry before filling."
      },
      {
        "text": "Store in a cool, dark place away from gasoline, pesticides, or direct sunlight."
      },
      {
        "text": "Rotate stored tap water every 6 months."
      }
    ],
    "doNot": [
      "Do NOT store drinking water in old milk jugs or chemical containers."
    ],
    "keywords": [
      "storage",
      "water",
      "gallon",
      "prep",
      "home"
    ]
  },
  {
    "id": "hidden-home-water",
    "title": "Hidden Safe Water Sources Inside a Home",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "When municipal mains fail, your house still holds usable water.",
    "steps": [
      {
        "text": "Water heater tank (shut off power/gas and inlet valve first, drain from bottom tap)."
      },
      {
        "text": "Pipes: open highest-floor faucet to let air in, then drain lowest-floor tap."
      },
      {
        "text": "Toilet TANK (upper reservoir — ONLY if no chemical cleaner tablets were used; NEVER the bowl)."
      },
      {
        "text": "Melted ice cubes and liquid packed inside canned fruits/vegetables."
      }
    ],
    "doNot": [
      "Do NOT drink water from radiators, swimming pools, or chemically treated toilet tanks."
    ],
    "keywords": [
      "pipes",
      "water heater",
      "outage",
      "home water"
    ]
  },
  {
    "id": "boiling-altitude-rule",
    "title": "Boiling Water at High Altitude",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "CDC / WHO",
    "summary": "Lower air pressure lowers boiling point, requiring longer boil time.",
    "steps": [
      {
        "text": "Below 2,000 m (6,500 ft): Full rolling boil for 1 full minute."
      },
      {
        "text": "Above 2,000 m (6,500 ft): Full rolling boil for 3 full minutes."
      },
      {
        "text": "Let cool naturally covered; pour between two clean vessels to restore dissolved oxygen taste."
      }
    ],
    "doNot": [
      "Do NOT confuse tiny early bubbles on pot bottom with a full rolling boil."
    ],
    "keywords": [
      "boil",
      "altitude",
      "mountain",
      "water"
    ]
  },
  {
    "id": "solar-still-reality",
    "title": "Solar Still & Transpiration Bag",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Low-yield supplementary condensation techniques when no surface water exists.",
    "steps": [
      {
        "text": "Transpiration bag: Tie a clear plastic bag tightly around a leafy, non-poisonous green tree branch in full sun; water condenses at bottom corner."
      },
      {
        "text": "Avoid digging a solar still in extreme heat unless shaded — sweat lost digging often exceeds water gained."
      }
    ],
    "doNot": [
      "Do NOT use toxic plants (oleander, milky-sap plants) in a transpiration bag."
    ],
    "keywords": [
      "solar still",
      "transpiration",
      "bag",
      "desert"
    ]
  },
  {
    "id": "field-cat-hole-latrine",
    "title": "Backcountry Human Waste Sanitation",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70 / WHO",
    "summary": "Prevents fecal-oral disease outbreaks in camp.",
    "steps": [
      {
        "text": "Site latrines at least 60 meters (200 ft) downhill and away from all water sources and cooking areas."
      },
      {
        "text": "Dig a cat-hole 15–20 cm deep in organic soil."
      },
      {
        "text": "Cover waste completely with soil and ash/lime after each use."
      },
      {
        "text": "Wash hands thoroughly with soap or ash immediately afterward."
      }
    ],
    "doNot": [
      "Do NOT bury waste near dry streambeds that flood during rain."
    ],
    "keywords": [
      "latrine",
      "sanitation",
      "hygiene",
      "camp"
    ]
  },
  {
    "id": "handwashing-ash",
    "title": "Emergency Handwashing Without Soap",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "WHO / Hesperian",
    "summary": "Clean wood ash and safe water effectively cut diarrheal transmission.",
    "steps": [
      {
        "text": "Wet hands with clean water."
      },
      {
        "text": "Rub palms, backs of hands, between fingers, and under nails with clean sifted wood ash (alkaline) or clean sand for 20 seconds."
      },
      {
        "text": "Rinse thoroughly with clean running water and air dry."
      }
    ],
    "doNot": [
      "Do NOT share a stagnant dip basin for handwashing."
    ],
    "keywords": [
      "handwashing",
      "ash",
      "soap",
      "hygiene"
    ]
  },
  {
    "id": "emergency-toilet-bucket",
    "title": "Grid-Down Two-Bucket Toilet System",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "Ready.gov / WHO",
    "summary": "Separating urine from solid waste eliminates odor and flies when sewers fail.",
    "steps": [
      {
        "text": "Use Bucket 1 for urine (dilute and dispose safely away from water)."
      },
      {
        "text": "Line Bucket 2 with heavy-duty trash bags for solids; cover each use with sawdust, dry soil, cat litter, or ash."
      },
      {
        "text": "Keep lid tightly sealed and double-bag for sanitary disposal."
      }
    ],
    "doNot": [
      "Do NOT mix bleach and urine in a closed bucket (releases toxic chloramine gas)."
    ],
    "keywords": [
      "toilet",
      "bucket",
      "sewer",
      "outage",
      "sanitation"
    ]
  },
  {
    "id": "iodine-tablets-use",
    "title": "Water Purification Tablets (NaDCC / Iodine)",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "WHO / CDC",
    "summary": "Compact pocket backup for clear water disinfection.",
    "steps": [
      {
        "text": "Pre-filter cloudy water first so sediment does not neutralize tablets."
      },
      {
        "text": "Drop exact tablet dosage per liter per label instructions, cap loosely, shake, wait 30 minutes."
      },
      {
        "text": "Wait until AFTER the 30-minute contact time before adding drink flavorings or Vitamin C."
      }
    ],
    "doNot": [
      "Do NOT use iodine tablets long-term during pregnancy or thyroid disease."
    ],
    "keywords": [
      "tablets",
      "iodine",
      "aquatabs",
      "purify"
    ]
  },
  {
    "id": "alum-clarification",
    "title": "Clarifying Muddy Water with Alum",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "WHO",
    "summary": "Flocculation settles fine suspended clay that cloth filters miss.",
    "steps": [
      {
        "text": "Add a tiny pinch (~0.1g) of potassium alum per liter of muddy water."
      },
      {
        "text": "Stir briskly for 1 minute, then gently for 5 minutes."
      },
      {
        "text": "Let sit undisturbed for 30–60 minutes until silt settles to bottom."
      },
      {
        "text": "Decant clear top water carefully and boil or chlorinate before drinking."
      }
    ],
    "doNot": [
      "Do NOT drink alum-clarified water without boiling or chemical disinfection."
    ],
    "keywords": [
      "alum",
      "muddy",
      "turbid",
      "clarify"
    ]
  },
  {
    "id": "dish-sanitizing-camp",
    "title": "Sanitizing Utensils in the Field",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "WHO / Ready.gov",
    "summary": "Three-step wash prevents group foodborne illness.",
    "steps": [
      {
        "text": "Scrape food scraps and wash in warm soapy water."
      },
      {
        "text": "Rinse in clean water."
      },
      {
        "text": "Dip for 1 minute in sanitizing water (1 tsp unscented bleach per 4 liters) and air-dry completely."
      }
    ],
    "doNot": [
      "Do NOT dry dishes with dirty reused rags."
    ],
    "keywords": [
      "dishes",
      "utensils",
      "sanitize",
      "camp"
    ]
  },
  {
    "id": "boiling-milk-safety",
    "title": "Safe Food & Milk Handling Off-Grid",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "WHO",
    "summary": "Keep perishables out of the 4°C–60°C bacterial danger zone.",
    "steps": [
      {
        "text": "During power outages, keep fridge closed (~4h safe) and full freezer closed (~48h)."
      },
      {
        "text": "Discard perishable meat, dairy, or cooked rice held above 4°C for more than 2 hours."
      },
      {
        "text": "Bring raw milk to a rolling boil before consuming."
      }
    ],
    "doNot": [
      "Do NOT taste questionable food to check if it is safe."
    ],
    "keywords": [
      "food safety",
      "fridge",
      "spoilage",
      "outage"
    ]
  },
  {
    "id": "dental-hygiene-field",
    "title": "Improvised Oral Hygiene",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Prevents painful dental abscesses during extended isolation.",
    "steps": [
      {
        "text": "Fray the end of a clean green neem or willow twig (non-toxic) into a soft brush."
      },
      {
        "text": "Rinse with warm salt water (1/2 tsp salt in a cup of safe water) twice daily."
      },
      {
        "text": "Use clean thread carefully as floss if food traps between teeth."
      }
    ],
    "doNot": [
      "Do NOT use unknown milky-sap branches in your mouth."
    ],
    "keywords": [
      "teeth",
      "dental",
      "neem",
      "hygiene"
    ]
  },
  {
    "id": "water-conservation-rules",
    "title": "Body Water Conservation Principles",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "In arid heat, preventing sweat loss saves more water than rationing sips.",
    "steps": [
      {
        "text": "Rest in shade during peak heat (11 AM–4 PM) and travel at dawn/dusk."
      },
      {
        "text": "Keep lightweight breathable clothing ON to slow sweat evaporation."
      },
      {
        "text": "Breathe through your nose, keep mouth closed, and avoid talking unnecessarily."
      },
      {
        "text": "Avoid high-protein dry foods when water is scarce."
      }
    ],
    "doNot": [
      "Do NOT strip shirtless in desert sun."
    ],
    "keywords": [
      "desert",
      "conserve water",
      "sweat",
      "arid"
    ]
  },
  {
    "id": "mosquito-breeding-control",
    "title": "Post-Flood Mosquito & Vector Control",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "WHO / NDMA",
    "summary": "Standing water breeds dengue and malaria mosquitoes within 7 days.",
    "steps": [
      {
        "text": "Empty or tightly cover all buckets, tires, coolers, and trays holding stagnant water."
      },
      {
        "text": "Sleep under tucked mosquito nets and wear long sleeves at dawn/dusk."
      },
      {
        "text": "Apply DEET/picaridin repellent to exposed skin."
      }
    ],
    "doNot": [
      "Do NOT leave uncovered water drums around camp."
    ],
    "keywords": [
      "mosquito",
      "dengue",
      "malaria",
      "vector"
    ]
  },
  {
    "id": "garbage-management",
    "title": "Camp Waste & Pest Control",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Unsecured food scraps attract rodents, snakes, and disease-carrying flies.",
    "steps": [
      {
        "text": "Seal all food waste tightly in bags or covered metal containers away from sleeping areas."
      },
      {
        "text": "Keep sleeping pads elevated off bare ground where possible."
      },
      {
        "text": "Shake out boots and clothing every morning before putting them on."
      }
    ],
    "doNot": [
      "Do NOT keep open food wrappers inside tents or sleeping bags."
    ],
    "keywords": [
      "waste",
      "pests",
      "snakes",
      "camp"
    ]
  },
  {
    "id": "emergency-laundry-boil",
    "title": "Disinfecting Soiled Linens & Bandages",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "WHO / Hesperian",
    "summary": "When sterile dressings run out, clean boiled cotton is the safest substitute.",
    "steps": [
      {
        "text": "Wash clean cotton cloth thoroughly with soap and water."
      },
      {
        "text": "Boil the cloth in clean water for 10 full minutes."
      },
      {
        "text": "Dry in direct bright sunlight (UV aids disinfection) and store in a clean sealed bag."
      }
    ],
    "doNot": [
      "Do NOT reuse blood-soaked gauze without full washing and boiling."
    ],
    "keywords": [
      "bandages",
      "sterilize",
      "cloth",
      "boil"
    ]
  },
  {
    "id": "rule-of-threes",
    "title": "Survival Rule of Threes (Priorities)",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Prioritize what threatens life soonest before spending energy on lower needs.",
    "steps": [
      {
        "text": "3 Minutes without air / uncontrolled arterial bleeding."
      },
      {
        "text": "3 Hours without shelter in harsh cold, rain, or scorching sun."
      },
      {
        "text": "3 Days without safe drinking water."
      },
      {
        "text": "3 Weeks without food."
      }
    ],
    "doNot": [
      "Do NOT spend your first daylight hours hunting for food while shivering in wet clothes."
    ],
    "keywords": [
      "priorities",
      "rule of threes",
      "survival",
      "order"
    ]
  },
  {
    "id": "shelter-site-selection",
    "title": "Choosing a Safe Shelter Site",
    "category": "Shelter & Fire",
    "severity": "High",
    "sourceBadge": "FM 3-05.70",
    "summary": "Bad camp placement causes flash floods, widowmaker falls, and severe heat loss.",
    "steps": [
      {
        "text": "Look UP for dead hanging branches ('widowmakers') and loose rocks."
      },
      {
        "text": "Look DOWN — avoid dry riverbeds, low basins, and ant mounds."
      },
      {
        "text": "Seek natural windbreaks on slightly elevated, dry ground with drainage."
      },
      {
        "text": "Keep shelter close to firewood/water without camping directly on animal trails."
      }
    ],
    "doNot": [
      "Do NOT camp in a dry canyon bottom even under clear skies."
    ],
    "keywords": [
      "shelter",
      "camp",
      "site",
      "widowmaker",
      "flood"
    ]
  },
  {
    "id": "ground-insulation",
    "title": "Ground Insulation (Preventing Conduction Loss)",
    "category": "Shelter & Fire",
    "severity": "High",
    "sourceBadge": "FM 3-05.70",
    "summary": "Cold ground steals body heat up to 5× faster than cold air.",
    "steps": [
      {
        "text": "Build a dry mattress at least 15 cm thick (compressed) using dry leaves, pine needles, grass, cardboard, or foam pads."
      },
      {
        "text": "Layer a waterproof tarp or plastic sheet underneath to block ground dampness."
      },
      {
        "text": "Keep the shelter interior compact so your own body heat warms the trapped air."
      }
    ],
    "doNot": [
      "Do NOT sleep directly on bare concrete, rock, or damp earth in cold weather."
    ],
    "keywords": [
      "insulation",
      "bed",
      "cold",
      "ground",
      "sleep"
    ]
  },
  {
    "id": "tarp-a-frame",
    "title": "Rapid Tarp A-Frame & Lean-To Shelter",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "5-minute rain and wind shelter using one tarp and cordage.",
    "steps": [
      {
        "text": "Tie a ridgeline tightly between two sturdy trees at waist-to-chest height using a bowline and taut-line hitch."
      },
      {
        "text": "Drape tarp evenly over ridgeline (A-frame for rain/wind) or angle back wall into prevailing wind (lean-to)."
      },
      {
        "text": "Stake bottom corners tight with sticks/rocks and dig a shallow runoff trench around the perimeter."
      }
    ],
    "doNot": [
      "Do NOT pitch a lean-to opening facing into the wind."
    ],
    "keywords": [
      "tarp",
      "a-frame",
      "lean-to",
      "rain",
      "shelter"
    ]
  },
  {
    "id": "debris-hut",
    "title": "Natural Debris Hut Shelter",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Zero-gear insulated woodland shelter that retains body heat below freezing.",
    "steps": [
      {
        "text": "Prop a sturdy ridgepole (3m) onto a low stump or forked sticks (~1m high)."
      },
      {
        "text": "Lean rib sticks tightly along both sides to form a narrow tunnel just bigger than your body."
      },
      {
        "text": "Pile dry leaves/ferns/pine needles at least 60–90 cm thick over the entire frame."
      },
      {
        "text": "Stuff the inside with dry leaves for bedding and use a leaf-stuffed bundle as a doorway plug."
      }
    ],
    "doNot": [
      "Do NOT build the interior cavernously large — body heat cannot warm excess air."
    ],
    "keywords": [
      "debris hut",
      "woodland",
      "shelter",
      "no gear"
    ]
  },
  {
    "id": "fire-triangle-prep",
    "title": "Fire Prep: Tinder, Kindling, Fuel",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "90% of fire failures happen from lighting before gathering enough dry wood.",
    "steps": [
      {
        "text": "Clear a 2-meter circle down to mineral soil/rock away from roots and overhanging branches."
      },
      {
        "text": "Gather 3× more dry fuel than you think you need BEFORE striking a spark."
      },
      {
        "text": "Sort into 3 piles: Tinder, Kindling (dead twigs snapped from trees), and Fuel (wrist-thick dry wood)."
      },
      {
        "text": "Build a small teepee/log-cabin over a dry bark base if ground is damp."
      }
    ],
    "doNot": [
      "Do NOT light a fire directly on peat moss or next to dry brush in high wind."
    ],
    "keywords": [
      "fire",
      "tinder",
      "kindling",
      "wood",
      "build"
    ]
  },
  {
    "id": "ferro-rod-technique",
    "title": "Using a Ferrocerium Rod Safely",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Works soaking wet and delivers thousands of 3,000°C sparks.",
    "steps": [
      {
        "text": "Prepare a fluffy bird's-nest tinder bundle (scraped dry inner bark, cotton ball, or fine wood shavings)."
      },
      {
        "text": "Brace the tip of the ferro rod firmly right in front of the tinder."
      },
      {
        "text": "Hold the sharp 90° spine of your striker steady and PULL the ferro rod backward."
      },
      {
        "text": "Once lit, gently feed pencil-thin kindling without smothering airflow."
      }
    ],
    "doNot": [
      "Do NOT strike wildly forward into your tinder bundle."
    ],
    "keywords": [
      "ferro",
      "spark",
      "firestarter",
      "flint"
    ]
  },
  {
    "id": "wet-weather-fire",
    "title": "Starting Fire in Rain & Damp Woods",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Dry wood still exists inside standing dead wood during rain.",
    "steps": [
      {
        "text": "Harvest dead lower branches still attached to standing trees (avoid ground wood)."
      },
      {
        "text": "Split wrist-thick deadwood down the center to expose dry inner heartwood."
      },
      {
        "text": "Carve thin curled 'feather sticks' from dry inner wood for tinder/kindling."
      },
      {
        "text": "Build a raised platform of green sticks to keep the fire off soaked mud."
      }
    ],
    "doNot": [
      "Do NOT try to burn green living wood as kindling."
    ],
    "keywords": [
      "wet fire",
      "rain",
      "feather stick",
      "damp"
    ]
  },
  {
    "id": "fire-reflector-wall",
    "title": "Heat Reflector Wall for Warmth",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Doubles radiant warmth into a lean-to shelter while conserving firewood.",
    "steps": [
      {
        "text": "Stack green logs or flat dry rocks (never wet river rocks!) behind the fire opposite your shelter."
      },
      {
        "text": "Place fire ~1.5 meters from shelter opening so sparks do not ignite tarp/bedding."
      },
      {
        "text": "Use dry inland stones only — river rocks hold trapped moisture that explodes when heated."
      }
    ],
    "doNot": [
      "Do NOT use wet river or creek stones around a campfire (explosion hazard)."
    ],
    "keywords": [
      "reflector",
      "warmth",
      "campfire",
      "rocks"
    ]
  },
  {
    "id": "fire-extinguish-safe",
    "title": "Drown, Stir, Feel — Extinguishing Fires",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "Ready.gov / FM 3-05.70",
    "summary": "Prevents devastating accidental wildfires.",
    "steps": [
      {
        "text": "Pour water over all embers until hissing stops completely."
      },
      {
        "text": "Stir wet ashes and coals thoroughly with a stick, breaking up glowing chunks."
      },
      {
        "text": "Pour more water and hold the back of your hand close to the ashes — if you feel ANY heat, it is not out."
      }
    ],
    "doNot": [
      "Do NOT just kick dirt over glowing coals."
    ],
    "keywords": [
      "extinguish",
      "wildfire",
      "ashes",
      "campfire"
    ]
  },
  {
    "id": "emergency-space-blanket",
    "title": "Maximizing a Mylar Emergency Blanket",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Reflects up to 80% of radiant body heat when used with an air gap.",
    "steps": [
      {
        "text": "Wrap loosely like a cape with head covered (leave face open to breathe) to trap warm air."
      },
      {
        "text": "Use behind a lean-to wall as a radiant heat reflector from a small fire."
      },
      {
        "text": "In blistering sun, rig overhead as a shiny shade canopy."
      }
    ],
    "doNot": [
      "Do NOT wrap directly around soaked wet clothes without changing or insulating first."
    ],
    "keywords": [
      "mylar",
      "space blanket",
      "foil",
      "hypothermia"
    ]
  },
  {
    "id": "vehicle-cold-shelter",
    "title": "Stranded in a Vehicle (Winter/Storm)",
    "category": "Shelter & Fire",
    "severity": "High",
    "sourceBadge": "Ready.gov / FM 3-05.70",
    "summary": "Your car is a metal windproof shelter and far easier for rescuers to spot than a lone hiker.",
    "steps": [
      {
        "text": "Stay with the vehicle unless visible shelter is within short walking distance."
      },
      {
        "text": "Run engine/heater only 10 minutes per hour — ALWAYS clear snow/mud from tailpipe first."
      },
      {
        "text": "Crack a downwind window 2 cm while engine runs to prevent carbon monoxide buildup."
      },
      {
        "text": "Tie a bright cloth to the antenna/mirror and turn on dome light briefly at night when engine runs."
      }
    ],
    "doNot": [
      "Do NOT sleep with the engine running continuously in snow or mud."
    ],
    "keywords": [
      "car",
      "stranded",
      "vehicle",
      "storm",
      "winter"
    ]
  },
  {
    "id": "essential-knots-bowline",
    "title": "Essential Knot: Bowline (Non-Slip Loop)",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Forms a secure loop that never slips under load and unties easily afterward.",
    "steps": [
      {
        "text": "Form a small overhand loop ('rabbit hole') in the standing line."
      },
      {
        "text": "Pass the working end up through the hole, around behind the standing line, and back down through the hole."
      },
      {
        "text": "Pull standing line and loop snug to dress the knot."
      }
    ],
    "doNot": [
      "Do NOT leave an excessively short tail — leave at least 10 cm."
    ],
    "keywords": [
      "knot",
      "bowline",
      "rope",
      "cordage"
    ]
  },
  {
    "id": "essential-knots-tautline",
    "title": "Essential Knot: Taut-Line Hitch (Adjustable)",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Sliding friction knot to tighten tarp guy-lines and tent stakes.",
    "steps": [
      {
        "text": "Wrap working end around stake/tree."
      },
      {
        "text": "Make two rolling coils inside the loop around the standing line."
      },
      {
        "text": "Make one final half-hitch outside the coils in the same direction."
      },
      {
        "text": "Slide the knot along the standing line to tighten or loosen tension."
      }
    ],
    "doNot": [
      "Do NOT reverse the direction of the final half-hitch or it will slip."
    ],
    "keywords": [
      "knot",
      "tautline",
      "tarp",
      "guyline"
    ]
  },
  {
    "id": "essential-knots-clove",
    "title": "Essential Knot: Clove Hitch (Quick Post Tie)",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Fast binding knot to start shelter lashings on a pole or tree.",
    "steps": [
      {
        "text": "Wrap rope around the pole, cross over itself, wrap a second time, and tuck end under the second wrap."
      },
      {
        "text": "Pull both ends tightly against the pole."
      },
      {
        "text": "Add two half-hitches to lock if tension will fluctuate."
      }
    ],
    "doNot": [
      "Do NOT rely on an unlocked clove hitch alone on smooth slippery poles."
    ],
    "keywords": [
      "knot",
      "clove hitch",
      "lashing",
      "pole"
    ]
  },
  {
    "id": "shade-shelter-desert",
    "title": "Desert Double-Layer Shade Canopy",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Reduces temperatures underneath by 10–15°C in open sun.",
    "steps": [
      {
        "text": "Pitch a tarp at least 1 meter off the ground with all sides open for breeze."
      },
      {
        "text": "If a second tarp/cloth is available, rig it 30 cm above the first to create an insulating air gap."
      },
      {
        "text": "Dig down 30 cm beneath the shade — subsurface sand is noticeably cooler."
      }
    ],
    "doNot": [
      "Do NOT enclose all four sides in hot weather."
    ],
    "keywords": [
      "desert",
      "shade",
      "sun",
      "canopy"
    ]
  },
  {
    "id": "candle-warmth-vent",
    "title": "Indoor Emergency Candle / Heater Safety",
    "category": "Shelter & Fire",
    "severity": "High",
    "sourceBadge": "Ready.gov",
    "summary": "Safe supplemental warmth during winter blackouts.",
    "steps": [
      {
        "text": "Place candles only in sturdy non-flammable holders on flat surfaces away from curtains/bedding."
      },
      {
        "text": "Focus everyone into ONE small interior room to share body heat and hang blankets over windows/doorways."
      },
      {
        "text": "Always extinguish open flames before sleeping."
      }
    ],
    "doNot": [
      "Do NOT use gas ovens, charcoal grills, or camping stoves to heat indoor rooms."
    ],
    "keywords": [
      "candle",
      "heater",
      "blackout",
      "winter"
    ]
  },
  {
    "id": "clothing-layering-system",
    "title": "3-Layer Survival Clothing System",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Prevents sweat soaking inside while blocking wind and rain outside.",
    "steps": [
      {
        "text": "Base Layer: Moisture-wicking synthetic or merino wool against skin (never cotton)."
      },
      {
        "text": "Mid Layer: Insulating fleece, wool sweater, or down to trap warm air."
      },
      {
        "text": "Outer Shell: Waterproof, windproof breathable jacket."
      },
      {
        "text": "Vent layers BEFORE you start sweating heavily during exertion."
      }
    ],
    "doNot": [
      "Do NOT let yourself sweat heavily in freezing weather."
    ],
    "keywords": [
      "layers",
      "clothing",
      "wool",
      "cold"
    ]
  },
  {
    "id": "improvised-cordage",
    "title": "Making Emergency Cordage",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "When paracord is missing, everyday items provide strong lashings.",
    "steps": [
      {
        "text": "Shoelaces, paracord inner strands, torn cotton t-shirt strips braided tightly."
      },
      {
        "text": "Natural: inner bark of willow/hibiscus, green vines, or fibrous palm/agave leaves twisted via reverse-wrap."
      }
    ],
    "doNot": [
      "Do NOT use brittle dead vines for load-bearing shelter ridgepoles."
    ],
    "keywords": [
      "cordage",
      "rope",
      "paracord",
      "vines"
    ]
  },
  {
    "id": "smoke-free-dakota-hole",
    "title": "Dakota Fire Hole (High-Wind Cooking)",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Burns hotter with less wood and resists high winds.",
    "steps": [
      {
        "text": "Dig a vertical fire chamber ~30 cm deep and 25 cm wide in firm soil."
      },
      {
        "text": "Dig an angled air-intake tunnel 30 cm upwind connecting to the bottom of the fire pit."
      },
      {
        "text": "Feed dry wood into main pit; wind forces steady draft for efficient boiling."
      }
    ],
    "doNot": [
      "Do NOT dig in dry peat or root-tangled forest duff."
    ],
    "keywords": [
      "dakota",
      "fire pit",
      "wind",
      "cooking"
    ]
  },
  {
    "id": "morse-sos-signal",
    "title": "International SOS Morse Code (· · · — — — · · ·)",
    "category": "Navigation & Signaling",
    "severity": "High",
    "sourceBadge": "FM 3-05.70 / IFRC",
    "summary": "Universally recognized distress call via flashlight, whistle, mirror, or horn.",
    "steps": [
      {
        "text": "3 SHORT signals (0.3s each), pause 0.5s."
      },
      {
        "text": "3 LONG signals (1.0s each), pause 0.5s."
      },
      {
        "text": "3 SHORT signals (0.3s each), pause 3 seconds, then repeat."
      },
      {
        "text": "Rule of Threes: 3 whistle blasts, 3 fires in a triangle, or 3 horn honks also signal distress universally."
      }
    ],
    "doNot": [
      "Do NOT flash continuously without pauses."
    ],
    "keywords": [
      "sos",
      "morse",
      "whistle",
      "flashlight",
      "signal"
    ]
  },
  {
    "id": "plus-code-location",
    "title": "Sharing Offline GPS Plus Codes",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "Google OLC / NDMA",
    "summary": "Works 100% offline using your phone's GPS chip even with zero SIM or map tiles.",
    "steps": [
      {
        "text": "Stand under open sky for 15–30 seconds so GPS locks cleanly."
      },
      {
        "text": "Copy your 10-character Plus Code or decimal Lat/Lon from the Emergency tab."
      },
      {
        "text": "Send via SMS when even 1 bar of signal briefly appears."
      }
    ],
    "doNot": [
      "Do NOT turn off Location/GPS to save battery if you are lost — keep phone in Airplane Mode with GPS on."
    ],
    "keywords": [
      "gps",
      "plus code",
      "coordinates",
      "location",
      "lost"
    ]
  },
  {
    "id": "shadow-stick-compass",
    "title": "Sun Shadow-Stick Compass",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Finds True East–West within 15 minutes using sunlight and a straight stick.",
    "steps": [
      {
        "text": "Push a straight 1-meter stick upright into level ground in full sun."
      },
      {
        "text": "Mark the tip of its shadow with a stone (Point 1 = West)."
      },
      {
        "text": "Wait 15–20 minutes as the shadow moves; mark the new shadow tip with a second stone (Point 2 = East)."
      },
      {
        "text": "A line from Stone 1 to Stone 2 points roughly West → East; stand with Stone 1 on your left to face North (Northern Hemisphere)."
      }
    ],
    "doNot": [
      "Do NOT use near steep slopes where shadow distortion skews direction."
    ],
    "keywords": [
      "compass",
      "sun",
      "shadow",
      "east",
      "north"
    ]
  },
  {
    "id": "polaris-north-star",
    "title": "Finding True North with Polaris (Night)",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Reliable nighttime navigation in the Northern Hemisphere.",
    "steps": [
      {
        "text": "Locate the Big Dipper (Ursa Major) — 7 bright stars shaped like a ladle."
      },
      {
        "text": "Find the two 'Pointer Stars' forming the outer edge of the ladle's cup."
      },
      {
        "text": "Trace a straight imaginary line upward from the bottom pointer through the top pointer ~5× the distance between them."
      },
      {
        "text": "That bright star is Polaris (North Star); drop straight down to the horizon for True North."
      }
    ],
    "doNot": [
      "Do NOT mistake the Little Dipper's faint stars for Polaris."
    ],
    "keywords": [
      "north star",
      "polaris",
      "stars",
      "night",
      "navigation"
    ]
  },
  {
    "id": "signal-mirror-aim",
    "title": "Aiming a Signal Mirror at Aircraft",
    "category": "Navigation & Signaling",
    "severity": "High",
    "sourceBadge": "FM 3-05.70",
    "summary": "A reflected sun flash is visible to search aircraft from over 15–30 km away.",
    "steps": [
      {
        "text": "Hold any mirror, phone screen, or shiny metal lid near your cheek."
      },
      {
        "text": "Extend your free hand toward the aircraft/horizon and make a 'V' with two fingers framing the aircraft."
      },
      {
        "text": "Tilt the mirror until sunlight hits your fingers/V, then sweep slowly back and forth across the V."
      },
      {
        "text": "Flash in bursts of 3 so pilots recognize an intentional distress signal."
      }
    ],
    "doNot": [
      "Do NOT aim steadily at a pilot's eyes during close low-altitude approach."
    ],
    "keywords": [
      "mirror",
      "signal",
      "aircraft",
      "helicopter",
      "rescue"
    ]
  },
  {
    "id": "ground-to-air-symbols",
    "title": "Ground-to-Air Rescue Signals",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70 / ICAO",
    "summary": "Giant high-contrast symbols laid with logs, rocks, or trampled snow/sand.",
    "steps": [
      {
        "text": "Make symbols at least 3 meters tall with maximum color contrast against ground."
      },
      {
        "text": "V = Require Assistance."
      },
      {
        "text": "X = Require Medical Assistance."
      },
      {
        "text": "→ (Arrow) = Proceeding in this direction."
      },
      {
        "text": "LL = All is well."
      }
    ],
    "doNot": [
      "Do NOT build signals under tree canopy where aircraft cannot see them."
    ],
    "keywords": [
      "ground to air",
      "symbols",
      "helicopter",
      "rescue",
      "v",
      "x"
    ]
  },
  {
    "id": "stop-lost-protocol",
    "title": "Lost in the Wild: S.T.O.P. Rule",
    "category": "Navigation & Signaling",
    "severity": "High",
    "sourceBadge": "FM 3-05.70 / SAR",
    "summary": "Panic and aimless wandering are the main reasons lost hikers aren't found quickly.",
    "steps": [
      {
        "text": "S – Sit down immediately; take 5 slow breaths and drink water."
      },
      {
        "text": "T – Think: Recall your last known landmark, trail fork, and daylight remaining."
      },
      {
        "text": "O – Observe: Check phone GPS/battery, map, compass, weather, and nearby shelter."
      },
      {
        "text": "P – Plan: If unsure of route, STAY PUT where rescuers can find you."
      }
    ],
    "doNot": [
      "Do NOT keep running downhill in the dark hoping to hit a road."
    ],
    "keywords": [
      "lost",
      "stop",
      "hiking",
      "search and rescue"
    ]
  },
  {
    "id": "whistle-vs-shouting",
    "title": "Why a Whistle Beats Shouting",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "SAR / FM 3-05.70",
    "summary": "Human voices fade after 100 meters and hoarsen fast; a pea-less whistle carries 1+ km.",
    "steps": [
      {
        "text": "Blow 3 sharp blasts, pause 10 seconds, and listen carefully for replies."
      },
      {
        "text": "Repeat every 2–3 minutes when searchers may be in earshot."
      },
      {
        "text": "Use the built-in Emergency Audio Siren in Cactus Field if you have no physical whistle."
      }
    ],
    "doNot": [
      "Do NOT waste energy screaming continuously into the wind."
    ],
    "keywords": [
      "whistle",
      "siren",
      "sound",
      "rescue"
    ]
  },
  {
    "id": "watch-sun-compass",
    "title": "Analog Watch Sun Direction Method",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Quick rough direction check in the Northern Hemisphere.",
    "steps": [
      {
        "text": "Hold an analog watch flat (or draw the current clock hands on paper)."
      },
      {
        "text": "Point the HOUR hand directly at the sun."
      },
      {
        "text": "Bisect the smaller angle between the hour hand and 12 o'clock — that midpoint points roughly SOUTH."
      }
    ],
    "doNot": [
      "Do NOT forget to subtract 1 hour if Daylight Saving Time is active."
    ],
    "keywords": [
      "watch",
      "sun",
      "south",
      "direction"
    ]
  },
  {
    "id": "pace-counting-distance",
    "title": "Estimating Distance by Pace Count",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Tracks how far you have traveled without GPS.",
    "steps": [
      {
        "text": "Count every time your LEFT foot strikes the ground (1 pace = 2 steps)."
      },
      {
        "text": "For most adults on flat ground, 60–65 paces ≈ 100 meters."
      },
      {
        "text": "Keep track of each 100m by moving a pebble between pockets or tying a knot."
      }
    ],
    "doNot": [
      "Do NOT assume flat-ground pace count is identical uphill."
    ],
    "keywords": [
      "pace",
      "distance",
      "walk",
      "navigation"
    ]
  },
  {
    "id": "handrail-backstop-nav",
    "title": "Handrails & Backstops (Terrain Navigation)",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Simple terrain features keep you oriented without staring at a compass.",
    "steps": [
      {
        "text": "Handrail: Follow an obvious linear feature like a stream, ridgeline, power line, or fence."
      },
      {
        "text": "Backstop: Identify a major crossing feature beyond your target so you know if you overshot."
      },
      {
        "text": "Aiming Off: Deliberately aim slightly left or right of a bridge/camp on a road so you know which way to turn."
      }
    ],
    "doNot": [
      "Do NOT follow a stream down a steep unfamiliar waterfall canyon."
    ],
    "keywords": [
      "handrail",
      "terrain",
      "map",
      "trail"
    ]
  },
  {
    "id": "smoke-signal-fire",
    "title": "Daytime Smoke vs. Nighttime Flame Signals",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "High-visibility fire signaling for aircraft or distant towers.",
    "steps": [
      {
        "text": "Build 3 small fires in a triangle or straight line (30m apart) in an open clearing."
      },
      {
        "text": "DAYTIME: Toss green leafy branches, damp moss, or rubber scrap onto hot coals for thick smoke."
      },
      {
        "text": "NIGHTTIME: Use dry wood for bright tall flames."
      }
    ],
    "doNot": [
      "Do NOT leave signal fires unattended or near dry forest timber."
    ],
    "keywords": [
      "smoke",
      "signal fire",
      "rescue",
      "triangle"
    ]
  },
  {
    "id": "phone-battery-survival",
    "title": "Extending Phone Battery for 72+ Hours",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "Your phone is your GPS, flashlight, medical manual, and emergency radio.",
    "steps": [
      {
        "text": "Switch to Airplane Mode immediately when there is zero cell signal."
      },
      {
        "text": "Drop screen brightness to minimum, disable Bluetooth/Wi-Fi/background sync, and use dark AMOLED mode."
      },
      {
        "text": "Turn cellular ON for 2 minutes only at the top of each hour on high ground to send/receive SMS."
      }
    ],
    "doNot": [
      "Do NOT leave cellular roaming on in dead zones overnight."
    ],
    "keywords": [
      "battery",
      "phone",
      "airplane mode",
      "power"
    ]
  },
  {
    "id": "sms-over-voice",
    "title": "Why SMS Beats Voice Calls in Disasters",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "NDMA / FEMA",
    "summary": "Congested cell towers drop voice calls while brief SMS packets slip through.",
    "steps": [
      {
        "text": "Send ONE concise text with: Who you are, Status ('Safe'/'Injured'), Exact Plus Code/location, and Battery %."
      },
      {
        "text": "Designate one out-of-area family contact who relays updates to everyone else."
      },
      {
        "text": "Avoid video calls and large media uploads during regional disasters."
      }
    ],
    "doNot": [
      "Do NOT redial 112/family nonstop if circuits are busy."
    ],
    "keywords": [
      "sms",
      "text",
      "network",
      "congestion"
    ]
  },
  {
    "id": "southern-cross-nav",
    "title": "Finding South Using the Southern Cross",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Nighttime navigation below the equator.",
    "steps": [
      {
        "text": "Locate the kite-shaped Southern Cross (Crux) constellation."
      },
      {
        "text": "Extend the long axis of the cross 4.5× downward from the foot star."
      },
      {
        "text": "Drop vertically to the horizon for approximate True South."
      }
    ],
    "doNot": [
      "Do NOT confuse the fainter False Cross nearby with Crux."
    ],
    "keywords": [
      "southern cross",
      "stars",
      "south",
      "night"
    ]
  },
  {
    "id": "high-ground-signal",
    "title": "Finding Cell Signal in Remote Areas",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "SAR",
    "summary": "Radio waves travel line-of-sight and bounce off valleys.",
    "steps": [
      {
        "text": "Move to an open ridge, hilltop, or upper building floor facing the nearest town/highway."
      },
      {
        "text": "Hold phone steady in the open air away from metal walls."
      },
      {
        "text": "Send a pre-typed SMS with your GPS Plus Code the instant 1 bar appears."
      }
    ],
    "doNot": [
      "Do NOT climb dangerous cliffs or trees just to hunt for signal."
    ],
    "keywords": [
      "signal",
      "cell",
      "ridge",
      "sms"
    ]
  },
  {
    "id": "helicopter-lz-safety",
    "title": "Preparing a Helicopter Landing Zone (LZ)",
    "category": "Navigation & Signaling",
    "severity": "High",
    "sourceBadge": "SAR / NDMA",
    "summary": "Improperly cleared LZs cause rotor strikes or flying debris injuries.",
    "steps": [
      {
        "text": "Choose a flat, firm open area at least 30×30 meters free of overhead wires, poles, and loose tarps/trash."
      },
      {
        "text": "Stand upwind with your back to the wind, arms raised in a 'Y' (Yes, land here)."
      },
      {
        "text": "Shield eyes from rotor wash and wait until the crew waves you forward before approaching from the FRONT."
      }
    ],
    "doNot": [
      "Do NOT ever approach a helicopter from the rear tail rotor or uphill side."
    ],
    "keywords": [
      "helicopter",
      "landing",
      "lz",
      "rescue"
    ]
  },
  {
    "id": "weather-cloud-signs",
    "title": "Reading Approaching Storm Signs",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Early weather reading gives you 2–6 hours to build shelter.",
    "steps": [
      {
        "text": "Towering anvil-shaped cumulonimbus clouds = imminent thunderstorm, lightning, and sudden downdrafts."
      },
      {
        "text": "Rapidly falling barometer/wind shift + darkening low clouds = approaching front/rain."
      },
      {
        "text": "Sudden eerie calm and greenish sky = severe hail or cyclone/tornado risk."
      }
    ],
    "doNot": [
      "Do NOT cross swollen streams when dark storm clouds sit over upstream hills."
    ],
    "keywords": [
      "weather",
      "clouds",
      "storm",
      "forecast"
    ]
  },
  {
    "id": "estimating-daylight",
    "title": "Estimating Remaining Daylight with Your Hand",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Know how many minutes remain before dark to stop and make camp.",
    "steps": [
      {
        "text": "Extend your arm fully toward the sun with fingers horizontal and closed."
      },
      {
        "text": "Place the bottom of your pinky finger right on the horizon."
      },
      {
        "text": "Count how many finger-widths fit between the horizon and the bottom of the sun."
      },
      {
        "text": "Each finger-width ≈ 15 minutes of daylight remaining (4 fingers ≈ 1 hour)."
      }
    ],
    "doNot": [
      "Do NOT stare directly into the bright sun — glance beside it."
    ],
    "keywords": [
      "daylight",
      "sunset",
      "time",
      "hand"
    ]
  },
  {
    "id": "trail-marking-signpost",
    "title": "Leaving Clear Markers for Rescuers",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "SAR",
    "summary": "Helps search teams track your exact direction if you must relocate.",
    "steps": [
      {
        "text": "Tie bright cloth strips at eye level or arrange stones/sticks into a clear arrow pointing your travel direction."
      },
      {
        "text": "Leave a short written note inside a waterproof bag stating time, headcount, condition, and destination."
      }
    ],
    "doNot": [
      "Do NOT relocate after rescuers are already searching your last known spot unless unsafe."
    ],
    "keywords": [
      "markers",
      "trail",
      "rescue",
      "arrow"
    ]
  },
  {
    "id": "cyclone-preparation",
    "title": "Cyclone / Hurricane Shelter Protocol",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA India / Ready.gov",
    "summary": "Wind-borne debris and storm surge are the main killers during landfall.",
    "steps": [
      {
        "text": "Evacuate coastal/low-lying surge zones early when official orders issue.",
        "critical": true
      },
      {
        "text": "Board/tape windows, move loose outdoor items inside, charge power banks, and fill drinking water."
      },
      {
        "text": "Shelter in an interior windowless ground-floor room away from glass."
      },
      {
        "text": "Beware the EYE of the storm — a sudden calm lasts 10–40 min before violent winds return."
      }
    ],
    "doNot": [
      "Do NOT go outside during the calm eye of a cyclone.",
      "Do NOT touch fallen wet power lines after the storm."
    ],
    "keywords": [
      "cyclone",
      "hurricane",
      "typhoon",
      "storm surge",
      "wind"
    ]
  },
  {
    "id": "flash-flood-action",
    "title": "Flash Flood: Turn Around, Don't Drown",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / Ready.gov",
    "summary": "Just 15 cm of fast water knocks an adult down; 30 cm floats most cars.",
    "steps": [
      {
        "text": "Move immediately to higher ground — do not wait for official orders if water is rising fast.",
        "critical": true
      },
      {
        "text": "Never walk, swim, or drive through moving floodwater."
      },
      {
        "text": "If trapped in a building, move to the highest level (NOT a closed attic without roof escape)."
      },
      {
        "text": "If trapped in a stalled car in rising water, abandon it immediately and move to high ground."
      }
    ],
    "doNot": [
      "Do NOT drive around road-closed barricades or across flooded causeways."
    ],
    "keywords": [
      "flood",
      "flash flood",
      "water",
      "car",
      "high ground"
    ]
  },
  {
    "id": "tsunami-warning",
    "title": "Tsunami Natural Warning & Evacuation",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / NOAA",
    "summary": "Natural signs arrive faster than sirens along nearby coastlines.",
    "steps": [
      {
        "text": "Immediate natural triggers: Strong coastal earthquake (>20s shaking), loud ocean roar, or sudden abnormal sea retreat.",
        "critical": true
      },
      {
        "text": "Evacuate IMMEDIATELY on foot inland or uphill at least 30 meters above sea level (or 3+ km inland)."
      },
      {
        "text": "If trapped on flat coast, climb to the 4th+ floor of a reinforced concrete building."
      },
      {
        "text": "Stay on high ground for hours — subsequent waves are often larger."
      }
    ],
    "doNot": [
      "Do NOT go down to the beach to watch receding water or gather stranded fish."
    ],
    "keywords": [
      "tsunami",
      "wave",
      "coast",
      "earthquake",
      "sea"
    ]
  },
  {
    "id": "house-fire-escape",
    "title": "Indoor Building Fire Escape",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / Red Cross",
    "summary": "Toxic smoke kills faster than flames — you often have under 2 minutes to exit.",
    "steps": [
      {
        "text": "Shout 'FIRE!', alert everyone, and leave immediately — do not stop to pack belongings.",
        "critical": true
      },
      {
        "text": "Stay LOW (crawl under the smoke where cooler cleaner air stays)."
      },
      {
        "text": "Feel closed doors with the BACK of your hand before opening — if hot, use an alternate exit."
      },
      {
        "text": "If trapped, close the door, seal bottom cracks with wet towels, call 112, and signal from a window."
      },
      {
        "text": "Once out, stay out and meet at your family assembly point."
      }
    ],
    "doNot": [
      "Do NOT use elevators during a fire.",
      "Do NOT re-enter a burning building."
    ],
    "keywords": [
      "fire",
      "house fire",
      "smoke",
      "escape"
    ]
  },
  {
    "id": "landslide-signs",
    "title": "Landslide & Mudslide Response",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / Ready.gov",
    "summary": "Heavy monsoon rain on steep deforested slopes triggers sudden debris flows.",
    "steps": [
      {
        "text": "Warning signs: Tilting trees/poles, new cracks in ground/walls, sudden muddy creek surge, or deep rumbling sound.",
        "critical": true
      },
      {
        "text": "Evacuate perpendicular to the slide path (to the sides), not downhill ahead of it."
      },
      {
        "text": "If escape is impossible, curl tightly into a ball and protect your head."
      },
      {
        "text": "Stay away from the slide zone afterward — secondary slides frequently follow."
      }
    ],
    "doNot": [
      "Do NOT cross a bridge over a surging mudslide stream."
    ],
    "keywords": [
      "landslide",
      "mudslide",
      "hills",
      "monsoon"
    ]
  },
  {
    "id": "gas-leak-response",
    "title": "LPG / Natural Gas Leak Emergency",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / Fire Safety",
    "summary": "A single light switch spark can ignite accumulated LPG gas.",
    "steps": [
      {
        "text": "Extinguish open flames and turn off the cylinder regulator/main valve if safe.",
        "critical": true
      },
      {
        "text": "Open all doors and windows wide for immediate cross-ventilation."
      },
      {
        "text": "Evacuate everyone outdoors and call gas emergency / 112 from OUTSIDE."
      },
      {
        "text": "Do NOT touch ANY electrical switches, doorbells, fans, or phones inside the room."
      }
    ],
    "doNot": [
      "Do NOT turn lights/fans ON or OFF inside a gas-filled room."
    ],
    "keywords": [
      "gas leak",
      "lpg",
      "cylinder",
      "smell",
      "explosion"
    ]
  },
  {
    "id": "wildfire-evacuation",
    "title": "Wildfire Evacuation & Ember Defense",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "Ready.gov",
    "summary": "Wind-blown embers ignite homes miles ahead of the main flame front.",
    "steps": [
      {
        "text": "Evacuate immediately when 'Go' order issues — wear cotton/wool long sleeves, pants, sturdy boots, and N95 mask.",
        "critical": true
      },
      {
        "text": "Close all windows, vents, and interior doors; shut off gas if time permits."
      },
      {
        "text": "If trapped in a vehicle: park in a cleared area away from brush, close windows/vents, crouch below window level under a wool blanket, and call 112."
      }
    ],
    "doNot": [
      "Do NOT wear synthetic/polyester athletic clothes near fire (melts onto skin)."
    ],
    "keywords": [
      "wildfire",
      "forest fire",
      "evacuate",
      "embers"
    ]
  },
  {
    "id": "crowd-crush-survival",
    "title": "Surviving a Crowd Crush / Stampede",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "Crowd Safety / NDMA",
    "summary": "Compressive asphyxia happens while standing upright if chest expansion is blocked.",
    "steps": [
      {
        "text": "Spot warning density early (>5 people/m²) and angle diagonally toward the outer edges immediately.",
        "critical": true
      },
      {
        "text": "Keep hands up in a boxer's stance across your chest to protect a 5–10 cm breathing space for your ribs."
      },
      {
        "text": "Move WITH the flow diagonally toward exits — never push against a wave."
      },
      {
        "text": "Keep feet planted; if you drop a phone/shoe, LEAVE IT — bending down is fatal."
      }
    ],
    "doNot": [
      "Do NOT scream continuously or push against people in front of you."
    ],
    "keywords": [
      "stampede",
      "crowd",
      "crush",
      "festival",
      "concert"
    ]
  },
  {
    "id": "trapped-under-rubble",
    "title": "Trapped Under Earthquake Rubble",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / FEMA",
    "summary": "Conserve oxygen and help K9/acoustic rescue teams locate you.",
    "steps": [
      {
        "text": "Cover nose and mouth with cloth/shirt to filter dust.",
        "critical": true
      },
      {
        "text": "Do NOT light matches or lighters (gas leak risk)."
      },
      {
        "text": "Tap rhythmically in sets of 3 on a pipe or wall — acoustic sensors detect tapping far better than shouting."
      },
      {
        "text": "Shout only as a last resort when you hear rescuers nearby."
      }
    ],
    "doNot": [
      "Do NOT kick up heavy dust clouds unnecessarily."
    ],
    "keywords": [
      "rubble",
      "trapped",
      "collapse",
      "earthquake"
    ]
  },
  {
    "id": "tornado-windstorm",
    "title": "Severe Windstorm / Tornado Shelter",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "Ready.gov",
    "summary": "Flying debris causes nearly all severe windstorm fatalities.",
    "steps": [
      {
        "text": "Move to a basement, storm cellar, or lowest-floor interior windowless bathroom/hallway.",
        "critical": true
      },
      {
        "text": "Get under a sturdy table/workbench and cover head with pillows, mattress, or helmet."
      },
      {
        "text": "Abandon mobile homes/tin sheds early for sturdy reinforced buildings."
      }
    ],
    "doNot": [
      "Do NOT shelter under a highway overpass."
    ],
    "keywords": [
      "tornado",
      "windstorm",
      "hail",
      "shelter"
    ]
  },
  {
    "id": "chemical-spill-shelter",
    "title": "Hazardous Chemical Spill (Shelter-in-Place)",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "Ready.gov / NDMA",
    "summary": "When a highway tanker or factory leaks toxic gas nearby, sealing indoors can be safer than fleeing through the cloud.",
    "steps": [
      {
        "text": "Move inside immediately, close and lock all windows/doors, and turn OFF AC/fans/exhausts.",
        "critical": true
      },
      {
        "text": "Move to an interior room (upper floor for heavy gases like chlorine)."
      },
      {
        "text": "Seal door/window gaps with duct tape and damp towels."
      },
      {
        "text": "Monitor official radio/SMS alerts for 'All Clear' before ventilating."
      }
    ],
    "doNot": [
      "Do NOT drive toward or through a visible colored vapor plume."
    ],
    "keywords": [
      "hazmat",
      "chemical spill",
      "shelter in place",
      "gas"
    ]
  },
  {
    "id": "volcanic-ash-safety",
    "title": "Volcanic Ashfall Protection",
    "category": "Natural Disasters",
    "severity": "High",
    "sourceBadge": "WHO / USGS",
    "summary": "Volcanic ash consists of microscopic abrasive glass shards, not soft soot.",
    "steps": [
      {
        "text": "Stay indoors with windows/vents sealed; wear N95 mask and goggles outdoors."
      },
      {
        "text": "Avoid driving (ash destroys engines and turns roads slippery when wet)."
      },
      {
        "text": "Clear heavy wet ash off flat roofs carefully before collapse."
      }
    ],
    "doNot": [
      "Do NOT wear contact lenses during ashfall."
    ],
    "keywords": [
      "volcano",
      "ash",
      "mask",
      "eruption"
    ]
  },
  {
    "id": "dam-failure-flood",
    "title": "Upstream Dam or Embankment Breach",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA",
    "summary": "Water arrives as a high-velocity wall with almost zero time.",
    "steps": [
      {
        "text": "Climb immediately to the highest nearby terrain on foot — do not get stuck in valley traffic.",
        "critical": true
      },
      {
        "text": "Never return to low ground until officials confirm full structural clearance."
      }
    ],
    "doNot": [
      "Do NOT stop to gather valuables when dam sirens sound."
    ],
    "keywords": [
      "dam",
      "breach",
      "flood",
      "evacuate"
    ]
  },
  {
    "id": "building-collapse-signs",
    "title": "Structural Danger Signs After Quake/Flood",
    "category": "Natural Disasters",
    "severity": "High",
    "sourceBadge": "NDMA",
    "summary": "Inspect carefully before re-entering damaged buildings.",
    "steps": [
      {
        "text": "Watch for diagonal X-cracks in load-bearing columns, sagging ceilings, jammed doors, or leaning walls."
      },
      {
        "text": "Shut off main electricity if water reached outlets and shut off gas if smelling odor."
      },
      {
        "text": "Evacuate immediately if creaking or cracking sounds occur."
      }
    ],
    "doNot": [
      "Do NOT re-enter a severely cracked building to retrieve belongings."
    ],
    "keywords": [
      "building",
      "cracks",
      "collapse",
      "inspection"
    ]
  },
  {
    "id": "active-threat-run-hide",
    "title": "Active Threat: Run, Hide, Fight",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "Ready.gov",
    "summary": "Decisive survival framework for active violent threats.",
    "steps": [
      {
        "text": "RUN: Evacuate immediately via safest route, leave belongings behind, help others if safe.",
        "critical": true
      },
      {
        "text": "HIDE: If exit blocked, lock/barricade door with heavy furniture, turn off lights, silence phone completely (no vibrate), stay out of sight behind solid cover."
      },
      {
        "text": "FIGHT: Only as an absolute last resort when life is in imminent danger — commit fully with improvised objects."
      }
    ],
    "doNot": [
      "Do NOT huddle in open hallways or film the incident."
    ],
    "keywords": [
      "active threat",
      "run hide fight",
      "lockdown",
      "safety"
    ]
  },
  {
    "id": "elevator-stuck-protocol",
    "title": "Trapped in a Stalled Elevator",
    "category": "Natural Disasters",
    "severity": "Standard",
    "sourceBadge": "Fire Safety",
    "summary": "Elevators have multiple mechanical brakes and air vents — staying inside is safest.",
    "steps": [
      {
        "text": "Press the emergency alarm/intercom button and call building security/112."
      },
      {
        "text": "Sit down to stay calm and conserve phone battery."
      },
      {
        "text": "Wait for trained firefighters/technicians to unlock the doors."
      }
    ],
    "doNot": [
      "Do NOT pry open doors and climb out between floors."
    ],
    "keywords": [
      "elevator",
      "lift",
      "stuck",
      "trapped"
    ]
  },
  {
    "id": "sinking-vehicle-escape",
    "title": "Escaping a Vehicle Submerged in Water",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "Red Cross / SAR",
    "summary": "You have ~30–60 seconds before water pressure pins doors shut.",
    "steps": [
      {
        "text": "UNBUCKLE seatbelt immediately.",
        "critical": true
      },
      {
        "text": "OPEN or BREAK a SIDE window immediately (front windshields are laminated and won't shatter)."
      },
      {
        "text": "Help children out first, then swim out through the window."
      }
    ],
    "doNot": [
      "Do NOT waste precious seconds calling 112 before escaping the sinking car."
    ],
    "keywords": [
      "car in water",
      "submerged",
      "window",
      "escape"
    ]
  },
  {
    "id": "downed-power-line-car",
    "title": "Power Line Fallen on Your Car",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "NDMA / Utility Safety",
    "summary": "Tires insulate you inside; stepping out normally bridges high voltage to ground.",
    "steps": [
      {
        "text": "STAY INSIDE the vehicle and call 112/power utility — warn bystanders to stay 10m away.",
        "critical": true
      },
      {
        "text": "Exit ONLY if the car catches fire: open door, stand on sill without touching ground, JUMP clear with BOTH feet together, then shuffle/hop away keeping feet touching until 10m clear."
      }
    ],
    "doNot": [
      "Do NOT touch the car body and the ground at the same time."
    ],
    "keywords": [
      "power line",
      "car",
      "voltage",
      "shuffle"
    ]
  },
  {
    "id": "radiation-fallout-rule",
    "title": "Nuclear / Radiological Fallout (Get Inside)",
    "category": "Natural Disasters",
    "severity": "Critical",
    "sourceBadge": "Ready.gov",
    "summary": "Fallout intensity drops by ~90% in the first 7 hours and ~99% by 48 hours.",
    "steps": [
      {
        "text": "Get INSIDE the center of a concrete/brick building or basement immediately.",
        "critical": true
      },
      {
        "text": "Remove outer dusty clothes and seal in a bag; wash skin/hair with soap and water (NO hair conditioner)."
      },
      {
        "text": "Stay inside for at least 24–48 hours monitoring emergency radio."
      }
    ],
    "doNot": [
      "Do NOT use hair conditioner or rub skin raw while decontaminating."
    ],
    "keywords": [
      "radiation",
      "fallout",
      "nuclear",
      "shelter"
    ]
  },
  {
    "id": "72-hour-gobag",
    "title": "72-Hour Emergency Go-Bag Essentials",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov / NDMA",
    "summary": "Grab-and-go backpack ready by the door for sudden evacuation.",
    "steps": [
      {
        "text": "Water (3L/person) + purification tablets + compact filter."
      },
      {
        "text": "Non-perishable ready-to-eat food (nuts, energy bars, biscuits, canned goods + opener)."
      },
      {
        "text": "Headlamp/flashlight + spare batteries + 20,000 mAh power bank + cables."
      },
      {
        "text": "First-aid kit + 7-day personal prescription meds + N95 masks + whistle."
      },
      {
        "text": "Waterproof pouch with ID copies, cash in small bills, and printed ICE phone numbers."
      }
    ],
    "doNot": [
      "Do NOT pack heavy items you cannot carry briskly for 3 km."
    ],
    "keywords": [
      "go bag",
      "bug out",
      "72 hour",
      "kit",
      "prep"
    ]
  },
  {
    "id": "power-outage-appliances",
    "title": "Protecting Electronics During Blackouts",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "Power restoration surges fry refrigerators, chargers, and inverters.",
    "steps": [
      {
        "text": "Unplug sensitive TVs, computers, and chargers once power goes out."
      },
      {
        "text": "Leave ONE single LED light switched on so you know immediately when power returns."
      },
      {
        "text": "Wait 5 minutes after restoration before plugging heavy appliances back in."
      }
    ],
    "doNot": [
      "Do NOT overload inverter/UPS outlets with heaters, irons, or kettles."
    ],
    "keywords": [
      "blackout",
      "outage",
      "surge",
      "electricity"
    ]
  },
  {
    "id": "generator-safety-distance",
    "title": "Safe Portable Generator Placement",
    "category": "Grid-Down & Home Prep",
    "severity": "Critical",
    "sourceBadge": "Ready.gov / NDMA",
    "summary": "Exhaust carbon monoxide kills silently through open windows and garage doors.",
    "steps": [
      {
        "text": "Run generators strictly OUTDOORS at least 6 meters (20 ft) away from all doors, windows, and vents.",
        "critical": true
      },
      {
        "text": "Keep dry under an open canopy (never enclosed) to avoid electrocution."
      },
      {
        "text": "Shut off and let engine cool 10 minutes before refueling."
      },
      {
        "text": "Use heavy-duty outdoor extension cords; never plug directly into a wall outlet."
      }
    ],
    "doNot": [
      "Do NOT run a generator in a balcony, porch, basement, or open-door garage."
    ],
    "keywords": [
      "generator",
      "co",
      "fuel",
      "blackout"
    ]
  },
  {
    "id": "offline-documents-vault",
    "title": "Critical Documents Backup Checklist",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov / NDMA",
    "summary": "Speeds up hospital care, insurance claims, and ID recovery after disasters.",
    "steps": [
      {
        "text": "Store waterproof physical photocopies + encrypted offline scans of: National ID/Passport, Driver's License, Health Insurance, Prescriptions, Blood Group, and Property records."
      },
      {
        "text": "Keep emergency medical reports inside Cactus Field's offline Medical Vault."
      }
    ],
    "doNot": [
      "Do NOT store unencrypted bank PINs or passwords in plain notes."
    ],
    "keywords": [
      "documents",
      "id",
      "insurance",
      "backup"
    ]
  },
  {
    "id": "cash-small-bills",
    "title": "Grid-Down Cash & Payment Readiness",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "ATMs, UPI, and card terminals fail immediately when cell towers or power go down.",
    "steps": [
      {
        "text": "Keep a 3–7 day cash reserve at home in SMALL denominations."
      },
      {
        "text": "Vendors rarely have change for large notes during emergencies."
      }
    ],
    "doNot": [
      "Do NOT rely 100% on digital wallets or UPI during regional outages."
    ],
    "keywords": [
      "cash",
      "upi",
      "atm",
      "money",
      "outage"
    ]
  },
  {
    "id": "medication-rotation",
    "title": "Emergency Prescription Medication Buffer",
    "category": "Grid-Down & Home Prep",
    "severity": "High",
    "sourceBadge": "WHO / Ready.gov",
    "summary": "Critical for diabetes, asthma, blood pressure, thyroid, and epilepsy.",
    "steps": [
      {
        "text": "Maintain a 7–14 day rotating supply of essential daily prescriptions."
      },
      {
        "text": "Store insulin in a cool clay pot / evaporative cooling pouch if fridge power fails."
      },
      {
        "text": "Keep a written list of exact generic drug names and dosages in your ICE Card."
      }
    ],
    "doNot": [
      "Do NOT abruptly stop blood pressure, seizure, or steroid medications."
    ],
    "keywords": [
      "medications",
      "insulin",
      "prescriptions",
      "pharmacy"
    ]
  },
  {
    "id": "fire-extinguisher-pass",
    "title": "Using a Fire Extinguisher (P.A.S.S.)",
    "category": "Grid-Down & Home Prep",
    "severity": "High",
    "sourceBadge": "Fire Safety / NDMA",
    "summary": "Only fight small contained fires with a clear exit behind your back.",
    "steps": [
      {
        "text": "P – Pull the safety pin."
      },
      {
        "text": "A – Aim the nozzle LOW at the base of the flames."
      },
      {
        "text": "S – Squeeze the handle steadily."
      },
      {
        "text": "S – Sweep side-to-side across the base until completely out; watch for re-ignition."
      }
    ],
    "doNot": [
      "Do NOT use water on electrical fires or burning cooking oil."
    ],
    "keywords": [
      "extinguisher",
      "pass",
      "fire",
      "grease fire"
    ]
  },
  {
    "id": "grease-kitchen-fire",
    "title": "Putting Out a Cooking Oil / Grease Fire",
    "category": "Grid-Down & Home Prep",
    "severity": "Critical",
    "sourceBadge": "Fire Safety",
    "summary": "Water instantly flashes to steam under burning oil and blasts flames across the kitchen.",
    "steps": [
      {
        "text": "Turn off the stove burner immediately if safe to reach.",
        "critical": true
      },
      {
        "text": "Slide a fitted metal pot lid or cookie sheet gently over the pan to smother oxygen."
      },
      {
        "text": "Alternatively pour baking soda (NOT flour — flour explodes!) or use a Class B/K extinguisher."
      },
      {
        "text": "Leave lid on until pan is completely cool."
      }
    ],
    "doNot": [
      "Do NOT pour water on a grease fire.",
      "Do NOT try to carry a flaming pan outside."
    ],
    "keywords": [
      "grease",
      "oil fire",
      "kitchen",
      "stove",
      "pan"
    ]
  },
  {
    "id": "utility-shutoff-knowhow",
    "title": "Knowing Home Gas, Water & Main Breaker Shutoffs",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "Prevent secondary fires and flooding after earthquakes or pipe bursts.",
    "steps": [
      {
        "text": "Locate your main electrical breaker panel, main water shutoff valve, and LPG/gas valve BEFORE an emergency."
      },
      {
        "text": "Label each valve clearly with bright tape and keep an adjustable wrench nearby."
      },
      {
        "text": "Shut off gas ONLY if you smell gas, hear hissing, or see structural damage."
      }
    ],
    "doNot": [
      "Do NOT turn a main gas line back on yourself — have the utility inspect for leaks first."
    ],
    "keywords": [
      "shutoff",
      "breaker",
      "gas valve",
      "water main"
    ]
  },
  {
    "id": "family-comms-plan",
    "title": "Offline Family Reunification Plan",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov / NDMA",
    "summary": "Ensures everyone knows where to meet if phones die simultaneously.",
    "steps": [
      {
        "text": "Pick 2 meeting spots: right outside your neighborhood for home fire, and outside your city for regional evacuation."
      },
      {
        "text": "Write key phone numbers on a laminated card in every family member's wallet."
      },
      {
        "text": "Designate one out-of-state relative as central check-in hub."
      }
    ],
    "doNot": [
      "Do NOT assume everyone remembers phone numbers memorized only in smartphones."
    ],
    "keywords": [
      "family plan",
      "meeting point",
      "reunify",
      "contacts"
    ]
  },
  {
    "id": "home-first-aid-kit",
    "title": "Core Home & Field First-Aid Kit Checklist",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "IFRC / Red Cross",
    "summary": "Stock real trauma & medical essentials rather than just tiny bandages.",
    "steps": [
      {
        "text": "Sterile gauze pads (4×4), roller bandages, medical tape, and elastic compression wrap."
      },
      {
        "text": "Nitrile gloves, trauma shears, tweezers, digital thermometer, and antiseptic wipes."
      },
      {
        "text": "ORS packets, paracetamol, antihistamine, hydrocortisone cream, and burn cling film."
      },
      {
        "text": "Commercial tourniquet (CAT/SOF-T) if trained, plus emergency foil blanket."
      }
    ],
    "doNot": [
      "Do NOT let expired sterile items sit unchecked — audit kit every 6 months."
    ],
    "keywords": [
      "first aid kit",
      "supplies",
      "gauze",
      "medical"
    ]
  },
  {
    "id": "no-cook-pantry",
    "title": "3-Day No-Cook Emergency Food Staples",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "Zero-fuel calories when gas and electricity are out.",
    "steps": [
      {
        "text": "Roasted chana/peanuts, peanut butter, dry fruits, energy bars, crackers, and oats."
      },
      {
        "text": "Ready-to-eat pouches, canned beans/fish (with manual can opener), and UHT milk packs."
      },
      {
        "text": "Include comfort foods and infant formula/baby food if applicable."
      }
    ],
    "doNot": [
      "Do NOT forget a manual can opener for canned rations."
    ],
    "keywords": [
      "food",
      "pantry",
      "rations",
      "no cook"
    ]
  },
  {
    "id": "solar-power-charging",
    "title": "Solar Charger & Power Bank Strategy",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Grid-Down Prep",
    "summary": "Reliable off-grid phone charging for multi-day blackouts.",
    "steps": [
      {
        "text": "Charge a 20,000 mAh power bank from a 20W+ foldable solar panel rather than plugging your phone directly into fluctuating solar output."
      },
      {
        "text": "Angle panel perpendicular to sun and keep power bank shaded under the panel."
      },
      {
        "text": "Store spare power banks at 60–80% charge and top up every 3 months."
      }
    ],
    "doNot": [
      "Do NOT leave lithium power banks baking in direct sun on a car dashboard."
    ],
    "keywords": [
      "solar",
      "power bank",
      "charging",
      "battery"
    ]
  },
  {
    "id": "battery-radio-alerts",
    "title": "Offline AM/FM Emergency Radio",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov / NDMA",
    "summary": "Broadcast radio stays online when internet and cell towers collapse.",
    "steps": [
      {
        "text": "Keep a hand-crank or AA-battery AM/FM radio tuned to national/state public emergency stations."
      },
      {
        "text": "Store spare batteries separately wrapped to prevent corrosion."
      },
      {
        "text": "Listen at top of the hour for shelter, water tanker, and road-clearance updates."
      }
    ],
    "doNot": [
      "Do NOT leave alkaline batteries inside rarely used flashlights/radios."
    ],
    "keywords": [
      "radio",
      "am fm",
      "alerts",
      "broadcast"
    ]
  },
  {
    "id": "pet-emergency-prep",
    "title": "Emergency Plan for Pets",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "Pets panic and bolt during earthquakes, storms, and fires.",
    "steps": [
      {
        "text": "Keep a sturdy leash/carrier, 3 days of pet food/water, and vaccination copy ready."
      },
      {
        "text": "Put an ID tag with your phone number on their collar."
      },
      {
        "text": "Never leave pets chained outside during floods or cyclones."
      }
    ],
    "doNot": [
      "Do NOT leave pets behind if you can evacuate them safely."
    ],
    "keywords": [
      "pets",
      "dog",
      "cat",
      "evacuate"
    ]
  },
  {
    "id": "fridge-coin-trick",
    "title": "Freezer Coin Trick for Power Outages",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Food Safety",
    "summary": "Tells you if frozen food thawed and refroze while you were evacuated.",
    "steps": [
      {
        "text": "Freeze a cup of water solid, then place a coin on top of the ice in your freezer."
      },
      {
        "text": "When you return after a blackout: if the coin is at the bottom of the cup, food thawed completely and should be discarded."
      },
      {
        "text": "If coin is still near the top, food stayed safely frozen."
      }
    ],
    "doNot": [
      "Do NOT refreeze thawed raw meat that warmed above 4°C."
    ],
    "keywords": [
      "freezer",
      "coin",
      "food safety",
      "outage"
    ]
  },
  {
    "id": "car-emergency-trunk",
    "title": "Vehicle Emergency Trunk Kit",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Ready.gov",
    "summary": "Essential gear for highway breakdowns or sudden storms.",
    "steps": [
      {
        "text": "Jumper cables/jump starter, reflective warning triangle, tire inflator/spare, and tow strap."
      },
      {
        "text": "2L drinking water, blanket, headlamp, basic first-aid kit, and seatbelt cutter/window breaker."
      },
      {
        "text": "Keep fuel tank at least half full whenever severe weather is forecast."
      }
    ],
    "doNot": [
      "Do NOT wait until fuel light turns on before a cyclone or evacuation."
    ],
    "keywords": [
      "car kit",
      "trunk",
      "highway",
      "breakdown"
    ]
  },
  {
    "id": "offline-maps-prep",
    "title": "Pre-Downloading Offline Maps & Guides",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "Grid-Down Prep",
    "summary": "Navigation works via satellite GPS even without mobile data.",
    "steps": [
      {
        "text": "Download offline city/district regions in Google Maps or Organic Maps while on Wi-Fi."
      },
      {
        "text": "Pin nearest trauma hospital, pharmacy, police station, and family meeting point."
      },
      {
        "text": "Verify Cactus Field offline assets are cached in the System tab."
      }
    ],
    "doNot": [
      "Do NOT assume maps will load during a network outage."
    ],
    "keywords": [
      "maps",
      "offline",
      "gps",
      "prep"
    ]
  },
  {
    "id": "elderly-mobility-prep",
    "title": "Supporting Elderly or Limited-Mobility Neighbors",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "NDMA / Red Cross",
    "summary": "Community buddies save lives in the first hour of a disaster.",
    "steps": [
      {
        "text": "Keep spare eyeglasses, hearing-aid batteries, and mobility aids next to their bed."
      },
      {
        "text": "Write down medication schedules and doctor contacts on a visible fridge card."
      },
      {
        "text": "Check on elderly neighbors immediately after quakes, floods, or heatwaves."
      }
    ],
    "doNot": [
      "Do NOT leave dependent neighbors unchecked during extended blackouts."
    ],
    "keywords": [
      "elderly",
      "neighbors",
      "mobility",
      "care"
    ]
  },
  {
    "id": "post-disaster-hygiene",
    "title": "Preventing Disease Outbreaks After Disasters",
    "category": "Grid-Down & Home Prep",
    "severity": "High",
    "sourceBadge": "WHO / NDMA",
    "summary": "Secondary waterborne and respiratory outbreaks follow major floods and quakes.",
    "steps": [
      {
        "text": "Drink ONLY boiled, chlorinated, or sealed water until utilities announce 'Boil Water Advisory' lifted."
      },
      {
        "text": "Wash hands rigorously before eating and after sanitation."
      },
      {
        "text": "Keep cuts covered and seek early care for fever, watery diarrhea, or persistent cough."
      }
    ],
    "doNot": [
      "Do NOT let children play in flood puddles or debris piles."
    ],
    "keywords": [
      "outbreak",
      "post disaster",
      "hygiene",
      "waterborne"
    ]
  },
  {
    "id": "cold-compress-vs-heat",
    "title": "When to Use Ice vs. Heat Therapy",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "IFRC",
    "summary": "Ice for fresh acute swelling (0–48h); heat for chronic stiff muscles.",
    "steps": [
      {
        "text": "Acute sprains, bruises, and swelling (first 48h): wrapped cold pack 15 min on, 45 min off."
      },
      {
        "text": "Chronic muscle stiffness/back spasms (after 48h, no swelling): warm compress 15–20 min."
      }
    ],
    "doNot": [
      "Do NOT put heat on a freshly swollen sprain or infected warm wound."
    ],
    "keywords": [
      "ice",
      "heat",
      "swelling",
      "spasm"
    ]
  },
  {
    "id": "pressure-bandage-sprain",
    "title": "Figure-8 Ankle Wrap Technique",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "IFRC",
    "summary": "Stabilizes mild ankle sprains without cutting off toe circulation.",
    "steps": [
      {
        "text": "Start wrapping around the ball of the foot twice."
      },
      {
        "text": "Cross diagonally up over top of foot, around the ankle, and back down in a figure-8 pattern."
      },
      {
        "text": "Check toes after 5 minutes — unwrap and loosen if toes feel cold, tingly, or dusky."
      }
    ],
    "doNot": [
      "Do NOT wrap tightly enough to cause throbbing or numbness."
    ],
    "keywords": [
      "ankle",
      "bandage",
      "figure 8",
      "wrap"
    ]
  },
  {
    "id": "ear-insect-removal",
    "title": "Live Insect Trapped in Ear Canal",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "Red Cross",
    "summary": "Calmly float the insect out without damaging the eardrum.",
    "steps": [
      {
        "text": "Tilt head with affected ear upward."
      },
      {
        "text": "If eardrum is intact (no pain/discharge/tubes), pour a few drops of clean warm mineral/olive oil to suffocate and float the insect out."
      },
      {
        "text": "Never poke cotton swabs or tweezers inside; see a doctor if it does not come out."
      }
    ],
    "doNot": [
      "Do NOT put oil in an ear with bleeding, drainage, or suspected perforated eardrum."
    ],
    "keywords": [
      "ear",
      "insect",
      "bug",
      "oil"
    ]
  },
  {
    "id": "nose-foreign-object",
    "title": "Object Stuck in Child's Nose",
    "category": "Immediate Life-Saving",
    "severity": "Standard",
    "sourceBadge": "Red Cross",
    "summary": "Gentle one-nostril blow avoids pushing beads or seeds deeper.",
    "steps": [
      {
        "text": "Keep the child calm and breathing through their mouth."
      },
      {
        "text": "Press the clear nostril gently shut and ask an older child to blow gently through the blocked side."
      },
      {
        "text": "If unsuccessful or it's a button battery, go to ER immediately."
      }
    ],
    "doNot": [
      "Do NOT poke tweezers into the nostril — it pushes round objects into the airway."
    ],
    "keywords": [
      "nose",
      "bead",
      "battery",
      "child"
    ]
  },
  {
    "id": "button-battery-swallow",
    "title": "Button Battery Swallowed (Immediate ER)",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "WHO / Poison Control",
    "summary": "Lithium coin batteries burn through the esophagus in under 2 hours.",
    "steps": [
      {
        "text": "Go to an Emergency Room IMMEDIATELY — call 112 if choking or breathing trouble.",
        "critical": true
      },
      {
        "text": "If child is over 12 months old and swallowed within 12 hours, give 2 teaspoons of honey every 10 minutes on the way to ER."
      },
      {
        "text": "Do NOT give food, water, or induce vomiting."
      }
    ],
    "doNot": [
      "Do NOT wait to see if a button battery 'passes naturally'.",
      "Do NOT give honey to infants under 12 months."
    ],
    "keywords": [
      "battery",
      "swallowed",
      "child",
      "honey",
      "coin"
    ]
  },
  {
    "id": "magnet-ingestion",
    "title": "Multiple Magnets Swallowed",
    "category": "Immediate Life-Saving",
    "severity": "Critical",
    "sourceBadge": "Red Cross",
    "summary": "Two or more high-powered magnets can pinch bowel walls together and cause fatal perforation.",
    "steps": [
      {
        "text": "Seek immediate Emergency Room X-ray evaluation.",
        "critical": true
      },
      {
        "text": "Watch for abdominal pain, vomiting, or fever."
      }
    ],
    "doNot": [
      "Do NOT give laxatives or wait for magnets to pass without medical imaging."
    ],
    "keywords": [
      "magnet",
      "swallowed",
      "child"
    ]
  },
  {
    "id": "bruise-hematoma",
    "title": "Large Bruise / Contusion Care",
    "category": "Trauma & Wounds",
    "severity": "Standard",
    "sourceBadge": "IFRC",
    "summary": "Cold compression limits subcutaneous bleeding.",
    "steps": [
      {
        "text": "Apply wrapped ice pack for 15 minutes every 2 hours on day 1."
      },
      {
        "text": "Elevate injured limb above heart level when resting."
      },
      {
        "text": "Seek care if hard expanding swelling, severe pain, or numbness develops."
      }
    ],
    "doNot": [
      "Do NOT massage a fresh deep bruise."
    ],
    "keywords": [
      "bruise",
      "hematoma",
      "contusion"
    ]
  },
  {
    "id": "back-strain-acute",
    "title": "Sudden Lower Back Strain",
    "category": "Medical Checkup & Triage",
    "severity": "Standard",
    "sourceBadge": "WHO",
    "summary": "Distinguish routine muscle spasm from nerve-compression emergencies.",
    "steps": [
      {
        "text": "Rest briefly in a comfortable position (lying with pillow under knees), then resume gentle short walks."
      },
      {
        "text": "Use cold pack first 24–48h, then gentle warmth."
      },
      {
        "text": "RED FLAGS (Immediate ER): Loss of bowel/bladder control, groin numbness, or progressive leg weakness."
      }
    ],
    "doNot": [
      "Do NOT stay on strict bed rest for days."
    ],
    "keywords": [
      "back pain",
      "strain",
      "spine",
      "sciatica"
    ]
  },
  {
    "id": "migraine-vs-thunderclap",
    "title": "Thunderclap Headache Red Flag",
    "category": "Medical Checkup & Triage",
    "severity": "Critical",
    "sourceBadge": "WHO–ICRC",
    "summary": "A sudden 'worst headache of life' peaking within seconds can signal brain aneurysm bleed.",
    "steps": [
      {
        "text": "Call 112 immediately for sudden explosive headache, especially with neck stiffness, fever, confusion, or weakness.",
        "critical": true
      },
      {
        "text": "Keep person calm, lying slightly propped up in dim quiet room while awaiting EMS."
      }
    ],
    "doNot": [
      "Do NOT sleep off a sudden explosive headache unlike any prior headache."
    ],
    "keywords": [
      "headache",
      "thunderclap",
      "aneurysm",
      "stroke"
    ]
  },
  {
    "id": "eye-arc-flash",
    "title": "Welder's Flash / UV Eye Burn",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "Occupational Health",
    "summary": "Painful gritty sensation 4–8 hours after unprotected welding arc exposure.",
    "steps": [
      {
        "text": "Rest in a dark room with cool wet cloths over closed eyelids."
      },
      {
        "text": "Use preservative-free lubricating eye drops; see a doctor if pain persists >24h."
      }
    ],
    "doNot": [
      "Do NOT rub eyes or apply anesthetic drops repeatedly at home."
    ],
    "keywords": [
      "welding",
      "eye",
      "flash",
      "uv"
    ]
  },
  {
    "id": "altitude-hydration-food",
    "title": "High-Altitude Nutrition & Pacing",
    "category": "Environmental & Heat/Cold",
    "severity": "Standard",
    "sourceBadge": "Wilderness Med",
    "summary": "Climb high, sleep low — above 3,000 m gain max 300–500 m sleeping elevation per day.",
    "steps": [
      {
        "text": "Take a rest/acclimatization day every 1,000 m gained."
      },
      {
        "text": "Eat high-carbohydrate meals."
      },
      {
        "text": "Drink 3–4L/day and avoid alcohol/sedatives during acclimatization."
      }
    ],
    "doNot": [
      "Do NOT force a fast ascent schedule when teammates show headache or nausea."
    ],
    "keywords": [
      "trek",
      "altitude",
      "acclimatize",
      "himalaya"
    ]
  },
  {
    "id": "wild-edibles-caution",
    "title": "Universal Edibility Caution (Fasting Beats Guessing)",
    "category": "Water & Sanitation",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Healthy adults survive 3 weeks without food; one toxic plant can kill in hours.",
    "steps": [
      {
        "text": "In short-term (<7 day) survival, prioritize water and shelter over foraging unknown plants."
      },
      {
        "text": "Avoid plants with milky/discolored sap, 3-leaf clusters, bitter/soapy taste, or umbrella-shaped white flower clusters."
      },
      {
        "text": "Never eat wild mushrooms unless 100% certain of exact species."
      }
    ],
    "doNot": [
      "Do NOT eat unknown berries or mushrooms just because birds eat them."
    ],
    "keywords": [
      "foraging",
      "plants",
      "food",
      "wilderness"
    ]
  },
  {
    "id": "charcoal-cooking-vent",
    "title": "Indoor Cooking Fuel Safety Off-Grid",
    "category": "Shelter & Fire",
    "severity": "Critical",
    "sourceBadge": "Ready.gov / WHO",
    "summary": "Improvised indoor cooking during blackouts causes fatal CO poisoning and house fires.",
    "steps": [
      {
        "text": "Use charcoal, wood, or liquid camp stoves strictly OUTDOORS.",
        "critical": true
      },
      {
        "text": "If using an approved indoor-rated butane/chafing fuel in extreme need, keep two windows cracked wide for cross-ventilation."
      },
      {
        "text": "Keep a pot lid and fire extinguisher within arm's reach."
      }
    ],
    "doNot": [
      "Do NOT burn charcoal briquettes inside any enclosed room or tent."
    ],
    "keywords": [
      "cooking",
      "charcoal",
      "stove",
      "co"
    ]
  },
  {
    "id": "knot-square-reef",
    "title": "Essential Knot: Square (Reef) Knot for Bandages",
    "category": "Shelter & Fire",
    "severity": "Standard",
    "sourceBadge": "IFRC / FM 3-05.70",
    "summary": "Lies flat and comfortable for tying triangular bandages and slings.",
    "steps": [
      {
        "text": "Right over left and under, then left over right and under."
      },
      {
        "text": "Verify both working ends exit parallel on the same side."
      },
      {
        "text": "Use ONLY for flat bandages/binding — never for heavy climbing loads."
      }
    ],
    "doNot": [
      "Do NOT use a square knot to join two slippery ropes of different diameters."
    ],
    "keywords": [
      "knot",
      "square knot",
      "bandage",
      "sling"
    ]
  },
  {
    "id": "map-grid-reading",
    "title": "Reading Topographic Contour Lines",
    "category": "Navigation & Signaling",
    "severity": "Standard",
    "sourceBadge": "FM 3-05.70",
    "summary": "Avoid cliffs and choose energy-saving routes from paper maps.",
    "steps": [
      {
        "text": "Closely packed contour lines = very steep slope or cliff."
      },
      {
        "text": "Widely spaced lines = gentle flat terrain."
      },
      {
        "text": "V-shaped contours pointing UPHILL mark valleys and streams; U-shapes pointing DOWNHILL mark ridges."
      }
    ],
    "doNot": [
      "Do NOT walk straight across tightly stacked contours in fog or dark."
    ],
    "keywords": [
      "map",
      "contours",
      "topo",
      "ridge"
    ]
  },
  {
    "id": "river-crossing-safety",
    "title": "Safe Shallow River Crossing",
    "category": "Navigation & Signaling",
    "severity": "High",
    "sourceBadge": "FM 3-05.70",
    "summary": "Swift waist-deep water can sweep hikers off their feet.",
    "steps": [
      {
        "text": "Cross at the WIDEST, shallowest straight section (never narrow rapids or above waterfalls)."
      },
      {
        "text": "UNBUCKLE backpack waist belt and chest strap so you can ditch the pack instantly if you fall."
      },
      {
        "text": "Use a sturdy walking stick planted upstream and shuffle sideways facing upstream."
      },
      {
        "text": "Keep boots ON for foot traction (take socks off to keep them dry)."
      }
    ],
    "doNot": [
      "Do NOT cross a fast river with your backpack waist belt buckled."
    ],
    "keywords": [
      "river",
      "crossing",
      "stream",
      "hiking"
    ]
  },
  {
    "id": "lightning-crouch-myth",
    "title": "Open-Field Lightning Reality",
    "category": "Natural Disasters",
    "severity": "High",
    "sourceBadge": "NOAA / NDMA",
    "summary": "No place outdoors is safe in a thunderstorm — keep moving toward real shelter.",
    "steps": [
      {
        "text": "If caught in the open, keep moving briskly toward a sturdy building or hard-topped car."
      },
      {
        "text": "Stay spread at least 15 meters apart in a group so one strike doesn't injure everyone."
      },
      {
        "text": "Stay off open hilltops, metal bleachers, and lakes."
      }
    ],
    "doNot": [
      "Do NOT lie flat on the ground (increases ground-current exposure across your heart)."
    ],
    "keywords": [
      "lightning",
      "field",
      "storm",
      "safety"
    ]
  },
  {
    "id": "solar-radio-checks",
    "title": "Emergency Broadcast & Local Alert Prep",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "NDMA",
    "summary": "Enable government cell broadcast alerts before disasters hit.",
    "steps": [
      {
        "text": "Enable 'Wireless Emergency Alerts' / 'Cell Broadcast' in Android Settings → Safety & Emergency."
      },
      {
        "text": "Save local police, fire, ambulance, poison control, and electricity fault numbers in your ICE card."
      },
      {
        "text": "Follow official NDMA / state disaster management bulletins rather than viral rumors."
      }
    ],
    "doNot": [
      "Do NOT forward unverified panic rumors during active disasters."
    ],
    "keywords": [
      "alerts",
      "ndma",
      "broadcast",
      "android"
    ]
  },
  {
    "id": "ice-card-lockscreen",
    "title": "Android Lock-Screen Medical Info Setup",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "IFRC",
    "summary": "Paramedics check your lock screen if you are found unconscious.",
    "steps": [
      {
        "text": "Open Android Settings → Safety & Emergency → Medical Information."
      },
      {
        "text": "Enter Blood Group, Allergies, Medications, and 2 real Emergency Contacts (ICE)."
      },
      {
        "text": "Mirror the same real details in Cactus Field's Emergency ICE Card."
      }
    ],
    "doNot": [
      "Do NOT leave placeholder/sample contacts in your ICE card."
    ],
    "keywords": [
      "ice",
      "lockscreen",
      "android",
      "contacts"
    ]
  },
  {
    "id": "water-heater-strap",
    "title": "Securing Heavy Furniture for Earthquakes",
    "category": "Grid-Down & Home Prep",
    "severity": "Standard",
    "sourceBadge": "NDMA / Ready.gov",
    "summary": "Unsecured wardrobes, water heaters, and TVs cause most indoor quake injuries.",
    "steps": [
      {
        "text": "Anchor tall bookshelves, wardrobes, and refrigerators to wall studs with L-brackets."
      },
      {
        "text": "Move heavy objects and glass bottles to lower shelves."
      },
      {
        "text": "Keep sturdy closed-toe shoes and a flashlight right beside your bed for broken glass."
      }
    ],
    "doNot": [
      "Do NOT hang heavy framed glass mirrors directly above beds."
    ],
    "keywords": [
      "earthquake prep",
      "furniture",
      "shoes",
      "home"
    ]
  },
  {
    "id": "tourniquet-improvised-rule",
    "title": "Improvised Tourniquet Last-Resort Rules",
    "category": "Trauma & Wounds",
    "severity": "Critical",
    "sourceBadge": "Stop the Bleed / FM 3-05.70",
    "summary": "Only when direct pressure fails and no commercial tourniquet exists.",
    "steps": [
      {
        "text": "Use a wide non-elastic band at least 4–5 cm wide (folded bandana, triangular bandage, sturdy belt).",
        "critical": true
      },
      {
        "text": "Wrap 5–7 cm above wound, tie an overhand knot, place a rigid windlass stick, tie another knot over it."
      },
      {
        "text": "Twist windlass until bright red arterial bleeding stops completely, then secure stick."
      },
      {
        "text": "Write exact time on patient's forehead."
      }
    ],
    "doNot": [
      "Do NOT use thin cord, wire, bungee, or shoelaces."
    ],
    "keywords": [
      "tourniquet",
      "improvised",
      "bleeding",
      "windlass"
    ]
  },
  {
    "id": "hypothermia-afterdrop",
    "title": "Preventing Hypothermia Afterdrop",
    "category": "Environmental & Heat/Cold",
    "severity": "High",
    "sourceBadge": "Wilderness Med",
    "summary": "Warming cold arms/legs first pushes icy blood back to the heart.",
    "steps": [
      {
        "text": "Focus warm packs strictly on the CORE (chest, neck, armpits, groin)."
      },
      {
        "text": "Keep victim horizontal and still while rewarming."
      }
    ],
    "doNot": [
      "Do NOT immerse hands/feet of a severely hypothermic person in hot water."
    ],
    "keywords": [
      "afterdrop",
      "hypothermia",
      "rewarming"
    ]
  },
  {
    "id": "snake-prevention-monsoon",
    "title": "Preventing Snakebites at Night & Monsoon",
    "category": "Bites, Stings & Toxins",
    "severity": "Standard",
    "sourceBadge": "WHO / NDMA India",
    "summary": "Most bites in India happen walking barefoot in the dark or reaching into woodpiles.",
    "steps": [
      {
        "text": "Always carry a bright flashlight and wear closed shoes/boots walking outdoors after dusk."
      },
      {
        "text": "Tap the ground ahead with a walking stick — snakes feel vibrations and retreat."
      },
      {
        "text": "Sleep off the floor on a cot under a tucked mosquito net."
      },
      {
        "text": "Keep firewood and rubble piles clear of house walls."
      }
    ],
    "doNot": [
      "Do NOT reach blind hands into tall grass, holes, or dark woodpiles."
    ],
    "keywords": [
      "snake prevention",
      "monsoon",
      "flashlight",
      "boots"
    ]
  },
  {
    "id": "cpr-fatigue-rhythm",
    "title": "Staying at 100–120 BPM During CPR",
    "category": "Immediate Life-Saving",
    "severity": "High",
    "sourceBadge": "AHA / IFRC",
    "summary": "Too fast prevents heart refilling; too slow starves the brain.",
    "steps": [
      {
        "text": "Use the built-in 110 BPM CPR Metronome in Cactus Field's Emergency tab."
      },
      {
        "text": "Or push to the beat of 'Stayin' Alive' (~104 BPM)."
      },
      {
        "text": "Keep arms straight, shoulders directly over hands, and use upper-body weight."
      }
    ],
    "doNot": [
      "Do NOT bounce hands off the chest wall between compressions."
    ],
    "keywords": [
      "cpr",
      "bpm",
      "metronome",
      "rhythm"
    ]
  }
];

export const FEATURED_FIELD_TIPS: FieldTip[] = FIELD_LIBRARY_TIPS
  .filter((t) => typeof t.featuredOrder === 'number')
  .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));
