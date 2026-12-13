import type { SurvivalCategory, SurvivalChapter } from '../types';

/**
 * 100% Offline, Hardcoded, Zero-AI Field Survival Reference Manual.
 * Adapted from open public-domain disaster & survival guidance:
 * WHO, International Red Cross / IFRC, NDMA, and US Army Field Manual FM 21-76.
 */
export const SURVIVAL_CHAPTERS: SurvivalChapter[] = [
  {
    id: 'water-purification',
    title: 'Water Purification & Sourcing',
    shortTitle: 'Water & ORS',
    category: 'Water',
    sourceAttribution: 'Adapted from WHO Water Safety & US Army FM 21-76',
    summary:
      'Make untreated water safe to drink using pre-filtration, boiling, or solar disinfection (SODIS), and prepare WHO Oral Rehydration Solution (ORS) to prevent lethal dehydration.',
    diagramId: 'water-filter',
    keywords: [
      'water',
      'purify',
      'purification',
      'boil',
      'boiling',
      'sodis',
      'solar',
      'filter',
      'charcoal',
      'sand',
      'ors',
      'oral rehydration',
      'rehydration',
      'salt sugar',
      'dehydration',
      'drink',
      'drinking water',
      'clean water',
      'rainwater',
    ],
    keyFacts: [
      { label: 'Rolling Boil (Sea Level)', value: '1 full minute' },
      { label: 'Rolling Boil (>2,000 m)', value: '3 full minutes' },
      { label: 'SODIS Sunlight', value: '6 hrs sunny / 2 days cloudy' },
      { label: 'WHO ORS Formula', value: '1 L water + 6 tsp sugar + 1/2 tsp salt' },
    ],
    steps: [
      {
        id: 'wp-1',
        title: 'Pre-filter cloudy water with layered cloth, sand & charcoal',
        detail:
          'Cut the bottom off a clean plastic bottle and invert it. Pack a clean cotton cloth or coffee filter at the neck, followed by crushed hardwood charcoal (not briquettes), fine clean sand, and small pebbles on top. Pour cloudy water through to remove silt and debris before disinfecting.',
      },
      {
        id: 'wp-2',
        title: 'Disinfect by rolling boil (most reliable offline method)',
        detail:
          'Bring filtered water to a full rolling boil for at least 1 minute (3 minutes at elevations above 2,000 m / 6,500 ft). Allow it to cool naturally in a covered clean vessel; pour back and forth between two clean containers to improve flat taste.',
      },
      {
        id: 'wp-3',
        title: 'Solar Disinfection (SODIS) when fuel is unavailable',
        detail:
          'Fill clear, unscratched PET plastic bottles (2 L max) with clear pre-filtered water. Shake vigorously for 20 seconds to oxygenate, cap tightly, and lay horizontally on a reflective or dark metal surface in direct sunlight for at least 6 hours (or 2 consecutive days if >50% overcast).',
      },
      {
        id: 'wp-4',
        title: 'Safe emergency storage & household bleach backup',
        detail:
          'If boiling is impossible, add 2 drops of unscented household chlorine bleach (5%–6% sodium hypochlorite) per 1 liter of clear water (4 drops if cloudy), stir, and wait 30 minutes before drinking. Store treated water in covered, narrow-necked containers away from direct heat.',
      },
      {
        id: 'wp-5',
        title: 'Mix WHO Oral Rehydration Solution (ORS) for diarrhea or heat exhaustion',
        detail:
          'Wash hands thoroughly. Dissolve exactly 6 level teaspoons of sugar and 1/2 level teaspoon of table salt into 1 liter (5 cups) of safe, boiled-and-cooled water. Stir until completely dissolved — it should taste no saltier than tears. Sip small amounts frequently.',
      },
    ],
    checklistTitle: 'Water Safety Verification Steps',
    checklist: [
      { id: 'chk-wp-1', text: 'Pre-filtered visible sediment through clean cloth or layered filter' },
      { id: 'chk-wp-2', text: 'Disinfected via rolling boil (1–3 min), SODIS (6 hr), or unscented bleach' },
      { id: 'chk-wp-3', text: 'Stored in clean, covered, labeled drinking containers' },
      { id: 'chk-wp-4', text: 'Verified ORS ratio: 1 L safe water + 6 level tsp sugar + 1/2 level tsp salt' },
    ],
    doList: [
      'Collect rainwater directly from clean tarps or surfaces into covered vessels.',
      'Always pre-filter turbid/muddy water before SODIS or chemical treatment.',
      'Discard homemade ORS after 24 hours and mix a fresh batch.',
    ],
    doNotList: [
      'Never drink floodwater, seawater, urine, or water near industrial/chemical runoff.',
      'Never use scented, color-safe, or gel laundry bleach to treat drinking water.',
      'Never exceed 1/2 level teaspoon of salt per liter in ORS — excess salt worsens dehydration.',
    ],
  },
  {
    id: 'shelter-weather',
    title: 'Shelter, Cyclones, Floods & Extreme Heat',
    shortTitle: 'Shelter & Weather',
    category: 'Shelter & Weather',
    sourceAttribution: 'Adapted from NDMA, Red Cross & US Army FM 21-76',
    summary:
      'Protect yourself during urban floods, severe cyclones, extreme heatwaves, lightning storms, and sudden displacement with zero-power shelter tactics.',
    diagramId: 'shelter-flood',
    keywords: [
      'shelter',
      'cyclone',
      'hurricane',
      'typhoon',
      'storm',
      'flood',
      'flooding',
      'heatwave',
      'extreme heat',
      'lightning',
      'thunderstorm',
      'wind',
      'tarp',
      'lean-to',
      'weather',
      'evacuate',
    ],
    keyFacts: [
      { label: 'Moving Floodwater (Walk)', value: '15 cm (6 in) knocks adult down' },
      { label: 'Moving Floodwater (Car)', value: '30 cm (12 in) floats vehicle' },
      { label: 'Lightning 30-30 Rule', value: '<30 s thunder -> wait 30 min' },
      { label: 'Safe Shelter Room', value: 'Interior, windowless, lowest floor' },
    ],
    steps: [
      {
        id: 'sw-1',
        title: 'Urban flood & flash-flood immediate safety',
        detail:
          'Move immediately to higher ground or upper building floors (never a closed attic without roof escape). Turn off main electrical breakers and gas valves only if you can do so standing on dry ground. Avoid walking or driving through moving floodwater of any depth.',
      },
      {
        id: 'sw-2',
        title: 'Cyclone & high-wind interior room preparation',
        detail:
          'Shelter in an interior windowless room, hallway, or stairwell on the lowest floor not threatened by flooding. Brace exterior doors, keep heavy shoes and your Go-Bag next to you, and stay inside even if winds abruptly calm (the eye of the storm).',
      },
      {
        id: 'sw-3',
        title: 'Extreme heatwave zero-AC cooling & hydration',
        detail:
          'Close blinds/curtains on sun-facing windows before 10:00 AM and vent at night once outdoor air drops below indoor temperature. Apply wet cloths to neck, armpits, and groin; wear loose light-colored cotton; drink water/ORS hourly before feeling thirsty.',
      },
      {
        id: 'sw-4',
        title: 'Lightning safety (30-30 Rule)',
        detail:
          'If thunder follows lightning within 30 seconds, move indoors to a solid building or hard-topped metal vehicle immediately. Wait 30 full minutes after the last thunder before going out. Avoid isolated trees, metal fences, open water, and corded electronics.',
      },
      {
        id: 'sw-5',
        title: 'Improvised outdoor shelter & ground insulation',
        detail:
          'Choose dry, slightly elevated ground away from dry riverbeds, dead tree branches, and rockfall slopes. Pitch a wind-blocking tarp or lean-to with the back facing the wind. Always build a thick insulating bed (cardboard, dry leaves, foam, or pine boughs) — bare ground drains body heat fastest.',
      },
    ],
    checklistTitle: 'Storm & Flood Readiness Steps',
    checklist: [
      { id: 'chk-sw-1', text: 'Identified safest windowless interior room & higher-ground evacuation route' },
      { id: 'chk-sw-2', text: 'Filled bathtub/containers with backup washing & drinking water before storm hit' },
      { id: 'chk-sw-3', text: 'Unplugged sensitive appliances and checked main breaker / gas shutoff access' },
      { id: 'chk-sw-4', text: 'Packed sturdy closed-toe shoes, rain layer, and dry socks near exit' },
    ],
    doList: [
      'Stay off roads during active cyclone warnings and flash flood alerts.',
      'Check on elderly neighbors, infants, and outdoor workers during heatwaves.',
      'Insulate yourself from cold/wet ground even in mild temperatures.',
    ],
    doNotList: [
      'Never drive around flood barricades ("Turn Around, Don’t Drown").',
      'Never touch downed power lines or step into standing water near submerged outlets.',
      'Never leave shelter prematurely during the sudden calm of a cyclone eye.',
    ],
  },
  {
    id: 'signaling-navigation',
    title: 'Signaling & Offline Navigation',
    shortTitle: 'SOS & Navigation',
    category: 'Signaling',
    sourceAttribution: 'Adapted from US Army FM 21-76 & International Search & Rescue',
    summary:
      'Transmit recognized international SOS distress signals with light, sound, or mirrors, and determine cardinal directions without GPS, compass, or cellular signal.',
    diagramId: 'morse-compass',
    hasMorseSosTrigger: true,
    keywords: [
      'morse',
      'morse code',
      'sos',
      'signal',
      'signaling',
      'whistle',
      'mirror',
      'compass',
      'navigation',
      'navigate',
      'shadow stick',
      'sun compass',
      'north',
      'polaris',
      'stars',
      'lost',
      'rescue',
    ],
    keyFacts: [
      { label: 'International Morse SOS', value: '• • •  — — —  • • •' },
      { label: 'Whistle / Horn Distress', value: '3 sharp blasts · pause · repeat' },
      { label: 'Shadow-Stick Line', value: 'Tip 1 (West) → Tip 2 (East)' },
      { label: 'Rescue Ground Signal', value: 'Large X = Need Medical / V = Need Aid' },
    ],
    steps: [
      {
        id: 'sn-1',
        title: 'Send International SOS in Morse Code (• • •  — — —  • • •)',
        detail:
          'Signal 3 short flashes/beeps, 3 long flashes/beeps (3× dot length), and 3 short flashes/beeps, then pause and repeat. Use the 1-tap SOS Morse button below to broadcast synchronized light and 880 Hz audio pulses.',
      },
      {
        id: 'sn-2',
        title: 'Whistle, sound & mirror signaling (saves voice & battery)',
        detail:
          'Three of anything (3 loud whistle blasts, 3 horn honks, 3 mirror flashes) is the universal distress call. A signal mirror or phone screen glass reflects sunlight visible over 15 km to aircraft — form a V with two fingers aimed at the aircraft and sweep the reflection across your fingers.',
      },
      {
        id: 'sn-3',
        title: 'Shadow-stick sun compass (works anywhere on Earth)',
        detail:
          'Push a straight 1-meter stick vertically into level sunlit ground and mark the tip of its shadow with a stone (Point 1 = West). Wait 15–20 minutes and mark the new shadow tip (Point 2 = East). Draw a line through both stones for West–East; stand with Point 1 at your left foot and Point 2 at your right to face North.',
      },
      {
        id: 'sn-4',
        title: 'Night navigation using stars',
        detail:
          'Northern Hemisphere: Locate the Big Dipper (Ursa Major); extend a straight line 5× the distance through the two outer "pointer" stars of its bowl to find Polaris (North Star). Southern Hemisphere: Extend the long axis of the Southern Cross (Crux) 4.5× downward toward the horizon to find due South.',
      },
      {
        id: 'sn-5',
        title: 'Stay put & make yourself visible when lost',
        detail:
          'If rescue is expected, staying in one clear, visible location dramatically increases survival odds. Lay high-contrast fabric, tarps, or rock letters ("V" for assistance, "X" for medical emergency) in an open clearing away from tree canopy.',
      },
    ],
    checklistTitle: 'Rescue Signaling Checklist',
    checklist: [
      { id: 'chk-sn-1', text: 'Recorded offline GPS coordinates & Plus Code from top SOS panel' },
      { id: 'chk-sn-2', text: 'Tested whistle or 1-tap SOS Morse audio/light pattern' },
      { id: 'chk-sn-3', text: 'Moved to an open clearing or high-visibility window before signaling' },
      { id: 'chk-sn-4', text: 'Conserved flashlight battery by signaling in bursts when rescuers are heard' },
    ],
    doList: [
      'Use 3 repeated bursts (whistle, light, or knocking on pipes if trapped in rubble).',
      'Reply with 2 blasts if you hear a rescuer’s signal to confirm contact.',
      'Mark your direction of travel with arrows if you are forced to relocate.',
    ],
    doNotList: [
      'Never shine a continuous flashlight beam aimlessly until battery dies.',
      'Never shout continuously when trapped — tapping on metal/pipes travels farther and saves oxygen.',
      'Never wander off established trails in low visibility or darkness.',
    ],
  },
  {
    id: 'grid-down-outage',
    title: 'Grid-Down & Power Outage Survival',
    shortTitle: 'Grid-Down & Go-Bag',
    category: 'Grid-Down',
    sourceAttribution: 'Adapted from Red Cross, NDMA & FEMA Ready Guidelines',
    summary:
      'Manage multi-day blackouts safely: track your 72-hour Go-Bag checklist, follow strict refrigeration food safety limits, stretch phone battery for days, and prevent carbon monoxide poisoning.',
    diagramId: 'grid-down-kit',
    keywords: [
      'power outage',
      'blackout',
      'grid down',
      'go-bag',
      'go bag',
      '72 hour',
      'kit',
      'fridge',
      'refrigerator',
      'freezer',
      'food safety',
      'battery',
      'generator',
      'carbon monoxide',
      'candle',
      'electricity',
    ],
    keyFacts: [
      { label: 'Closed Refrigerator', value: 'Safe ~4 hours' },
      { label: 'Full / Half Freezer', value: 'Safe 48 hrs / 24 hrs' },
      { label: 'Water per Person', value: '4 L (1 gal) / day × 3 days' },
      { label: 'Generator Distance', value: '≥ 6 m (20 ft) outdoors only' },
    ],
    steps: [
      {
        id: 'gd-1',
        title: 'Food safety timelines without electricity',
        detail:
          'Keep refrigerator and freezer doors closed as much as possible. Unopened refrigerators stay safe (~4°C / 40°F) for about 4 hours; a full freezer holds safe temperature for 48 hours (24 hours if half-full). Discard meat, dairy, eggs, and cooked leftovers held above 4°C for more than 2 hours.',
      },
      {
        id: 'gd-2',
        title: 'Phone extreme battery-conservation protocol',
        detail:
          'Enable Airplane Mode immediately when signal is weak or absent (searching for cell towers drains battery rapidly). Drop brightness to minimum, switch to dark mode (AMOLED saves significant power), turn off Bluetooth/Wi-Fi/GPS when idle, and power on cellular only at scheduled check-in windows (e.g., top of the hour for 2 minutes).',
      },
      {
        id: 'gd-3',
        title: 'Safe indoor lighting & zero carbon monoxide risk',
        detail:
          'Use battery LED headlamps, lanterns, or glow sticks instead of open-flame candles (leading cause of blackout house fires). Operate portable generators, camp stoves, and charcoal grills strictly outdoors at least 6 meters (20 ft) away from windows, doors, and vents.',
      },
      {
        id: 'gd-4',
        title: 'Protect appliances & medical devices',
        detail:
          'Unplug refrigerators, TVs, and chargers during blackouts to protect against restoration surges, leaving one lamp switched on to signal power return. Keep critical refrigerated medications (like insulin) in an insulated cooler with ice packs and review expiration guidelines.',
      },
    ],
    checklistTitle: '72-Hour Go-Bag & Battery Conservation Checklist (Saved Offline)',
    checklist: [
      { id: 'gobag-water', group: '72-Hour Go-Bag', text: 'Drinking water: 4 L per person/day (3-day supply) + purification tablets/filter' },
      { id: 'gobag-food', group: '72-Hour Go-Bag', text: 'Non-perishable ready-to-eat food (3 days) + manual can opener + ORS packets' },
      { id: 'gobag-power', group: '72-Hour Go-Bag', text: '20,000 mAh power bank (100% charged) + durable USB-C / Lightning cables' },
      { id: 'gobag-light', group: '72-Hour Go-Bag', text: 'LED headlamp/flashlight + spare batteries + emergency whistle' },
      { id: 'gobag-med', group: '72-Hour Go-Bag', text: 'First-aid kit + 7-day supply of personal prescriptions + printed ICE card' },
      { id: 'gobag-docs', group: '72-Hour Go-Bag', text: 'Waterproof pouch with ID copies, emergency cash (small bills), and local map' },
      { id: 'gobag-warmth', group: '72-Hour Go-Bag', text: 'Emergency foil blanket, rain poncho, sturdy shoes, and N95/dust masks' },
      { id: 'batt-airplane', group: 'Phone Battery Conservation', text: 'Airplane Mode ON between scheduled check-ins; Wi-Fi & Bluetooth OFF' },
      { id: 'batt-screen', group: 'Phone Battery Conservation', text: 'Screen brightness set to lowest readable level + Dark/AMOLED mode active' },
      { id: 'batt-sms', group: 'Phone Battery Conservation', text: 'Prefer short SMS over voice calls when cellular network is congested' },
    ],
    doList: [
      'Eat perishable refrigerated items first, freezer items second, and shelf-stable food last.',
      'Keep a battery-powered or hand-crank AM/FM radio for official disaster broadcasts.',
      'Verify power bank charge levels on the 1st of every month.',
    ],
    doNotList: [
      'Never run generators, camp stoves, or charcoal grills inside homes, garages, or balconies.',
      'Never taste food to test whether it is safe after a prolonged outage — when in doubt, throw it out.',
      'Never leave burning candles unattended or near curtains and bedding.',
    ],
  },
  {
    id: 'field-care-hygiene',
    title: 'Improvised Field Care & Hygiene',
    shortTitle: 'Field Care & Hygiene',
    category: 'Field Care',
    sourceAttribution: 'Adapted from WHO Emergency Sanitation & Red Cross Field Care',
    summary:
      'Prevent wound infection, immobilize suspected fractures with improvised splints, and maintain disease-preventing sanitation when clinics and municipal utilities are unreachable.',
    diagramId: 'splint-sling',
    keywords: [
      'wound',
      'irrigation',
      'wash wound',
      'infection',
      'splint',
      'sling',
      'improvised',
      'hygiene',
      'sanitation',
      'latrine',
      'handwash',
      'bandage',
      'dressing',
      'antiseptic',
      'field care',
    ],
    keyFacts: [
      { label: 'Wound Irrigation', value: 'High-volume clean potable water' },
      { label: 'Latrine Distance', value: '≥ 60 m (200 ft) from water' },
      { label: 'Handwashing', value: '20 sec soap or ash + safe water' },
      { label: 'Splint Coverage', value: 'Immobilize joints above & below' },
    ],
    steps: [
      {
        id: 'fc-1',
        title: 'Clean-water high-volume wound irrigation',
        detail:
          'Wash your hands first. Flush minor cuts and abrasions thoroughly under clean, potable running water (or boiled-and-cooled water poured from a clean bottle with a pinhole in the cap) to mechanically remove dirt and bacteria. Clean surrounding skin with mild soap and pat dry with clean cloth.',
      },
      {
        id: 'fc-2',
        title: 'Dressing wounds & monitoring for infection',
        detail:
          'Cover clean wounds with sterile gauze or a clean, freshly ironed/boiled cotton cloth secured loosely enough to maintain circulation. Change the dressing daily or whenever wet/soiled. Seek urgent medical care for spreading redness, warmth, pus, red streaks, or fever.',
      },
      {
        id: 'fc-3',
        title: 'Improvised rigid splinting & triangular sling',
        detail:
          'Use rolled magazines, cardboard, trekking poles, or straight padded sticks extending past the joints both above and below the injury. Pad bony areas with cloth before tying bandages snug — never directly over the fracture site. Always re-check finger/toe warmth, color, and sensation after tying.',
      },
      {
        id: 'fc-4',
        title: 'Emergency sanitation & disease prevention',
        detail:
          'If toilets cannot flush, line a sturdy bucket with heavy trash bags and cover waste with ash, sawdust, or dry soil to control flies and odor. Outdoors, dig a 15–20 cm cathole at least 60 meters (200 ft) downhill from any water source, kitchen, or shelter.',
      },
      {
        id: 'fc-5',
        title: 'Field handwashing station (Tippy-Tap)',
        detail:
          'Wash hands for 20 seconds with soap (or clean wood ash if soap is gone) after using the toilet, before preparing food, and before wound care. Hang a water jug with a tiny spout hole so water can be poured without touching clean handles.',
      },
    ],
    checklistTitle: 'Field Hygiene & Wound Care Checklist',
    checklist: [
      { id: 'chk-fc-1', text: 'Washed hands 20 sec with soap/ash before touching wounds or food' },
      { id: 'chk-fc-2', text: 'Irrigated wound with clean potable water and applied dry clean dressing' },
      { id: 'chk-fc-3', text: 'Verified splint pads bony prominences and toes/fingers remain warm & pink' },
      { id: 'chk-fc-4', text: 'Kept human waste and garbage sealed ≥ 60 m away from water & food prep' },
    ],
    doList: [
      'Check distal circulation (warmth, capillary refill, tingling) every 15 minutes after splinting.',
      'Boil reusable cloth bandages for 10 minutes and air-dry in sunlight if sterile gauze runs out.',
      'Cover all food and waste tightly to block flies and rodents.',
    ],
    doNotList: [
      'Never pour rubbing alcohol, hydrogen peroxide, or strong iodine directly into deep open wounds (damages healthy healing tissue).',
      'Never try to realign a visibly deformed bone or push protruding bone back under skin.',
      'Never bury waste near streams, wells, or flood-prone low ground.',
    ],
  },
];

