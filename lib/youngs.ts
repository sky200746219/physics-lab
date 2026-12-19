export const YOUNG_CONSTANTS = {
  standardGravity: 9.8,
  lengthLimitM: 0.5 / 1000,
  mirrorScaleLimitM: 0.5 / 1000,
  leverArmLimitM: 0.02 / 1000,
  diameterLimitM: 0.005 / 1000,
  readingDifferenceLimitM: 0.3 / 1000,
} as const;

export type YoungRow = {
  id: string;
  load: string;
  nAdd: string;
  nRemove: string;
};

export type YoungPayload = {
  version: 1;
  lengthMm: string;
  mirrorScaleMm: string;
  leverArmMm: string;
  diameters: string[];
  rows: YoungRow[];
};

export type YoungRowResult = {
  row: YoungRow;
  loadKg: number | null;
  nAddMm: number | null;
  nRemoveMm: number | null;
  averageMm: number | null;
  complete: boolean;
};

export type YoungFitPoint = {
  id: string;
  loadKg: number;
  readingMm: number;
  predictedMm: number;
  residualMm: number;
};

export type YoungFit = {
  points: YoungFitPoint[];
  slope: number;
  intercept: number;
  r2: number;
  slopeSe: number;
  interceptSe: number;
};

export type YoungResult = {
  rows: YoungRowResult[];
  complete: boolean;
  diameterMeanMm: number | null;
  diameterSdMm: number | null;
  diameterUaMm: number | null;
  diameterUbMm: number | null;
  diameterUMm: number | null;
  differencesMm: number[];
  deltaNMm: number | null;
  deltaNSdMm: number | null;
  deltaNUaMm: number | null;
  deltaNUbMm: number | null;
  deltaNUMm: number | null;
  deltaFkg: number | null;
  deltaFN: number | null;
  modulusPa: number | null;
  relativeU: number | null;
  expandedUPa: number | null;
  expandedUGpa: number | null;
  textbookRelativeU: number | null;
  fit: YoungFit | null;
  lengthMm: number | null;
  mirrorScaleMm: number | null;
  leverArmMm: number | null;
};

export const SAMPLE_YOUNG_DIAMETERS = ["0.598", "0.601", "0.600", "0.599", "0.602"];
const SAMPLE_READINGS: Array<[string, string, string]> = [
  ["1", "50.08", "49.94"],
  ["2", "53.77", "53.64"],
  ["3", "57.46", "57.35"],
  ["4", "61.14", "61.06"],
  ["5", "64.84", "64.76"],
  ["6", "68.52", "68.48"],
  ["7", "72.22", "72.18"],
  ["8", "75.93", "75.87"],
];

export const SAMPLE_YOUNG_ROWS: YoungRow[] = SAMPLE_READINGS.map(
  (values, index) => ({
    id: `y${index + 1}`,
    load: values[0],
    nAdd: values[1],
    nRemove: values[2],
  }),
);

export const BLANK_YOUNG_ROWS: YoungRow[] = Array.from({ length: 8 }, (_, index) => ({
  id: `y${index + 1}`,
  load: String(index + 1),
  nAdd: "",
  nRemove: "",
}));

export function createDefaultYoungPayload(): YoungPayload {
  return {
    version: 1,
    lengthMm: "800.0",
    mirrorScaleMm: "1000.0",
    leverArmMm: "75.0",
    diameters: [...SAMPLE_YOUNG_DIAMETERS],
    rows: SAMPLE_YOUNG_ROWS.map((row) => ({ ...row })),
  };
}

export function youngNumber(value: string | number): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const cleaned = value.trim().replace(",", ".");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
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

