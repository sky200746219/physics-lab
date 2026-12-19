import { angularDifference, parseAngle } from "@/lib/spectrometer";

export const GRATING_CONSTANTS = {
  defaultWavelengthNm: 589.3,
  defaultZeroAlpha: 120,
  defaultZeroBeta: 300,
} as const;

export type GratingSideRow = {
  id: string;
  alpha: string;
  beta: string;
};

export type GratingPayload = {
  version: 1;
  wavelengthNm: string;
  zeroAlpha: string;
  zeroBeta: string;
  leftRows: GratingSideRow[];
  rightRows: GratingSideRow[];
};

export type GratingSideResult = {
  row: GratingSideRow;
  alpha: number | null;
  beta: number | null;
  phi: number | null;
  complete: boolean;
};

export type GratingResult = {
  left: GratingSideResult[];
  right: GratingSideResult[];
  complete: boolean;
  wavelengthNm: number | null;
  zeroAlpha: number | null;
  zeroBeta: number | null;
  phiRows: Array<{ left: number | null; right: number | null; phi: number | null }>;
  phiMean: number | null;
  dValuesNm: number[];
  dMeanNm: number | null;
  dSdNm: number | null;
  dUaNm: number | null;
  dExpandedNm: number | null;
  relativeU: number | null;
  linesPerMm: number | null;
};

export const SAMPLE_GRATING_LEFT: GratingSideRow[] = [
  ["109.82", "289.82"],
  ["109.83", "289.83"],
  ["109.81", "289.81"],
  ["109.84", "289.84"],
  ["109.82", "289.82"],
].map(([alpha, beta], index) => ({
  id: `gl${index + 1}`,
  alpha,
  beta,
}));

export const SAMPLE_GRATING_RIGHT: GratingSideRow[] = [
  ["130.19", "310.19"],
  ["130.18", "310.18"],
  ["130.18", "310.18"],
  ["130.17", "310.17"],
  ["130.19", "310.19"],
].map(([alpha, beta], index) => ({
  id: `gr${index + 1}`,
  alpha,
  beta,
}));

export const BLANK_GRATING_LEFT: GratingSideRow[] = Array.from(
  { length: 5 },
  (_, index) => ({ id: `gl${index + 1}`, alpha: "", beta: "" }),
);

export const BLANK_GRATING_RIGHT: GratingSideRow[] = Array.from(
  { length: 5 },
  (_, index) => ({ id: `gr${index + 1}`, alpha: "", beta: "" }),
);

export function createDefaultGratingPayload(): GratingPayload {
  return {
    version: 1,
    wavelengthNm: "589.3",
    zeroAlpha: "120.00",
    zeroBeta: "300.00",
    leftRows: SAMPLE_GRATING_LEFT.map((row) => ({ ...row })),
    rightRows: SAMPLE_GRATING_RIGHT.map((row) => ({ ...row })),
  };
}

function number(value: string | number) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const parsed = parseAngle(value);
  return parsed !== null && Number.isFinite(parsed) ? parsed : null;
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

function calcSide(
  rows: GratingSideRow[],
  zeroAlpha: number | null,
  zeroBeta: number | null,
): GratingSideResult[] {
  return rows.map((row) => {
    const alpha = number(row.alpha);
    const beta = number(row.beta);
    const complete =
      alpha !== null &&
      beta !== null &&
      zeroAlpha !== null &&
      zeroBeta !== null;
    return {
      row,
      alpha,
      beta,
      phi: complete
        ? (angularDifference(alpha as number, zeroAlpha as number) +
            angularDifference(beta as number, zeroBeta as number)) /
          2
        : null,
      complete,
    };
  });
}

export function calcGrating(payload: GratingPayload): GratingResult {
  const wavelengthNm = number(payload.wavelengthNm);
  const zeroAlpha = number(payload.zeroAlpha);
  const zeroBeta = number(payload.zeroBeta);
  const left = calcSide(payload.leftRows, zeroAlpha, zeroBeta);
  const right = calcSide(payload.rightRows, zeroAlpha, zeroBeta);
  const phiRows = left.map((row, index) => {
    const rightRow = right[index];
    const phi =
      row.phi !== null && rightRow?.phi !== null && rightRow !== undefined
        ? (row.phi + rightRow.phi) / 2
        : null;
    return { left: row.phi, right: rightRow?.phi ?? null, phi };
  });

  const dValuesNm = phiRows
    .map((row) =>
      row.phi !== null &&
      wavelengthNm !== null &&
      wavelengthNm > 0 &&
      row.phi > 0
        ? wavelengthNm / Math.sin((row.phi * Math.PI) / 180)
        : null,
    )
    .filter((value): value is number => value !== null);
  const complete =
    payload.leftRows.length === 5 &&
    payload.rightRows.length === 5 &&
    left.every((row) => row.complete) &&
    right.every((row) => row.complete) &&
    dValuesNm.length === 5;

  const dMeanNm = dValuesNm.length > 0 ? mean(dValuesNm) : null;
  const dSdNm = dValuesNm.length > 1 ? sampleSd(dValuesNm) : null;
  const dUaNm =
    dSdNm !== null && dValuesNm.length > 0
      ? dSdNm / Math.sqrt(dValuesNm.length)
      : null;
  const dExpandedNm = dUaNm === null ? null : 2 * dUaNm;

  return {
    left,
    right,
    complete,
    wavelengthNm,
    zeroAlpha,
    zeroBeta,
    phiRows,
    phiMean:
      phiRows.filter((row) => row.phi !== null).length > 0
        ? mean(
            phiRows
              .map((row) => row.phi)
              .filter((value): value is number => value !== null),
          )
        : null,
    dValuesNm,
    dMeanNm,
    dSdNm,
    dUaNm,
    dExpandedNm,
    relativeU:
      dMeanNm && dExpandedNm !== null
        ? (dExpandedNm / dMeanNm) * 100
        : null,
    linesPerMm:
      dMeanNm !== null && dMeanNm > 0 ? 1e6 / dMeanNm : null,
  };
}

export function normalizeGratingPayload(input: unknown): GratingPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<GratingPayload>;
  if (
    !Array.isArray(candidate.leftRows) ||
    candidate.leftRows.length !== 5 ||
    !Array.isArray(candidate.rightRows) ||
    candidate.rightRows.length !== 5
  ) {
    return null;
  }
  const read = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 20) : "";
  const normalizeSide = (
    rows: unknown[],
    prefix: string,
  ): GratingSideRow[] | null => {
    const normalized: GratingSideRow[] = [];
    for (const raw of rows) {
      if (!raw || typeof raw !== "object") return null;
      const row = raw as Partial<GratingSideRow>;
      normalized.push({
        id:
          typeof row.id === "string"
            ? row.id.slice(0, 40)
            : `${prefix}${normalized.length + 1}`,
        alpha: read(row.alpha),
        beta: read(row.beta),
      });
    }
    return normalized;
  };
  const leftRows = normalizeSide(candidate.leftRows, "gl");
  const rightRows = normalizeSide(candidate.rightRows, "gr");
  if (!leftRows || !rightRows) return null;
  return {
    version: 1,
    wavelengthNm: read(candidate.wavelengthNm),
    zeroAlpha: read(candidate.zeroAlpha),
    zeroBeta: read(candidate.zeroBeta),
    leftRows,
    rightRows,
  };
}
