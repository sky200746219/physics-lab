export const HALL_CONSTANTS = {
  mu0: 4 * Math.PI * 1e-7,
  turns: 1500,
  radiusM: 0.038,
  electronCharge: 1.602176634e-19,
  thicknessM: 0.5e-3,
} as const;

/** Helmholtz coil field per unit excitation current, T/A. */
export const COIL_FACTOR =
  (8 / (5 * Math.sqrt(5))) *
  (HALL_CONSTANTS.mu0 * HALL_CONSTANTS.turns) / HALL_CONSTANTS.radiusM;

export type HallRow = {
  id: string;
  im: string;
  vh1: string;
  vh2: string;
  vh3: string;
  vh4: string;
};

export type HallPayload = {
  version: 1;
  isMa: string;
  rows: HallRow[];
};

export type RowResult = {
  row: HallRow;
  complete: boolean;
  imA: number | null;
  fieldT: number | null;
  fieldMt: number | null;
  averageMv: number | null;
  averageV: number | null;
  kh: number | null;
  carrierDensity: number | null;
};

export type FitPoint = {
  id: string;
  fieldT: number;
  fieldMt: number;
  voltageV: number;
  voltageMv: number;
  predictedV: number;
  residualV: number;
};

export type FitResult = {
  points: FitPoint[];
  slope: number;
  intercept: number;
  r2: number;
  slopeSe: number;
  interceptSe: number;
  kh: number;
  khSe: number;
  carrierDensity: number;
  carrierDensitySe: number;
  khExpanded: number;
  carrierExpanded: number;
  khRelative: number;
  carrierRelative: number;
  isA: number;
};

const SAMPLE_VOLTAGES: Array<[string, string, string, string]> = [
  ["1.04", "-1.00", "-1.05", "1.01"],
  ["1.98", "-1.94", "-1.99", "1.95"],
  ["3.04", "-2.98", "-3.06", "3.02"],
  ["3.95", "-3.89", "-3.97", "3.93"],
  ["5.02", "-4.94", "-5.05", "4.98"],
  ["5.91", "-5.85", "-5.95", "5.89"],
  ["7.04", "-6.98", "-7.06", "7.02"],
  ["7.87", "-7.81", "-7.90", "7.85"],
  ["8.95", "-8.89", "-8.98", "8.92"],
];

export const SAMPLE_ROWS: HallRow[] = SAMPLE_VOLTAGES.map((values, index) => ({
  id: `r${index + 1}`,
  im: (0.1 * (index + 1)).toFixed(1),
  vh1: values[0],
  vh2: values[1],
  vh3: values[2],
  vh4: values[3],
}));

export const BLANK_ROWS: HallRow[] = Array.from({ length: 9 }, (_, index) => ({
  id: `r${index + 1}`,
  im: (0.1 * (index + 1)).toFixed(1),
  vh1: "",
  vh2: "",
  vh3: "",
  vh4: "",
}));

export function createDefaultPayload(): HallPayload {
  return { version: 1, isMa: "3.00", rows: SAMPLE_ROWS };
}

export function toNumber(value: string | number): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const cleaned = value.trim().replace(",", ".");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function calcRows(rows: HallRow[], isMa: string): RowResult[] {
  const isA = (toNumber(isMa) ?? 0) / 1000;
  return rows.map((row) => {
    const imA = toNumber(row.im);
    const voltages = [row.vh1, row.vh2, row.vh3, row.vh4].map(toNumber);
    const complete = Boolean(
      imA !== null &&
        imA > 0 &&
        isA > 0 &&
        voltages.every((value) => value !== null),
    );
    const fieldT = imA !== null && imA > 0 ? COIL_FACTOR * imA : null;
    if (!complete || fieldT === null) {
      return {
        row,
        complete: false,
        imA,
        fieldT,
        fieldMt: fieldT === null ? null : fieldT * 1000,
        averageMv: null,
        averageV: null,
        kh: null,
        carrierDensity: null,
      };
    }
    const averageMv =
      voltages.reduce<number>((sum, value) => sum + Math.abs(value as number), 0) / 4;
    const averageV = averageMv / 1000;
    const kh = averageV / (isA * fieldT);
    const carrierDensity =
      1 / (kh * HALL_CONSTANTS.electronCharge * HALL_CONSTANTS.thicknessM);
    return {
      row,
      complete: true,
      imA,
      fieldT,
      fieldMt: fieldT * 1000,
      averageMv,
      averageV,
      kh,
      carrierDensity,
    };
  });
}

