import type { SurvivalDiagramId } from '../types';

interface SurvivalDiagramProps {
  diagramId: SurvivalDiagramId;
}

export function SurvivalDiagram({ diagramId }: SurvivalDiagramProps) {
  if (diagramId === 'water-filter') {
    return (
      <figure className="rounded-xl border border-[#24242C] bg-[#0B0B0E] p-3.5">
        <svg
          viewBox="0 0 640 210"
          role="img"
          aria-label="Improvised layered bottle pre-filter and WHO ORS recipe diagram"
          className="h-auto w-full"
        >
          {/* Left: Layered Pre-Filter Bottle */}
          <text x="20" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
            Improvised Bottle Pre-Filter
          </text>
          <path
            d="M46 42 L174 42 L174 128 L124 166 L124 186 L96 186 L96 166 L46 128 Z"
            fill="#14141A"
            stroke="#52525B"
            strokeWidth="2"
          />
          <rect x="49" y="46" width="122" height="22" fill="#3F3F46" />
          <rect x="49" y="70" width="122" height="24" fill="#78716C" />
          <rect x="49" y="96" width="122" height="28" fill="#27272A" />
          <polygon points="54,126 166,126 122,160 98,160" fill="#D4D4D8" fillOpacity="0.22" />
          <circle cx="110" cy="196" r="4" fill="#38BDF8" />
          {/* Callout lines */}
          <line x1="176" y1="57" x2="200" y2="57" stroke="#71717A" strokeWidth="1.5" />
          <text x="206" y="61" fill="#D4D4D8" fontSize="11">1. Pebbles / Coarse Gravel</text>
          <line x1="176" y1="82" x2="200" y2="82" stroke="#71717A" strokeWidth="1.5" />
          <text x="206" y="86" fill="#D4D4D8" fontSize="11">2. Fine Clean Sand</text>
          <line x1="176" y1="110" x2="200" y2="110" stroke="#71717A" strokeWidth="1.5" />
          <text x="206" y="114" fill="#D4D4D8" fontSize="11">3. Crushed Wood Charcoal</text>
          <line x1="150" y1="145" x2="200" y2="145" stroke="#71717A" strokeWidth="1.5" />
          <text x="206" y="149" fill="#D4D4D8" fontSize="11">4. Clean Cloth / Coffee Filter</text>
          <text x="206" y="182" fill="#38BDF8" fontSize="11" fontWeight="600">
            Then Boil 1–3 min or SODIS 6 hr
          </text>

          {/* Divider */}
          <line x1="395" y1="20" x2="395" y2="195" stroke="#27272E" strokeWidth="1.5" />

          {/* Right: WHO ORS Formula Card */}
          <text x="415" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
            WHO Oral Rehydration (ORS)
          </text>
          <rect x="415" y="42" width="205" height="148" rx="12" fill="#161114" stroke="#7F1D1D" strokeWidth="1.5" />
          <text x="432" y="72" fill="#38BDF8" fontSize="14" fontWeight="700">1 Liter Safe Water</text>
          <text x="432" y="92" fill="#A1A1AA" fontSize="11">Boiled &amp; cooled (5 cups)</text>
          <text x="432" y="122" fill="#FAFAFA" fontSize="14" fontWeight="700">+ 6 Level tsp Sugar</text>
          <text x="432" y="152" fill="#FCA5A5" fontSize="14" fontWeight="700">+ 1/2 Level tsp Salt</text>
          <text x="432" y="176" fill="#A1A1AA" fontSize="10.5">Taste: no saltier than tears · Use ≤24h</text>
        </svg>
        <figcaption className="mt-2 text-[11px] text-zinc-400">
          Pre-filtration clears silt only — always disinfect with boiling, SODIS, or unscented bleach before drinking.
        </figcaption>
      </figure>
    );
  }

  if (diagramId === 'shelter-flood') {
    return (
      <figure className="rounded-xl border border-[#24242C] bg-[#0B0B0E] p-3.5">
        <svg
          viewBox="0 0 640 195"
          role="img"
          aria-label="Floodwater depth danger levels and cyclone safe interior room diagram"
          className="h-auto w-full"
        >
          <text x="20" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
            Moving Floodwater Hazard Thresholds
          </text>
          {/* 15 cm bar */}
          <rect x="20" y="46" width="275" height="58" rx="10" fill="#14141A" stroke="#2D2D38" />
          <rect x="20" y="78" width="275" height="26" rx="6" fill="#1D4ED8" fillOpacity="0.45" />
          <text x="34" y="68" fill="#F87171" fontSize="13" fontWeight="700">15 cm (6 in) Moving Water</text>
          <text x="34" y="95" fill="#E4E4E7" fontSize="11">Enough force to sweep an adult off their feet</text>

          {/* 30 cm bar */}
          <rect x="20" y="116" width="275" height="62" rx="10" fill="#14141A" stroke="#7F1D1D" />
          <rect x="20" y="146" width="275" height="32" rx="6" fill="#1E40AF" fillOpacity="0.6" />
          <text x="34" y="138" fill="#FCA5A5" fontSize="13" fontWeight="700">30 cm (12 in) Moving Water</text>
          <text x="34" y="166" fill="#FAFAFA" fontSize="11">Floats most passenger cars — never drive through</text>

          {/* Right: Cyclone Interior Room Floorplan */}
          <text x="335" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
            Cyclone Safe Shelter Zone
          </text>
          <rect x="335" y="42" width="285" height="136" rx="10" fill="#121216" stroke="#52525B" strokeWidth="2" />
          {/* Windows marked danger */}
          <line x1="365" y1="42" x2="430" y2="42" stroke="#EF4444" strokeWidth="4" />
          <line x1="510" y1="42" x2="580" y2="42" stroke="#EF4444" strokeWidth="4" />
          <line x1="335" y1="78" x2="335" y2="140" stroke="#EF4444" strokeWidth="4" />
          {/* Safe inner core */}
          <rect x="415" y="74" width="125" height="72" rx="8" fill="#0F2924" stroke="#14B8A6" strokeWidth="2" />
          <text x="431" y="106" fill="#5EEAD4" fontSize="12" fontWeight="700">SAFE CORE</text>
          <text x="427" y="124" fill="#D4D4D8" fontSize="10.5">Interior · No glass</text>
          <text x="352" y="168" fill="#FCA5A5" fontSize="10.5">Red walls = Window / debris shatter zone</text>
        </svg>
        <figcaption className="mt-2 text-[11px] text-zinc-400">
          Keep as many solid interior walls as possible between you and exterior windows during high winds.
        </figcaption>
      </figure>
    );
  }

  if (diagramId === 'morse-compass') {
    return (
      <figure className="rounded-xl border border-[#24242C] bg-[#0B0B0E] p-3.5">
        <svg
          viewBox="0 0 640 195"
          role="img"
          aria-label="International SOS Morse timing and Shadow-Stick Sun Compass diagram"
          className="h-auto w-full"
        >
          {/* Left: Morse SOS */}
          <text x="20" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
            International SOS Morse Pattern
          </text>
          <rect x="20" y="42" width="290" height="136" rx="12" fill="#161012" stroke="#7F1D1D" strokeWidth="1.5" />
          {/* S: 3 dots */}
          <circle cx="52" cy="96" r="8" fill="#EF4444" />
          <circle cx="76" cy="96" r="8" fill="#EF4444" />
          <circle cx="100" cy="96" r="8" fill="#EF4444" />
          <text x="70" y="132" fill="#FCA5A5" fontSize="13" fontWeight="700">S</text>
          {/* O: 3 dashes */}
          <rect x="124" y="88" width="26" height="16" rx="5" fill="#FAFAFA" />
          <rect x="158" y="88" width="26" height="16" rx="5" fill="#FAFAFA" />
          <rect x="192" y="88" width="26" height="16" rx="5" fill="#FAFAFA" />
          <text x="165" y="132" fill="#FAFAFA" fontSize="13" fontWeight="700">O</text>
          {/* S: 3 dots */}
          <circle cx="242" cy="96" r="8" fill="#EF4444" />
          <circle cx="266" cy="96" r="8" fill="#EF4444" />
          <circle cx="290" cy="96" r="8" fill="#EF4444" />
          <text x="260" y="132" fill="#FCA5A5" fontSize="13" fontWeight="700">S</text>
          <text x="36" y="160" fill="#A1A1AA" fontSize="11">
            3 Short · 3 Long (3× dot) · 3 Short · Pause
          </text>

          {/* Right: Shadow-Stick Sun Compass */}
          <text x="336" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
            Shadow-Stick Sun Compass
          </text>
          <rect x="336" y="42" width="284" height="136" rx="12" fill="#121216" stroke="#2D2D38" />
          {/* Vertical stick */}
          <line x1="478" y1="62" x2="478" y2="122" stroke="#D4D4D8" strokeWidth="3.5" strokeLinecap="round" />
          <text x="486" y="75" fill="#A1A1AA" fontSize="10.5">1 m Stick</text>
          {/* Shadow lines */}
          <line x1="478" y1="122" x2="388" y2="144" stroke="#71717A" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="478" y1="122" x2="564" y2="144" stroke="#71717A" strokeWidth="2" strokeDasharray="4 3" />
          {/* W-E Line */}
          <line x1="376" y1="144" x2="578" y2="144" stroke="#14B8A6" strokeWidth="2.5" />
          <circle cx="388" cy="144" r="6" fill="#F59E0B" />
          <circle cx="564" cy="144" r="6" fill="#14B8A6" />
          <text x="358" y="166" fill="#FCD34D" fontSize="11" fontWeight="700">Tip 1 (West)</text>
          <text x="512" y="166" fill="#5EEAD4" fontSize="11" fontWeight="700">Tip 2 +20 min (East)</text>
          {/* North arrow */}
          <line x1="478" y1="144" x2="478" y2="90" stroke="#EF4444" strokeWidth="2" />
          <polygon points="478,82 472,94 484,94" fill="#EF4444" />
          <text x="454" y="106" fill="#FCA5A5" fontSize="11" fontWeight="700">N</text>
        </svg>
        <figcaption className="mt-2 text-[11px] text-zinc-400">
          Stand with Tip 1 (West) at your left foot and Tip 2 (East) at your right foot to face true North.
        </figcaption>
      </figure>
    );
  }

  if (diagramId === 'grid-down-kit') {
    return (
      <figure className="rounded-xl border border-[#24242C] bg-[#0B0B0E] p-3.5">
        <svg
          viewBox="0 0 640 175"
          role="img"
          aria-label="Power outage food safety timelines and outdoor generator clearance diagram"
          className="h-auto w-full"
        >
          <text x="20" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
            Unopened Food Safety Timelines (No Power)
          </text>
          <rect x="20" y="42" width="185" height="114" rx="12" fill="#14141A" stroke="#2D2D38" />
          <text x="34" y="70" fill="#5EEAD4" fontSize="22" fontWeight="700">4 hrs</text>
          <text x="34" y="94" fill="#FAFAFA" fontSize="12" fontWeight="600">Refrigerator (Closed)</text>
          <text x="34" y="114" fill="#A1A1AA" fontSize="10.5">Discard perishables held</text>
          <text x="34" y="128" fill="#A1A1AA" fontSize="10.5">&gt;4°C for over 2 hours</text>

          <rect x="220" y="42" width="185" height="114" rx="12" fill="#14141A" stroke="#2D2D38" />
          <text x="234" y="70" fill="#38BDF8" fontSize="22" fontWeight="700">24–48 hrs</text>
          <text x="234" y="94" fill="#FAFAFA" fontSize="12" fontWeight="600">Freezer (Half / Full)</text>
          <text x="234" y="114" fill="#A1A1AA" fontSize="10.5">Safe to refreeze if ice</text>
          <text x="234" y="128" fill="#A1A1AA" fontSize="10.5">crystals remain solid</text>

          <rect x="420" y="42" width="200" height="114" rx="12" fill="#1B0E10" stroke="#991B1B" />
          <text x="434" y="70" fill="#F87171" fontSize="22" fontWeight="700">≥ 6 m (20 ft)</text>
          <text x="434" y="94" fill="#FAFAFA" fontSize="12" fontWeight="600">Generator Clearance</text>
          <text x="434" y="114" fill="#FCA5A5" fontSize="10.5">Outdoors only — prevents</text>
          <text x="434" y="128" fill="#FCA5A5" fontSize="10.5">lethal Carbon Monoxide</text>
        </svg>
        <figcaption className="mt-2 text-[11px] text-zinc-400">
          Carbon monoxide is colorless and odorless — never run fuel generators or camp stoves inside or on balconies.
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="rounded-xl border border-[#24242C] bg-[#0B0B0E] p-3.5">
      <svg
        viewBox="0 0 640 175"
        role="img"
        aria-label="Improvised splint immobilization and field sanitation 60 meter separation diagram"
        className="h-auto w-full"
      >
        {/* Left: Rigid Splint */}
        <text x="20" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
          Improvised Rigid Splint Placement
        </text>
        <rect x="20" y="42" width="290" height="114" rx="12" fill="#14141A" stroke="#2D2D38" />
        {/* Limb + Splint board */}
        <rect x="52" y="84" width="226" height="24" rx="12" fill="#27272E" stroke="#52525B" />
        <rect x="42" y="112" width="246" height="10" rx="3" fill="#14B8A6" fillOpacity="0.65" />
        {/* Fracture zone */}
        <line x1="158" y1="84" x2="170" y2="108" stroke="#EF4444" strokeWidth="3" />
        <text x="136" y="72" fill="#FCA5A5" fontSize="10.5" fontWeight="700">Injury Site</text>
        {/* Ties away from fracture */}
        <rect x="86" y="80" width="12" height="46" rx="2" fill="#E4E4E7" fillOpacity="0.7" />
        <rect x="232" y="80" width="12" height="46" rx="2" fill="#E4E4E7" fillOpacity="0.7" />
        <text x="42" y="142" fill="#A1A1AA" fontSize="10.5">
          Tie ABOVE &amp; BELOW fracture · Check warm fingers/toes
        </text>

        {/* Right: 60m Water vs Sanitation */}
        <text x="336" y="24" fill="#E4E4E7" fontSize="13" fontWeight="700">
          Field Sanitation Safe Distance
        </text>
        <rect x="336" y="42" width="284" height="114" rx="12" fill="#14141A" stroke="#2D2D38" />
        <circle cx="382" cy="96" r="22" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
        <text x="366" y="100" fill="#E0F2FE" fontSize="11" fontWeight="700">Water</text>
        <line x1="410" y1="96" x2="546" y2="96" stroke="#EF4444" strokeWidth="2" strokeDasharray="5 4" />
        <text x="444" y="86" fill="#FCA5A5" fontSize="12" fontWeight="700">≥ 60 m (200 ft)</text>
        <text x="448" y="114" fill="#A1A1AA" fontSize="10.5">Downhill away</text>
        <circle cx="574" cy="96" r="22" fill="#271A1C" stroke="#EF4444" strokeWidth="2" />
        <text x="556" y="100" fill="#FECACA" fontSize="10.5" fontWeight="700">Waste</text>
      </svg>
      <figcaption className="mt-2 text-[11px] text-zinc-400">
        Pad splints with soft cloth, avoid tying over the break, and keep sanitation strictly downhill from drinking water.
      </figcaption>
    </figure>
  );
}
