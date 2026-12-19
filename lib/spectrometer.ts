export const SPECTROMETER_CONSTANTS = {
  readingResolutionArcmin: 1,
  measurementCount: 5,
} as const;

export type SpectrometerRow = {
  id: string;
  alpha1: string;
  beta1: string;
  alpha2: string;
  beta2: string;
};

export type SpectrometerPayload = {
  version: 1;
  apexRows: SpectrometerRow[];
  deviationRows: SpectrometerRow[];
};

export type AngleRowResult = {
  row: SpectrometerRow;
  deltaAlpha: number | null;
  deltaBeta: number | null;
  turningAngle: number | null;
  value: number | null;
  complete: boolean;
};

export type AngleSetResult = {
  rows: AngleRowResult[];
  values: number[];
  complete: boolean;
  mean: number | null;
  sd: number | null;
  uA: number | null;
};

export type SpectrometerResult = {
  apex: AngleSetResult;
  deviation: AngleSetResult;
  complete: boolean;
  n: number | null;
  nRows: Array<number | null>;
  nMean: number | null;
  derivativeA: number | null;
  derivativeD: number | null;
  contributionA: number | null;
  contributionD: number | null;
  uN: number | null;
  expandedUN: number | null;
  relativeU: number | null;
};

const SAMPLE_APEX_READINGS: Array<[string, string, string, string]> = [
  ["120.02", "300.02", "240.10", "60.10"],
  ["119.98", "299.98", "240.04", "60.04"],
  ["120.05", "300.05", "240.10", "60.10"],
  ["120.00", "300.00", "239.98", "59.98"],
  ["119.96", "299.96", "240.02", "60.02"],
];

const SAMPLE_DEVIATION_READINGS: Array<[string, string, string, string]> = [
  ["150.00", "330.00", "189.18", "9.18"],
  ["150.02", "330.02", "189.15", "9.15"],
  ["149.98", "329.98", "189.20", "9.20"],
  ["150.00", "330.00", "189.10", "9.10"],
  ["150.01", "330.01", "189.16", "9.16"],
];

export const SAMPLE_SPECTROMETER_APEX_ROWS: SpectrometerRow[] =
  SAMPLE_APEX_READINGS.map((values, index) => ({
    id: `sa${index + 1}`,
    alpha1: values[0],
    beta1: values[1],
    alpha2: values[2],
    beta2: values[3],
  }));

export const SAMPLE_SPECTROMETER_DEVIATION_ROWS: SpectrometerRow[] =
  SAMPLE_DEVIATION_READINGS.map((values, index) => ({
    id: `sd${index + 1}`,
    alpha1: values[0],
    beta1: values[1],
    alpha2: values[2],
    beta2: values[3],
  }));

function blankRows(prefix: string): SpectrometerRow[] {
  return Array.from({ length: 5 }, (_, index) => ({
    id: `${prefix}${index + 1}`,
    alpha1: "",
    beta1: "",
    alpha2: "",
    beta2: "",
  }));
}

export const BLANK_SPECTROMETER_APEX_ROWS = blankRows("sa");
export const BLANK_SPECTROMETER_DEVIATION_ROWS = blankRows("sd");

export function createDefaultSpectrometerPayload(): SpectrometerPayload {
  return {
    version: 1,
    apexRows: SAMPLE_SPECTROMETER_APEX_ROWS.map((row) => ({ ...row })),
    deviationRows: SAMPLE_SPECTROMETER_DEVIATION_ROWS.map((row) => ({
      ...row,
    })),
  };
}

export function parseAngle(value: string | number): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const raw = value.trim().replace(",", ".");
  if (!raw) return null;

  const dms =
    /^(\d+(?:\.\d+)?)\s*(?:°|度)\s*(?:(\d+(?:\.\d+)?)\s*(?:′|'|分)?)?\s*(?:(\d+(?:\.\d+)?)\s*(?:″|"|秒)?)?\s*$/.exec(
      raw,
    );
  if (dms) {
    const degrees = Number(dms[1]);
    const minutes = dms[2] ? Number(dms[2]) : 0;
    const seconds = dms[3] ? Number(dms[3]) : 0;
    if (
      Number.isFinite(degrees) &&
      Number.isFinite(minutes) &&
      Number.isFinite(seconds)
    ) {
      return degrees + minutes / 60 + seconds / 3600;
    }
  }

  const numeric = Number(raw.replace(/°$/, ""));
  return Number.isFinite(numeric) ? numeric : null;
}

