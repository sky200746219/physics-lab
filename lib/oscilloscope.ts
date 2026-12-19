export const OSCILLOSCOPE_CONSTANTS = {
  defaultKnownFrequencyHz: 50,
  defaultVoltageCount: 6,
  defaultTimeCount: 8,
  defaultLissajousCount: 7,
} as const;

export type OscVoltageRow = {
  id: string;
  generatorV: string;
  divisions: string;
  voltsPerDiv: string;
};

export type OscTimeRow = {
  id: string;
  setFrequencyHz: string;
  divisions: string;
  timePerDivMs: string;
};

export type OscLissajousRow = {
  id: string;
  nx: string;
  ny: string;
  actualFrequencyHz: string;
};

export type OscPayload = {
  version: 1;
  knownFrequencyHz: string;
  voltageRows: OscVoltageRow[];
  timeRows: OscTimeRow[];
  lissajousRows: OscLissajousRow[];
};

export type OscVoltageResult = {
  row: OscVoltageRow;
  upp: number | null;
  ue: number | null;
  relativeError: number | null;
  complete: boolean;
};

export type OscTimeResult = {
  row: OscTimeRow;
  periodMs: number | null;
  frequencyHz: number | null;
  relativeError: number | null;
  complete: boolean;
};

export type OscLissajousResult = {
  row: OscLissajousRow;
  frequencyHz: number | null;
  relativeError: number | null;
  complete: boolean;
};

export type OscResult = {
  voltageRows: OscVoltageResult[];
  timeRows: OscTimeResult[];
  lissajousRows: OscLissajousResult[];
  complete: boolean;
  voltageMeanError: number | null;
  voltageMaxError: number | null;
  timeMeanError: number | null;
  timeMaxError: number | null;
  lissajousMeanError: number | null;
  lissajousMaxError: number | null;
  dataPoints: number;
};

export const SAMPLE_OSC_VOLTAGE_ROWS: OscVoltageRow[] = [
  ["1", "1.02", "1"],
  ["2", "1.98", "1"],
  ["3", "3.03", "1"],
  ["4", "3.98", "1"],
  ["5", "2.52", "2"],
  ["6", "2.98", "2"],
].map(([generatorV, divisions, voltsPerDiv], index) => ({
  id: `ov${index + 1}`,
  generatorV,
  divisions,
  voltsPerDiv,
}));

export const SAMPLE_OSC_TIME_ROWS: OscTimeRow[] = [
  ["50", "4.02", "5"],
  ["100", "4.98", "2"],
  ["200", "5.03", "1"],
  ["500", "3.98", "0.5"],
  ["1000", "5.02", "0.2"],
  ["5000", "4.01", "0.05"],
  ["10000", "4.99", "0.02"],
  ["20000", "5.02", "0.01"],
].map(([setFrequencyHz, divisions, timePerDivMs], index) => ({
  id: `ot${index + 1}`,
  setFrequencyHz,
  divisions,
  timePerDivMs,
}));

export const SAMPLE_OSC_LISSAJOUS_ROWS: OscLissajousRow[] = [
  ["1", "2", "25.1"],
  ["1", "1", "49.9"],
  ["2", "1", "100.1"],
  ["3", "1", "150.2"],
  ["4", "1", "199.8"],
  ["5", "1", "250.3"],
  ["6", "1", "299.7"],
].map(([nx, ny, actualFrequencyHz], index) => ({
  id: `ol${index + 1}`,
  nx,
  ny,
  actualFrequencyHz,
}));

export const BLANK_OSC_VOLTAGE_ROWS: OscVoltageRow[] = Array.from(
  { length: 6 },
  (_, index) => ({
    id: `ov${index + 1}`,
    generatorV: String(index + 1),
    divisions: "",
    voltsPerDiv: "",
  }),
);

export const BLANK_OSC_TIME_ROWS: OscTimeRow[] = [
  "50",
  "100",
  "200",
  "500",
  "1000",
  "5000",
  "10000",
  "20000",
].map((setFrequencyHz, index) => ({
  id: `ot${index + 1}`,
  setFrequencyHz,
  divisions: "",
  timePerDivMs: "",
}));

export const BLANK_OSC_LISSAJOUS_ROWS: OscLissajousRow[] = [
  ["25.1"],
  ["49.9"],
  ["100.1"],
  ["150.2"],
  ["199.8"],
  ["250.3"],
  ["299.7"],
].map(([actualFrequencyHz], index) => ({
  id: `ol${index + 1}`,
  nx: "",
  ny: "",
  actualFrequencyHz,
}));

export function createDefaultOscPayload(): OscPayload {
  return {
    version: 1,
    knownFrequencyHz: "50",
    voltageRows: SAMPLE_OSC_VOLTAGE_ROWS.map((row) => ({ ...row })),
    timeRows: SAMPLE_OSC_TIME_ROWS.map((row) => ({ ...row })),
    lissajousRows: SAMPLE_OSC_LISSAJOUS_ROWS.map((row) => ({ ...row })),
  };
}

