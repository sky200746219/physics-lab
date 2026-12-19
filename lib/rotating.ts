export const ROTATING_CONSTANTS = {
  defaultDiameterMm: 102,
  defaultScreenHeightMm: 100,
  defaultLiquidHeightMm: 56,
  zeroOffsetMm: 5,
  qingdaoGravity: 9.7985,
} as const;

export type RotatingHeightRow = {
  id: string;
  n: string;
  deltaH: string;
};

export type RotatingSlopeRow = {
  id: string;
  n: string;
  d: string;
};

export type RotatingPayload = {
  version: 1;
  diameterMm: string;
  screenHeightMm: string;
  liquidHeightMm: string;
  heightRows: RotatingHeightRow[];
  slopeRows: RotatingSlopeRow[];
};

export type HeightRowResult = {
  row: RotatingHeightRow;
  n: number | null;
  deltaH: number | null;
  g: number | null;
  complete: boolean;
};

export type SlopeRowResult = {
  row: RotatingSlopeRow;
  n: number | null;
  d: number | null;
  tan2Theta: number | null;
  thetaDeg: number | null;
  tanTheta: number | null;
  g: number | null;
  complete: boolean;
};

export type RotatingResult = {
  heightRows: HeightRowResult[];
  slopeRows: SlopeRowResult[];
  complete: boolean;
  diameterMm: number | null;
  screenHeightMm: number | null;
  liquidHeightMm: number | null;
  heightMean: number | null;
  heightSd: number | null;
  heightUa: number | null;
  slopeMean: number | null;
  slopeSd: number | null;
  slopeUa: number | null;
  slopeK: number | null;
  slopeR2: number | null;
  gFit: number | null;
  gFitU: number | null;
  gFitExpanded: number | null;
  gRelative: number | null;
  relativeError: number | null;
};

export const SAMPLE_ROTATING_HEIGHT_ROWS: RotatingHeightRow[] = [
  ["40", "2.35"],
  ["50", "3.61"],
  ["60", "5.28"],
  ["70", "7.10"],
  ["80", "9.35"],
  ["90", "11.75"],
].map(([n, deltaH], index) => ({
  id: `rh${index + 1}`,
  n,
  deltaH,
}));

export const SAMPLE_ROTATING_SLOPE_ROWS: RotatingSlopeRow[] = [
  ["50", "9.02"],
  ["55", "10.88"],
  ["60", "13.10"],
  ["65", "15.43"],
  ["70", "18.15"],
  ["75", "21.02"],
  ["80", "24.41"],
  ["85", "28.00"],
].map(([n, d], index) => ({
  id: `rs${index + 1}`,
  n,
  d,
}));

export const BLANK_ROTATING_HEIGHT_ROWS: RotatingHeightRow[] = [
  "40",
  "50",
  "60",
  "70",
  "80",
  "90",
].map((n, index) => ({ id: `rh${index + 1}`, n, deltaH: "" }));

export const BLANK_ROTATING_SLOPE_ROWS: RotatingSlopeRow[] = [
  "50",
  "55",
  "60",
  "65",
  "70",
  "75",
  "80",
  "85",
].map((n, index) => ({ id: `rs${index + 1}`, n, d: "" }));

export function createDefaultRotatingPayload(): RotatingPayload {
  return {
    version: 1,
    diameterMm: "102",
    screenHeightMm: "100",
    liquidHeightMm: "56",
    heightRows: SAMPLE_ROTATING_HEIGHT_ROWS.map((row) => ({ ...row })),
    slopeRows: SAMPLE_ROTATING_SLOPE_ROWS.map((row) => ({ ...row })),
  };
}