export function angularDifference(a: number, b: number) {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function mean(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function sampleSd(values: number[]) {
  if (values.length < 2) return 0;
  const average = mean(values);
  const variance =
    values.reduce((sum, value) => sum + (value - average) ** 2, 0) /
    (values.length - 1);
  return Math.sqrt(variance);
}

export function calcAngleSet(
  rows: SpectrometerRow[],
  factor: 0.5 | 1,
): AngleSetResult {
  const results: AngleRowResult[] = rows.map((row) => {
    const alpha1 = parseAngle(row.alpha1);
    const beta1 = parseAngle(row.beta1);
    const alpha2 = parseAngle(row.alpha2);
    const beta2 = parseAngle(row.beta2);
    const complete =
      alpha1 !== null &&
      beta1 !== null &&
      alpha2 !== null &&
      beta2 !== null;
    if (!complete) {
      return {
        row,
        deltaAlpha: null,
        deltaBeta: null,
        turningAngle: null,
        value: null,
        complete: false,
      };
    }
    const deltaAlpha = angularDifference(alpha2 as number, alpha1 as number);
    const deltaBeta = angularDifference(beta2 as number, beta1 as number);
    const turningAngle = (deltaAlpha + deltaBeta) / 2;
    return {
      row,
      deltaAlpha,
      deltaBeta,
      turningAngle,
      value: turningAngle * factor,
      complete: true,
    };
  });

  const values = results
    .map((row) => row.value)
    .filter((value): value is number => value !== null);
  const complete = rows.length === 5 && values.length === 5;
  const average = values.length > 0 ? mean(values) : null;
  const sd = values.length > 1 ? sampleSd(values) : null;
  const uA =
    sd !== null && values.length > 0 ? sd / Math.sqrt(values.length) : null;

  return { rows: results, values, complete, mean: average, sd, uA };
}

function refractiveIndex(apexDeg: number, deviationDeg: number) {
  const halfA = (apexDeg * Math.PI) / 360;
  const mid = ((apexDeg + deviationDeg) * Math.PI) / 360;
  return Math.sin(mid) / Math.sin(halfA);
}

export function calcSpectrometer(
  payload: SpectrometerPayload,
): SpectrometerResult {
  const apex = calcAngleSet(payload.apexRows, 0.5);
  const deviation = calcAngleSet(payload.deviationRows, 1);
  const complete = apex.complete && deviation.complete;

  let n: number | null = null;
  let derivativeA: number | null = null;
  let derivativeD: number | null = null;
  let contributionA: number | null = null;
  let contributionD: number | null = null;
  let uN: number | null = null;
  let expandedUN: number | null = null;
  let relativeU: number | null = null;

  if (
    apex.mean !== null &&
    deviation.mean !== null &&
    apex.uA !== null &&
    deviation.uA !== null
  ) {
    const apexRad = (apex.mean * Math.PI) / 180;
    const deviationRad = (deviation.mean * Math.PI) / 180;
    const mid = (apexRad + deviationRad) / 2;
    const halfA = apexRad / 2;
    n = refractiveIndex(apex.mean, deviation.mean);

    // Derivatives with respect to angles, expressed per degree.
    const derivativeARad =
      n *
      0.5 *
      (Math.cos(mid) / Math.sin(mid) - Math.cos(halfA) / Math.sin(halfA));
    const derivativeDRad = n * 0.5 * (Math.cos(mid) / Math.sin(mid));
    derivativeA = derivativeARad * (Math.PI / 180);
    derivativeD = derivativeDRad * (Math.PI / 180);
    contributionA = Math.abs(derivativeA) * apex.uA;
    contributionD = Math.abs(derivativeD) * deviation.uA;
    uN = Math.sqrt(contributionA ** 2 + contributionD ** 2);
    expandedUN = 2 * uN;
    relativeU = (expandedUN / n) * 100;
  }

  const nRows = apex.rows.map((apexRow, index) => {
    const deviationRow = deviation.rows[index];
    if (
      apexRow.value === null ||
      !deviationRow ||
      deviationRow.value === null
    ) {
      return null;
    }
    return refractiveIndex(apexRow.value, deviationRow.value);
  });
  const validNRows = nRows.filter((value): value is number => value !== null);

  return {
    apex,
    deviation,
    complete,
    n,
    nRows,
    nMean: validNRows.length > 0 ? mean(validNRows) : null,
    derivativeA,
    derivativeD,
    contributionA,
    contributionD,
    uN,
    expandedUN,
    relativeU,
  };
}

export function normalizeSpectrometerPayload(
  input: unknown,
): SpectrometerPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<SpectrometerPayload>;
  if (
    !Array.isArray(candidate.apexRows) ||
    candidate.apexRows.length !== 5 ||
    !Array.isArray(candidate.deviationRows) ||
    candidate.deviationRows.length !== 5
  ) {
    return null;
  }
  const read = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 20) : "";
  const normalizeRows = (
    rows: unknown[],
    prefix: string,
  ): SpectrometerRow[] | null => {
    const normalized: SpectrometerRow[] = [];
    for (const raw of rows) {
      if (!raw || typeof raw !== "object") return null;
      const row = raw as Partial<SpectrometerRow>;
      normalized.push({
        id:
          typeof row.id === "string"
            ? row.id.slice(0, 40)
            : `${prefix}${normalized.length + 1}`,
        alpha1: read(row.alpha1),
        beta1: read(row.beta1),
        alpha2: read(row.alpha2),
        beta2: read(row.beta2),
      });
    }
    return normalized;
  };
  const apexRows = normalizeRows(candidate.apexRows, "sa");
  const deviationRows = normalizeRows(candidate.deviationRows, "sd");
  if (!apexRows || !deviationRows) return null;
  return { version: 1, apexRows, deviationRows };
}