export interface SurvivalVoiceMatch {
  chapterId: string;
  matchedKeyword: string;
  confidence: number;
}

/**
 * Deterministic zero-AI intent matcher for Hands-Free Voice Router & Agent cross-tab jumps.
 */
export function matchSurvivalIntent(query: string): SurvivalVoiceMatch | null {
  const lower = query.toLowerCase().trim();
  if (!lower) return null;

  let best: SurvivalVoiceMatch | null = null;
  let bestScore = 0;

  for (const chapter of SURVIVAL_CHAPTERS) {
    for (const kw of chapter.keywords) {
      if (lower.includes(kw)) {
        // Prefer longer / more specific keyword phrases (e.g., "morse code", "oral rehydration", "power outage")
        const score = kw.length + (kw.includes(' ') ? 8 : 0);
        if (score > bestScore) {
          bestScore = score;
          best = {
            chapterId: chapter.id,
            matchedKeyword: kw,
            confidence: Math.min(0.98, 0.84 + Math.min(0.14, score * 0.008)),
          };
        }
      }
    }
  }

  return best;
}

/**
 * Instant offline chapter filter by search text, category chip, or saved bookmarks.
 */
export function searchSurvivalChapters(
  query: string,
  category: SurvivalCategory | 'All' | 'Bookmarked',
  bookmarkedIds: string[]
): SurvivalChapter[] {
  const q = query.trim().toLowerCase();
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const shortWordRe = q.length >= 2 && q.length <= 3 ? new RegExp(`\\b${escaped}\\b`, 'i') : null;
  const matchesText = (text: string) =>
    shortWordRe ? shortWordRe.test(text) : text.toLowerCase().includes(q);

  return SURVIVAL_CHAPTERS.filter((ch) => {
    if (category === 'Bookmarked' && !bookmarkedIds.includes(ch.id)) {
      return false;
    }
    if (category !== 'All' && category !== 'Bookmarked' && ch.category !== category) {
      return false;
    }
    if (!q) return true;
    return (
      matchesText(ch.title) ||
      matchesText(ch.summary) ||
      matchesText(ch.category) ||
      ch.keywords.some((k) => matchesText(k)) ||
      ch.steps.some((s) => matchesText(s.title) || matchesText(s.detail)) ||
      ch.keyFacts.some((f) => matchesText(f.label) || matchesText(f.value))
    );
  });
}