function linearFit(
  points: Array<{ id: string; x: number; y: number }>,
): YoungFit | null {
  if (points.length < 3) return null;
  const count = points.length;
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
  if (sxx <= 0) return null;
  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const sse = points.reduce((sum, point) => {
    const predicted = slope * point.x + intercept;
    return sum + (point.y - predicted) ** 2;
  }, 0);
  const r2 = syy > 0 ? 1 - sse / syy : 1;
  const residualVariance = sse / Math.max(count - 2, 1);
  const slopeSe = Math.sqrt(residualVariance / sxx);
  const interceptSe = Math.sqrt(
    residualVariance * (1 / count + (meanX * meanX) / sxx),
  );
  return {
    points: points.map((point) => {
      const predictedMm = slope * point.x + intercept;
      return {
        id: point.id,
        loadKg: point.x,
        readingMm: point.y,
        predictedMm,
        residualMm: point.y - predictedMm,
      };
    }),
    slope,
    intercept,
    r2,
    slopeSe,
    interceptSe,
  };
}

export function calcYoungRows(rows: YoungRow[]): YoungRowResult[] {
  return rows.map((row) => {
    const loadKg = youngNumber(row.load);
    const nAddMm = youngNumber(row.nAdd);
    const nRemoveMm = youngNumber(row.nRemove);
    const complete = loadKg !== null && nAddMm !== null && nRemoveMm !== null;
    return {
      row,
      loadKg,
      nAddMm,
      nRemoveMm,
      averageMm: complete ? (nAddMm + nRemoveMm) / 2 : null,
      complete,
    };
  });
}

