export const NEWTON_CONSTANTS = {
  sodiumWavelengthNm: 589.3,
  microscopeResolutionMm: 0.001,
  defaultOrderDifference: 10,
} as const;

export type NewtonRow = {
  id: string;
  m: string;
  n: string;
  xmLeft: string;
  xmRight: string;
  xnLeft: string;
  xnRight: string;
};

export type NewtonPayload = {
  version: 1;
  wavelengthNm: string;
  rows: NewtonRow[];
};

export type NewtonRowResult = {
  row: NewtonRow;
  m: number | null;
  n: number | null;
  dm: number | null;
  dn: number | null;
  dmSquared: number | null;
  dnSquared: number | null;
  difference: number | null;
  radiusMm: number | null;
  complete: boolean;
};

export type NewtonResult = {
  rows: NewtonRowResult[];
  complete: boolean;
  wavelengthMm: number | null;
  meanRadiusMm: number | null;
  radiusSdMm: number | null;
  radiusUaMm: number | null;
  expandedUMm: number | null;
  relativeU: number | null;
  meanDifference: number | null;
  orderDifference: number | null;
};

export const SAMPLE_NEWTON_ROWS: NewtonRow[] = [
  {
    id: "n1",
    m: "30",
    n: "20",
    xmLeft: "5.786",
    xmRight: "14.210",
    xnLeft: "6.571",
    xnRight: "13.425",
  },
  {
    id: "n2",
    m: "29",
    n: "19",
    xmLeft: "5.865",
    xmRight: "14.132",
    xnLeft: "6.651",
    xnRight: "13.346",
  },
  {
    id: "n3",
    m: "28",
    n: "18",
    xmLeft: "5.935",
    xmRight: "14.063",
    xnLeft: "6.743",
    xnRight: "13.255",
  },
  {
    id: "n4",
    m: "27",
    n: "17",
    xmLeft: "6.018",
    xmRight: "13.981",
    xnLeft: "6.828",
    xnRight: "13.171",
  },
  {
    id: "n5",
    m: "26",
    n: "16",
    xmLeft: "6.090",
    xmRight: "13.910",
    xnLeft: "6.926",
    xnRight: "13.074",
  },
];

export const BLANK_NEWTON_ROWS: NewtonRow[] = [
  ["30", "20"],
  ["29", "19"],
  ["28", "18"],
  ["27", "17"],
  ["26", "16"],
].map(([m, n], index) => ({
  id: `n${index + 1}`,
  m,
  n,
  xmLeft: "",
  xmRight: "",
  xnLeft: "",
  xnRight: "",
}));

export function createDefaultNewtonPayload(): NewtonPayload {
  return {
    version: 1,
    wavelengthNm: "589.3",
    rows: SAMPLE_NEWTON_ROWS.map((row) => ({ ...row })),
  };
}

export function newtonNumber(value: string | number): number | null {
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

export function calcNewtonRows(rows: NewtonRow[]): NewtonRowResult[] {
  return rows.map((row) => {
    const m = newtonNumber(row.m);
    const n = newtonNumber(row.n);
    const xmLeft = newtonNumber(row.xmLeft);
    const xmRight = newtonNumber(row.xmRight);
    const xnLeft = newtonNumber(row.xnLeft);
    const xnRight = newtonNumber(row.xnRight);
    const dm =
      xmLeft !== null && xmRight !== null ? Math.abs(xmRight - xmLeft) : null;
    const dn =
      xnLeft !== null && xnRight !== null ? Math.abs(xnRight - xnLeft) : null;
    const dmSquared = dm === null ? null : dm ** 2;
    const dnSquared = dn === null ? null : dn ** 2;
    const difference =
      dmSquared !== null && dnSquared !== null
        ? dmSquared - dnSquared
        : null;
    return {
      row,
      m,
      n,
      dm,
      dn,
      dmSquared,
      dnSquared,
      difference,
      radiusMm: null,
      complete: false,
    };
  });
}

export function calcNewton(payload: NewtonPayload): NewtonResult {
  const wavelengthNm = newtonNumber(payload.wavelengthNm);
  const wavelengthMm =
    wavelengthNm !== null && wavelengthNm > 0 ? wavelengthNm * 1e-6 : null;
  const rows = calcNewtonRows(payload.rows).map((result) => {
    if (
      wavelengthMm === null ||
      result.m === null ||
      result.n === null ||
      result.difference === null ||
      result.m <= result.n
    ) {
      return result;
    }
    const radiusMm =
      result.difference / (4 * (result.m - result.n) * wavelengthMm);
    return {
      ...result,
      radiusMm,
      complete: true,
    };
  });

  const radii = rows
    .map((row) => row.radiusMm)
    .filter((value): value is number => value !== null);
  const complete = rows.length === 5 && radii.length === 5;
  const meanRadiusMm = radii.length > 0 ? mean(radii) : null;
  const radiusSdMm = radii.length > 1 ? sampleSd(radii) : null;
  const radiusUaMm =
    radiusSdMm !== null && radii.length > 0
      ? radiusSdMm / Math.sqrt(radii.length)
      : null;
  const expandedUMm = radiusUaMm === null ? null : radiusUaMm * 2;
  const relativeU =
    expandedUMm !== null && meanRadiusMm
      ? (expandedUMm / meanRadiusMm) * 100
      : null;
  const differences = rows
    .map((row) => row.difference)
    .filter((value): value is number => value !== null);
  const orderDifferences = rows
    .map((row) =>
      row.m !== null && row.n !== null ? row.m - row.n : null,
    )
    .filter((value): value is number => value !== null);

  return {
    rows,
    complete,
    wavelengthMm,
    meanRadiusMm,
    radiusSdMm,
    radiusUaMm,
    expandedUMm,
    relativeU,
    meanDifference: differences.length > 0 ? mean(differences) : null,
    orderDifference:
      orderDifferences.length > 0 ? mean(orderDifferences) : null,
  };
}

export function normalizeNewtonPayload(input: unknown): NewtonPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<NewtonPayload>;
  if (!Array.isArray(candidate.rows) || candidate.rows.length !== 5) {
    return null;
  }
  const read = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 20) : "";
  const rows: NewtonRow[] = [];
  for (const raw of candidate.rows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<NewtonRow>;
    rows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `n${rows.length + 1}`,
      m: read(row.m),
      n: read(row.n),
      xmLeft: read(row.xmLeft),
      xmRight: read(row.xmRight),
      xnLeft: read(row.xnLeft),
      xnRight: read(row.xnRight),
    });
  }
  return {
    version: 1,
    wavelengthNm: read(candidate.wavelengthNm),
    rows,
  };
}