/**
 * Least-squares fit of V_H (y, volts) against B (x, tesla).
 * The slope is K_H * I_S, so K_H = slope / I_S.
 */
export function fitHallData(results: RowResult[], isMa: string): FitResult | null {
  const isA = (toNumber(isMa) ?? 0) / 1000;
  if (isA <= 0) return null;
  const valid = results.filter(
    (item): item is RowResult & {
      fieldT: number;
      averageV: number;
      imA: number;
    } =>
      item.complete &&
      item.fieldT !== null &&
      item.averageV !== null &&
      item.imA !== null,
  );
  if (valid.length < 3) return null;

  const count = valid.length;
  const meanX = valid.reduce((sum, item) => sum + item.fieldT, 0) / count;
  const meanY = valid.reduce((sum, item) => sum + item.averageV, 0) / count;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const item of valid) {
    const dx = item.fieldT - meanX;
    const dy = item.averageV - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  if (sxx <= 0) return null;
  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const sse = valid.reduce((sum, item) => {
    const predicted = slope * item.fieldT + intercept;
    return sum + (item.averageV - predicted) ** 2;
  }, 0);
  const r2 = syy > 0 ? 1 - sse / syy : 1;
  const residualVariance = sse / Math.max(count - 2, 1);
  const slopeSe = Math.sqrt(residualVariance / sxx);
  const interceptSe = Math.sqrt(
    residualVariance * (1 / count + (meanX * meanX) / sxx),
  );
  const points: FitPoint[] = valid.map((item) => {
    const predictedV = slope * item.fieldT + intercept;
    return {
      id: item.row.id,
      fieldT: item.fieldT,
      fieldMt: item.fieldT * 1000,
      voltageV: item.averageV,
      voltageMv: item.averageV * 1000,
      predictedV,
      residualV: item.averageV - predictedV,
    };
  });
  const kh = slope / isA;
  const khSe = slopeSe / isA;
  const carrierDensity =
    1 / (kh * HALL_CONSTANTS.electronCharge * HALL_CONSTANTS.thicknessM);
  const carrierDensitySe =
    carrierDensity * (khSe / Math.abs(kh));
  return {
    points,
    slope,
    intercept,
    r2,
    slopeSe,
    interceptSe,
    kh,
    khSe,
    carrierDensity,
    carrierDensitySe,
    khExpanded: khSe * 2,
    carrierExpanded: carrierDensitySe * 2,
    khRelative: Math.abs(kh) > 0 ? (khSe / Math.abs(kh)) * 100 : 0,
    carrierRelative: Math.abs(kh) > 0 ? (khSe / Math.abs(kh)) * 100 : 0,
    isA,
  };
}

export function formatNumber(value: number | null, digits = 3): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatScientific(value: number | null, digits = 2): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toExponential(digits).replace("e+", " × 10^").replace("e-", " × 10^−");
}

export function formatScientificLatex(value: number | null, digits = 2): string {
  if (value === null || !Number.isFinite(value)) return "—";
  const [mantissa, exponent] = value.toExponential(digits).split("e");
  return `${mantissa} \\times 10^{${Number(exponent)}}`;
}

export function normalizePayload(input: unknown): HallPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<HallPayload>;
  if (!Array.isArray(candidate.rows) || candidate.rows.length === 0) return null;
  if (candidate.rows.length > 30) return null;
  const isMa =
    typeof candidate.isMa === "string" && candidate.isMa.trim()
      ? candidate.isMa.slice(0, 12)
      : "3.00";
  const rows: HallRow[] = [];
  for (const raw of candidate.rows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<HallRow>;
    const read = (value: unknown) =>
      typeof value === "string" ? value.slice(0, 20) : "";
    rows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `r${rows.length + 1}`,
      im: read(row.im),
      vh1: read(row.vh1),
      vh2: read(row.vh2),
      vh3: read(row.vh3),
      vh4: read(row.vh4),
    });
  }
  return { version: 1, isMa, rows };
}