export function calcYoung(payload: YoungPayload): YoungResult {
  const rows = calcYoungRows(payload.rows);
  const lengthMm = youngNumber(payload.lengthMm);
  const mirrorScaleMm = youngNumber(payload.mirrorScaleMm);
  const leverArmMm = youngNumber(payload.leverArmMm);
  const diameters = payload.diameters.map(youngNumber);
  const diametersValid =
    diameters.length === 5 && diameters.every((value) => value !== null && value > 0);
  const rowsComplete = rows.length === 8 && rows.every((row) => row.complete);

  let diameterMeanMm: number | null = null;
  let diameterSdMm: number | null = null;
  let diameterUaMm: number | null = null;
  let diameterUbMm: number | null = null;
  let diameterUMm: number | null = null;
  let differencesMm: number[] = [];
  let deltaNMm: number | null = null;
  let deltaNSdMm: number | null = null;
  let deltaNUaMm: number | null = null;
  let deltaNUbMm: number | null = null;
  let deltaNUMm: number | null = null;
  let deltaFkg: number | null = null;
  let deltaFN: number | null = null;
  let modulusPa: number | null = null;
  let relativeU: number | null = null;
  let expandedUPa: number | null = null;
  let textbookRelativeU: number | null = null;
  let fit: YoungFit | null = null;

  if (diametersValid) {
    const values = diameters as number[];
    diameterMeanMm = mean(values);
    diameterSdMm = sampleSd(values);
    diameterUaMm = diameterSdMm / Math.sqrt(values.length);
    diameterUbMm = YOUNG_CONSTANTS.diameterLimitM * 1000 / Math.sqrt(3);
    diameterUMm = Math.sqrt(diameterUaMm ** 2 + diameterUbMm ** 2);
  }

  if (rowsComplete) {
    const completeRows = rows as Array<
      YoungRowResult & { loadKg: number; averageMm: number }
    >;
    differencesMm = [
      completeRows[4].averageMm - completeRows[0].averageMm,
      completeRows[5].averageMm - completeRows[1].averageMm,
      completeRows[6].averageMm - completeRows[2].averageMm,
      completeRows[7].averageMm - completeRows[3].averageMm,
    ];
    deltaNMm = mean(differencesMm);
    deltaNSdMm = sampleSd(differencesMm);
    deltaNUaMm = deltaNSdMm / Math.sqrt(differencesMm.length);
    deltaNUbMm = YOUNG_CONSTANTS.readingDifferenceLimitM * 1000 / Math.sqrt(3);
    deltaNUMm = Math.sqrt(deltaNUaMm ** 2 + deltaNUbMm ** 2);
    deltaFkg = mean([
      completeRows[4].loadKg - completeRows[0].loadKg,
      completeRows[5].loadKg - completeRows[1].loadKg,
      completeRows[6].loadKg - completeRows[2].loadKg,
      completeRows[7].loadKg - completeRows[3].loadKg,
    ]);
    deltaFN = deltaFkg * YOUNG_CONSTANTS.standardGravity;

    fit = linearFit(
      completeRows.map((row) => ({
        id: row.row.id,
        x: row.loadKg,
        y: row.averageMm,
      })),
    );

    if (
      lengthMm !== null &&
      mirrorScaleMm !== null &&
      leverArmMm !== null &&
      lengthMm > 0 &&
      mirrorScaleMm > 0 &&
      leverArmMm > 0 &&
      diameterMeanMm !== null &&
      deltaNMm !== null &&
      deltaNMm > 0 &&
      deltaFkg !== null &&
      deltaFkg > 0 &&
      deltaFN !== null
    ) {
      const lengthM = lengthMm / 1000;
      const mirrorScaleM = mirrorScaleMm / 1000;
      const leverArmM = leverArmMm / 1000;
      const diameterM = diameterMeanMm / 1000;
      const deltaNM = deltaNMm / 1000;
      modulusPa =
        (8 * lengthM * mirrorScaleM * deltaFN) /
        (Math.PI * diameterM ** 2 * leverArmM * deltaNM);

      if (diameterUMm !== null && deltaNUMm !== null) {
        const uLength = YOUNG_CONSTANTS.lengthLimitM / Math.sqrt(3);
        const uMirrorScale = YOUNG_CONSTANTS.mirrorScaleLimitM / Math.sqrt(3);
        const uLeverArm = YOUNG_CONSTANTS.leverArmLimitM / Math.sqrt(3);
        relativeU = Math.sqrt(
          (uLength / lengthM) ** 2 +
            (uMirrorScale / mirrorScaleM) ** 2 +
            (2 * (diameterUMm / 1000) / diameterM) ** 2 +
            (uLeverArm / leverArmM) ** 2 +
            (deltaNUMm / 1000 / deltaNM) ** 2,
        );
        expandedUPa = 2 * modulusPa * relativeU;
        textbookRelativeU =
          2 * (YOUNG_CONSTANTS.diameterLimitM * 1000 / diameterMeanMm) +
          YOUNG_CONSTANTS.readingDifferenceLimitM * 1000 / deltaNMm;
      }
    }
  }

  return {
    rows,
    complete: rowsComplete && diametersValid,
    diameterMeanMm,
    diameterSdMm,
    diameterUaMm,
    diameterUbMm,
    diameterUMm,
    differencesMm,
    deltaNMm,
    deltaNSdMm,
    deltaNUaMm,
    deltaNUbMm,
    deltaNUMm,
    deltaFkg,
    deltaFN,
    modulusPa,
    relativeU,
    expandedUPa,
    expandedUGpa: expandedUPa === null ? null : expandedUPa / 1e9,
    textbookRelativeU,
    fit,
    lengthMm,
    mirrorScaleMm,
    leverArmMm,
  };
}

export function normalizeYoungPayload(input: unknown): YoungPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<YoungPayload>;
  if (
    !Array.isArray(candidate.diameters) ||
    candidate.diameters.length !== 5 ||
    !Array.isArray(candidate.rows) ||
    candidate.rows.length !== 8
  ) {
    return null;
  }
  const read = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 20) : "";
  const diameters = candidate.diameters.map((value) => read(value));
  const rows: YoungRow[] = [];
  for (const raw of candidate.rows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<YoungRow>;
    rows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `y${rows.length + 1}`,
      load: read(row.load),
      nAdd: read(row.nAdd),
      nRemove: read(row.nRemove),
    });
  }
  return {
    version: 1,
    lengthMm: read(candidate.lengthMm),
    mirrorScaleMm: read(candidate.mirrorScaleMm),
    leverArmMm: read(candidate.leverArmMm),
    diameters,
    rows,
  };
}