export function oscNumber(value: string | number): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const cleaned = value.trim().replace(",", ".");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function mean(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function max(values: number[]) {
  return Math.max(...values);
}

export function calcOscilloscope(payload: OscPayload): OscResult {
  const knownFrequency = oscNumber(payload.knownFrequencyHz);

  const voltageRows: OscVoltageResult[] = payload.voltageRows.map((row) => {
    const generatorV = oscNumber(row.generatorV);
    const divisions = oscNumber(row.divisions);
    const voltsPerDiv = oscNumber(row.voltsPerDiv);
    const upp =
      divisions !== null && voltsPerDiv !== null && divisions >= 0 && voltsPerDiv > 0
        ? divisions * voltsPerDiv
        : null;
    const ue = upp === null ? null : upp / (2 * Math.sqrt(2));
    const complete =
      upp !== null && generatorV !== null && generatorV > 0;
    return {
      row,
      upp,
      ue,
      relativeError:
        complete && upp !== null && generatorV !== null
          ? (Math.abs(upp - generatorV) / generatorV) * 100
          : null,
      complete,
    };
  });

  const timeRows: OscTimeResult[] = payload.timeRows.map((row) => {
    const setFrequencyHz = oscNumber(row.setFrequencyHz);
    const divisions = oscNumber(row.divisions);
    const timePerDivMs = oscNumber(row.timePerDivMs);
    const periodMs =
      divisions !== null && timePerDivMs !== null && divisions > 0 && timePerDivMs > 0
        ? divisions * timePerDivMs
        : null;
    const frequencyHz = periodMs !== null && periodMs > 0 ? 1000 / periodMs : null;
    const complete =
      frequencyHz !== null &&
      setFrequencyHz !== null &&
      setFrequencyHz > 0;
    return {
      row,
      periodMs,
      frequencyHz,
      relativeError:
        complete && frequencyHz !== null && setFrequencyHz !== null
          ? (Math.abs(frequencyHz - setFrequencyHz) / setFrequencyHz) * 100
          : null,
      complete,
    };
  });

  const lissajousRows: OscLissajousResult[] = payload.lissajousRows.map((row) => {
    const nx = oscNumber(row.nx);
    const ny = oscNumber(row.ny);
    const actualFrequencyHz = oscNumber(row.actualFrequencyHz);
    const frequencyHz =
      knownFrequency !== null && nx !== null && ny !== null && nx > 0 && ny > 0
        ? (knownFrequency * nx) / ny
        : null;
    const complete =
      frequencyHz !== null &&
      actualFrequencyHz !== null &&
      actualFrequencyHz > 0;
    return {
      row,
      frequencyHz,
      relativeError:
        complete && frequencyHz !== null && actualFrequencyHz !== null
          ? (Math.abs(frequencyHz - actualFrequencyHz) / actualFrequencyHz) * 100
          : null,
      complete,
    };
  });

  const voltageErrors = voltageRows
    .map((row) => row.relativeError)
    .filter((value): value is number => value !== null);
  const timeErrors = timeRows
    .map((row) => row.relativeError)
    .filter((value): value is number => value !== null);
  const lissajousErrors = lissajousRows
    .map((row) => row.relativeError)
    .filter((value): value is number => value !== null);

  return {
    voltageRows,
    timeRows,
    lissajousRows,
    complete:
      voltageRows.every((row) => row.complete) &&
      timeRows.every((row) => row.complete) &&
      lissajousRows.every((row) => row.complete),
    voltageMeanError: voltageErrors.length > 0 ? mean(voltageErrors) : null,
    voltageMaxError: voltageErrors.length > 0 ? max(voltageErrors) : null,
    timeMeanError: timeErrors.length > 0 ? mean(timeErrors) : null,
    timeMaxError: timeErrors.length > 0 ? max(timeErrors) : null,
    lissajousMeanError:
      lissajousErrors.length > 0 ? mean(lissajousErrors) : null,
    lissajousMaxError:
      lissajousErrors.length > 0 ? max(lissajousErrors) : null,
    dataPoints: voltageRows.length + timeRows.length + lissajousRows.length,
  };
}

export function normalizeOscPayload(input: unknown): OscPayload | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Partial<OscPayload>;
  if (
    !Array.isArray(candidate.voltageRows) ||
    candidate.voltageRows.length !== 6 ||
    !Array.isArray(candidate.timeRows) ||
    candidate.timeRows.length !== 8 ||
    !Array.isArray(candidate.lissajousRows) ||
    candidate.lissajousRows.length !== 7
  ) {
    return null;
  }
  const read = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 20) : "";
  const voltageRows: OscVoltageRow[] = [];
  for (const raw of candidate.voltageRows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<OscVoltageRow>;
    voltageRows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `ov${voltageRows.length + 1}`,
      generatorV: read(row.generatorV),
      divisions: read(row.divisions),
      voltsPerDiv: read(row.voltsPerDiv),
    });
  }
  const timeRows: OscTimeRow[] = [];
  for (const raw of candidate.timeRows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<OscTimeRow>;
    timeRows.push({
      id: typeof row.id === "string" ? row.id.slice(0, 40) : `ot${timeRows.length + 1}`,
      setFrequencyHz: read(row.setFrequencyHz),
      divisions: read(row.divisions),
      timePerDivMs: read(row.timePerDivMs),
    });
  }
  const lissajousRows: OscLissajousRow[] = [];
  for (const raw of candidate.lissajousRows) {
    if (!raw || typeof raw !== "object") return null;
    const row = raw as Partial<OscLissajousRow>;
    lissajousRows.push({
      id:
        typeof row.id === "string"
          ? row.id.slice(0, 40)
          : `ol${lissajousRows.length + 1}`,
      nx: read(row.nx),
      ny: read(row.ny),
      actualFrequencyHz: read(row.actualFrequencyHz),
    });
  }
  return {
    version: 1,
    knownFrequencyHz: read(candidate.knownFrequencyHz),
    voltageRows,
    timeRows,
    lissajousRows,
  };
}
