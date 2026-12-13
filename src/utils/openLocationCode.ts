/**
 * Pure offline Open Location Code (Plus Code) encoder.
 * Implements the standard base-20 Open Location Code algorithm with zero network dependencies.
 */

const CODE_ALPHABET = '23456789CFGHJMPQRVWX';
const ENCODING_BASE = 20;
const SEPARATOR = '+';
const SEPARATOR_POSITION = 8;
const PADDING_CHAR = '0';
const PAIR_CODE_LENGTH = 10;
const GRID_ROWS = 5;
const GRID_COLUMNS = 4;
const LATITUDE_MAX = 90;
const LONGITUDE_MAX = 180;

// Resolution of each pair digit in degrees: 20, 1, 0.05, 0.0025, 0.000125
const PAIR_RESOLUTIONS = [20.0, 1.0, 0.05, 0.0025, 0.000125];

function clipLatitude(latitude: number): number {
  return Math.min(LATITUDE_MAX, Math.max(-LATITUDE_MAX, latitude));
}

function normalizeLongitude(longitude: number): number {
  let lng = longitude;
  while (lng < -LONGITUDE_MAX) {
    lng += 360;
  }
  while (lng >= LONGITUDE_MAX) {
    lng -= 360;
  }
  return lng;
}

function computeLatitudePrecision(codeLength: number): number {
  if (codeLength <= PAIR_CODE_LENGTH) {
    return Math.pow(ENCODING_BASE, Math.floor(codeLength / -2 + 2));
  }
  return Math.pow(ENCODING_BASE, -3) / Math.pow(GRID_ROWS, codeLength - PAIR_CODE_LENGTH);
}

/**
 * Encodes WGS84 latitude and longitude into an Open Location Code (Plus Code).
 * Default codeLength = 10 (~13.9m x 13.9m area); 11 gives ~2.8m x 3.5m precision.
 */
export function encodePlusCode(
  latitude: number,
  longitude: number,
  codeLength = 10
): string {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Latitude and longitude must be finite numbers');
  }
  if (
    codeLength < 2 ||
    (codeLength < PAIR_CODE_LENGTH && codeLength % 2 === 1) ||
    codeLength > 15
  ) {
    throw new Error(`Invalid Open Location Code length: ${codeLength}`);
  }

  let lat = clipLatitude(latitude);
  const lng = normalizeLongitude(longitude);

  // If latitude is exactly 90, shift down by one precision step
  if (lat === LATITUDE_MAX) {
    lat -= computeLatitudePrecision(codeLength);
  }

  // Use integer arithmetic scaled to avoid floating-point rounding drift
  const gridSteps = Math.max(0, codeLength - PAIR_CODE_LENGTH);
  const finalLatRes = PAIR_RESOLUTIONS[4] / Math.pow(GRID_ROWS, gridSteps);
  const finalLngRes = PAIR_RESOLUTIONS[4] / Math.pow(GRID_COLUMNS, gridSteps);

  let latVal = Math.floor((lat + LATITUDE_MAX) / finalLatRes + 1e-9);
  let lngVal = Math.floor((lng + LONGITUDE_MAX) / finalLngRes + 1e-9);

  const gridChars: string[] = [];
  for (let i = 0; i < gridSteps; i += 1) {
    const row = latVal % GRID_ROWS;
    const col = lngVal % GRID_COLUMNS;
    gridChars.unshift(CODE_ALPHABET[row * GRID_COLUMNS + col]);
    latVal = Math.floor(latVal / GRID_ROWS);
    lngVal = Math.floor(lngVal / GRID_COLUMNS);
  }

  const pairChars: string[] = [];
  for (let i = 0; i < PAIR_CODE_LENGTH / 2; i += 1) {
    const lngDigit = lngVal % ENCODING_BASE;
    const latDigit = latVal % ENCODING_BASE;
    pairChars.unshift(CODE_ALPHABET[lngDigit]);
    pairChars.unshift(CODE_ALPHABET[latDigit]);
    latVal = Math.floor(latVal / ENCODING_BASE);
    lngVal = Math.floor(lngVal / ENCODING_BASE);
  }

  const pairCount = Math.min(codeLength, PAIR_CODE_LENGTH);
  let code = pairChars.slice(0, pairCount).join('');

  if (pairCount < SEPARATOR_POSITION) {
    code = code + PADDING_CHAR.repeat(SEPARATOR_POSITION - pairCount) + SEPARATOR;
  } else {
    code =
      code.slice(0, SEPARATOR_POSITION) +
      SEPARATOR +
      code.slice(SEPARATOR_POSITION) +
      gridChars.join('');
  }

  return code;
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(5)}° ${latDir}, ${Math.abs(lng).toFixed(5)}° ${lngDir}`;
}