export function rotatingNumber(value: string | number): number | null {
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

export function calcRotating(payload: RotatingPayload): RotatingResult {
  const diameterMm = rotatingNumber(payload.diameterMm);
  const screenHeightMm = rotatingNumber(payload.screenHeightMm);
  const liquidHeightMm = rotatingNumber(payload.liquidHeightMm);
  const diameterM =
    diameterMm !== null && diameterMm > 0 ? diameterMm / 1000 : null;
  const heightDifference =
    screenHeightMm !== null &&
    liquidHeightMm !== null &&
    screenHeightMm > liquidHeightMm
      ? screenHeightMm - liquidHeightMm
      : null;

  const heightRows: HeightRowResult[] = payload.heightRows.map((row) => {
    const n = rotatingNumber(row.n);
    const deltaH = rotatingNumber(row.deltaH);
    const complete =
      n !== null && n > 0 && deltaH !== null && deltaH > 0 && diameterM !== null;
    return {
      row,
      n,
      deltaH,
      g:
        complete && diameterM !== null
          ? (Math.PI ** 2 * diameterM ** 2 * (n as number) ** 2) /
            (7200 * ((deltaH as number) / 1000))
          : null,
      complete,
    };
  });

  const slopeRows: SlopeRowResult[] = payload.slopeRows.map((row) => {
    const n = rotatingNumber(row.n);
    const d = rotatingNumber(row.d);
    const complete =
      n !== null &&
      n > 0 &&
      d !== null &&
      d > 0 &&
      heightDifference !== null &&
      diameterM !== null;
    if (!complete || heightDifference === null || d === null || n === null) {
      return {
        row,
        n,
        d,
        tan2Theta: null,
        thetaDeg: null,
        tanTheta: null,
        g: null,
        complete: false,
      };
    }
    const tan2Theta = d / heightDifference;
    const theta = 0.5 * Math.atan(tan2Theta);
    const tanTheta = Math.tan(theta);
    const g =
      diameterM !== null && tanTheta > 0
        ? (2 * Math.PI ** 2 * diameterM * n ** 2) /
          (3600 * Math.sqrt(2) * tanTheta)
        : null;
    return {
      row,
      n,
      d,
      tan2Theta,
      thetaDeg: (theta * 180) / Math.PI,
      tanTheta,
      g,
      complete: true,
    };
  });

  const heightG = heightRows
    .map((row) => row.g)
    .filter((value): value is number => value !== null);
  const slopeG = slopeRows
    .map((row) => row.g)
    .filter((value): value is number => value !== null);
  const heightMean = heightG.length > 0 ? mean(heightG) : null;
  const heightSd = heightG.length > 1 ? sampleSd(heightG) : null;
  const heightUa =
    heightSd !== null && heightG.length > 0
      ? heightSd / Math.sqrt(heightG.length)
      : null;
  const slopeMean = slopeG.length > 0 ? mean(slopeG) : null;
  const slopeSd = slopeG.length > 1 ? sampleSd(slopeG) : null;
  const slopeUa =
    slopeSd !== null && slopeG.length > 0
      ? slopeSd / Math.sqrt(slopeG.length)
      : null;

  let slopeK: number | null = null;
  let slopeR2: number | null = null;
  let gFit: number | null = null;
  let gFitU: number | null = null;
  let gFitExpanded: number | null = null;
  let gRelative: number | null = null;
  let relativeError: number | null = null;

  const fitPoints = slopeRows
    .map((row) =>
      row.n !== null && row.tanTheta !== null
        ? { x: row.n ** 2, y: row.tanTheta }
        : null,
    )
    .filter((point): point is { x: number; y: number } => point !== null);

  if (drawingPointsValid(fitPoints) && diameterM !== null) {
    const sumXX = fitPoints.reduce((sum, point) => sum + point.x ** 2, 0);
    const sumXY = fitPoints.reduce((sum, point) => sum + point.x * point.y, 0);
    slopeK = sumXY / sumXX;
    const predictions = fitPoints.map((point) => slopeK! * point.x);
    const sse = fitPoints.reduce(
      (sum, point, index) => sum + (point.y - predictions[index]) ** 2,
      0,
    );
    const meanY = mean(fitPoints.map((point) => point.y));
    const sst = fitPoints.reduce(
      (sum, point) => sum + (point.y - meanY) ** 2,
      0,
    );
    slopeR2 = sst > 0 ? 1 - sse / sst : 1;
    const residualVariance = sse / Math.max(fitPoints.length - 1, 1);
    const slopeSe = Math.sqrt(residualVariance / sumXX);
    const k = slopeK as number;
    gFit =
      (2 * Math.PI ** 2 * diameterM) /
      (3600 * Math.sqrt(2) * k);
    gFitU = gFit * (slopeSe / k);
    gFitExpanded = 2 * gFitU;
    gRelative = (gFitExpanded / gFit) * 100;
    relativeError =
      (Math.abs(gFit - ROTATING_CONSTANTS.qingdaoGravity) / gFit) * 100;
  }

  return {
    heightRows,
    slopeRows,
    complete:
      payload.heightRows.length === 6 &&
      payload.slopeRows.length === 8 &&
      heightRows.every((row) => row.complete) &&
      slopeRows.every((row) => row.complete) &&
      gFit !== null,
    diameterMm,
    screenHeightMm,
    liquidHeightMm,
    heightMean,
    heightSd,
    heightUa,
    slopeMean,
    slopeSd,
    slopeUa,
    slopeK,
    slopeR2,
    gFit,
    gFitU,
    gFitExpanded,
    gRelative,
    relativeError,
  };
}

function drawingPointsValid(points: Array<{ x: number; y: number }>) {
  return points.length >= 3;
}

export function normalizeRotatingPayload(input: unknown): RotatingPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<RotatingPayload>;
  if (
    !Array.isArray(candidate.heightRows) ||
    candidate.heightRows.length !== 6 ||
    !Array.isArray(candidate.slopeRows) ||
    candidate.slopeRows.length !== 8
  ) {
    return null;
  }
  const read = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 20) : "";
  const heightRows: RotatingHeightRow[] = [];
  for (const raw of candidate.heightRows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<RotatingHeightRow>;
    heightRows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `rh${heightRows.length + 1}`,
      n: read(row.n),
      deltaH: read(row.deltaH),
    });
  }
  const slopeRows: RotatingSlopeRow[] = [];
  for (const raw of candidate.slopeRows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<RotatingSlopeRow>;
    slopeRows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `rs${slopeRows.length + 1}`,
      n: read(row.n),
      d: read(row.d),
    });
  }
  return {
    version: 1,
    diameterMm: read(candidate.diameterMm),
    screenHeightMm: read(candidate.screenHeightMm),
    liquidHeightMm: read(candidate.liquidHeightMm),
    heightRows,
    slopeRows,
  };
}
