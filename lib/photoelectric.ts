export const PHOTOELECTRIC_CONSTANTS = {
  speedOfLight: 299792458,
  electronCharge: 1.602176634e-19,
  planckConstant: 6.62607015e-34,
  planckConstantKnown: 6.62607015e-34,
} as const;

export type PhotoelectricRow = {
  id: string;
  wavelengthNm: string;
  stoppingVoltage: string;
};

export type PhotoelectricPayload = {
  version: 1;
  rows: PhotoelectricRow[];
};

export type PhotoelectricRowResult = {
  row: PhotoelectricRow;
  wavelengthNm: number | null;
  frequencyHz: number | null;
  frequencyThz: number | null;
  photonEnergyEv: number | null;
  stoppingVoltage: number | null;
  complete: boolean;
};

export type PhotoelectricResult = {
  rows: PhotoelectricRowResult[];
  complete: boolean;
  slope: number | null;
  intercept: number | null;
  r2: number | null;
  slopeSe: number | null;
  h: number | null;
  hU: number | null;
  hExpanded: number | null;
  hRelative: number | null;
  hErrorPercent: number | null;
  workFunctionEv: number | null;
  cutoffFrequencyThz: number | null;
  cutoffWavelengthNm: number | null;
};

export const SAMPLE_PHOTOELECTRIC_ROWS: PhotoelectricRow[] = [
  ["404.7", "1.46"],
  ["435.8", "1.24"],
  ["546.1", "0.67"],
  ["577.0", "0.55"],
].map(([wavelengthNm, stoppingVoltage], index) => ({
  id: `pe${index + 1}`,
  wavelengthNm,
  stoppingVoltage,
}));

export const BLANK_PHOTOELECTRIC_ROWS: PhotoelectricRow[] = [
  "404.7",
  "435.8",
  "546.1",
  "577.0",
].map((wavelengthNm, index) => ({
  id: `pe${index + 1}`,
  wavelengthNm,
  stoppingVoltage: "",
}));

export function createDefaultPhotoelectricPayload(): PhotoelectricPayload {
  return {
    version: 1,
    rows: SAMPLE_PHOTOELECTRIC_ROWS.map((row) => ({ ...row })),
  };
}

export function photoelectricNumber(value: string | number): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const cleaned = value.trim().replace(",", ".");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function mean(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function calcPhotoelectric(
  payload: PhotoelectricPayload,
): PhotoelectricResult {
  const rows: PhotoelectricRowResult[] = payload.rows.map((row) => {
    const wavelengthNm = photoelectricNumber(row.wavelengthNm);
    const stoppingVoltage = photoelectricNumber(row.stoppingVoltage);
    const frequencyHz =
      wavelengthNm !== null && wavelengthNm > 0
        ? PHOTOELECTRIC_CONSTANTS.speedOfLight / (wavelengthNm * 1e-9)
        : null;
    return {
      row,
      wavelengthNm,
      frequencyHz,
      frequencyThz: frequencyHz === null ? null : frequencyHz / 1e14,
      photonEnergyEv:
        frequencyHz === null
          ? null
          : (PHOTOELECTRIC_CONSTANTS.planckConstant * frequencyHz) /
            PHOTOELECTRIC_CONSTANTS.electronCharge,
      stoppingVoltage,
      complete:
        wavelengthNm !== null &&
        wavelengthNm > 0 &&
        stoppingVoltage !== null,
    };
  });

  const points = rows
    .filter(
      (row): row is PhotoelectricRowResult & {
        frequencyHz: number;
        stoppingVoltage: number;
      } =>
        row.complete &&
        row.frequencyHz !== null &&
        row.stoppingVoltage !== null,
    )
    .map((row) => ({ x: row.frequencyHz, y: row.stoppingVoltage }));

  const complete = rows.length === 4 && points.length === 4;
  let slope: number | null = null;
  let intercept: number | null = null;
  let r2: number | null = null;
  let slopeSe: number | null = null;

  if (points.length >= 3) {
    const meanX = mean(points.map((point) => point.x));
    const meanY = mean(points.map((point) => point.y));
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (const point of points) {
      const dx = point.x - meanX;
      const dy = point.y - meanY;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
    }
    if (sxx > 0) {
      slope = sxy / sxx;
      intercept = meanY - slope * meanX;
      const sse = points.reduce(
        (sum, point) => sum + (point.y - (slope! * point.x + intercept!)) ** 2,
        0,
      );
      r2 = syy > 0 ? 1 - sse / syy : 1;
      slopeSe = Math.sqrt(sse / Math.max(points.length - 2, 1) / sxx);
    }
  }

  const h =
    slope === null ? null : PHOTOELECTRIC_CONSTANTS.electronCharge * slope;
  const hU =
    slopeSe === null
      ? null
      : PHOTOELECTRIC_CONSTANTS.electronCharge * slopeSe;
  const hExpanded = hU === null ? null : 2 * hU;
  const hErrorPercent =
    h === null
      ? null
      : ((h - PHOTOELECTRIC_CONSTANTS.planckConstantKnown) /
          PHOTOELECTRIC_CONSTANTS.planckConstantKnown) *
        100;
  const workFunctionEv = intercept === null ? null : -intercept;
  const cutoffFrequencyThz =
    intercept !== null && slope !== null && slope !== 0
      ? (-intercept / slope) / 1e14
      : null;

  return {
    rows,
    complete,
    slope,
    intercept,
    r2,
    slopeSe,
    h,
    hU,
    hExpanded,
    hRelative: h && hExpanded !== null ? (hExpanded / h) * 100 : null,
    hErrorPercent,
    workFunctionEv,
    cutoffFrequencyThz,
    cutoffWavelengthNm:
      cutoffFrequencyThz !== null && cutoffFrequencyThz > 0
        ? PHOTOELECTRIC_CONSTANTS.speedOfLight / (cutoffFrequencyThz * 1e14) / 1e-9
        : null,
  };
}

export function normalizePhotoelectricPayload(
  input: unknown,
): PhotoelectricPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<PhotoelectricPayload>;
  if (!Array.isArray(candidate.rows) || candidate.rows.length !== 4) return null;
  const read = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 20) : "";
  const rows: PhotoelectricRow[] = [];
  for (const raw of candidate.rows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<PhotoelectricRow>;
    rows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `pe${rows.length + 1}`,
      wavelengthNm: read(row.wavelengthNm),
      stoppingVoltage: read(row.stoppingVoltage),
    });
  }
  return { version: 1, rows };
}
