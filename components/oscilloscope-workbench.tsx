"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Formula } from "@/components/formula";
import {
  BLANK_OSC_LISSAJOUS_ROWS,
  BLANK_OSC_TIME_ROWS,
  BLANK_OSC_VOLTAGE_ROWS,
  calcOscilloscope,
  createDefaultOscPayload,
  normalizeOscPayload,
  type OscLissajousRow,
  type OscPayload,
  type OscResult,
  type OscTimeRow,
  type OscVoltageRow,
} from "@/lib/oscilloscope";
import { formatNumber } from "@/lib/hall";

type Props = {
  initialPayload: OscPayload;
};

const DRAFT_KEY_PREFIX = "gewu:oscilloscope:draft:v1";

function draftKey(userId: number | null) {
  return `${DRAFT_KEY_PREFIX}:${userId ?? "guest"}`;
}

function formatSavedTime(value: string | null) {
  if (!value) return "尚未保存";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "尚未保存";
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function OscVoltageChart({ calc }: { calc: OscResult }) {
  const points = calc.voltageRows
    .filter(
      (row) =>
        row.upp !== null &&
        row.row.generatorV.trim() !== "" &&
        Number(row.row.generatorV) > 0,
    )
    .map((row) => ({
      id: row.row.id,
      x: Number(row.row.generatorV),
      y: row.upp as number,
    }));
  if (points.length === 0) return null;

  const width = 660;
  const height = 292;
  const pad = { left: 58, right: 25, top: 26, bottom: 45 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxValue = Math.max(7, Math.max(...points.map((point) => point.x)) * 1.1);
  const x = (value: number) => pad.left + (value / maxValue) * innerW;
  const y = (value: number) => pad.top + innerH - (value / maxValue) * innerH;
  const ticks = Array.from({ length: 5 }, (_, index) => (maxValue / 4) * index);

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>U<sub>pp</sub> 测量对比</h3>
          <span>OSCILLOSCOPE · 6 VOLTAGE POINTS</span>
        </div>
        <span>平均误差 {formatNumber(calc.voltageMeanError, 2)}%</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`示波器测量的电压峰峰值与信号源设定电压的对比图，平均相对误差 ${formatNumber(calc.voltageMeanError, 2)}%`}
        style={{ display: "block", width: "100%", height: "auto", marginTop: 8 }}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={x(tick)}
              y1={pad.top}
              x2={x(tick)}
              y2={pad.top + innerH}
              stroke="rgba(20,44,43,.075)"
              strokeWidth="1"
            />
            <line
              x1={pad.left}
              y1={y(tick)}
              x2={pad.left + innerW}
              y2={y(tick)}
              stroke="rgba(20,44,43,.075)"
              strokeWidth="1"
            />
            <text
              x={x(tick)}
              y={height - 22}
              textAnchor="middle"
              fill="#7d8983"
              fontSize="10"
              fontFamily="Cascadia Code, Consolas, monospace"
            >
              {tick.toFixed(1)}
            </text>
            <text
              x={pad.left - 10}
              y={y(tick) + 3}
              textAnchor="end"
              fill="#7d8983"
              fontSize="10"
              fontFamily="Cascadia Code, Consolas, monospace"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        ))}

        <line
          x1={pad.left}
          y1={pad.top}
          x2={pad.left}
          y2={pad.top + innerH}
          stroke="#b9b2a3"
          strokeWidth="1"
        />
        <line
          x1={pad.left}
          y1={pad.top + innerH}
          x2={pad.left + innerW}
          y2={pad.top + innerH}
          stroke="#b9b2a3"
          strokeWidth="1"
        />
        <line
          x1={x(0)}
          y1={y(0)}
          x2={x(maxValue)}
          y2={y(maxValue)}
          stroke="rgba(206,132,36,.7)"
          strokeWidth="1.4"
          strokeDasharray="6 5"
        />
        <text
          x={x(maxValue) - 4}
          y={y(maxValue) + 14}
          textAnchor="end"
          fill="#a76a16"
          fontSize="10"
        >
          U<tspan fontSize="8" dy="2">pp</tspan>
          <tspan dy="-2"> = U</tspan>
          <tspan fontSize="8" dy="2">set</tspan>
        </text>

        {points.map((point) => (
          <g key={point.id}>
            <circle
              cx={x(point.x)}
              cy={y(point.y)}
              r="4.4"
              fill="#ce8424"
              stroke="#fffdf8"
              strokeWidth="1.5"
            />
            <circle cx={x(point.x)} cy={y(point.y)} r="8" fill="#ce8424" opacity="0.1" />
          </g>
        ))}

        <text
          x={pad.left + innerW / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
        >
          信号源设定 U<tspan fontSize="8" dy="2">set</tspan>
          <tspan dy="-2"> / V</tspan>
        </text>
        <text
          x="15"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 15 ${pad.top + innerH / 2})`}
        >
          示波器测量 U<tspan fontSize="8" dy="2">pp</tspan>
          <tspan dy="-2"> / V</tspan>
        </text>
      </svg>
      <p className="chart-caption">
        点越靠近虚线，说明示波器测得的峰峰值与信号源设定值越一致。
      </p>
    </div>
  );
}

export function OscilloscopeWorkbench({ initialPayload }: Props) {
  const [knownFrequencyHz, setKnownFrequencyHz] = useState(
    initialPayload.knownFrequencyHz,
  );
  const [voltageRows, setVoltageRows] = useState<OscVoltageRow[]>(
    initialPayload.voltageRows,
  );
  const [timeRows, setTimeRows] = useState<OscTimeRow[]>(initialPayload.timeRows);
  const [lissajousRows, setLissajousRows] = useState<OscLissajousRow[]>(
    initialPayload.lissajousRows,
  );
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const ownDraftKey = draftKey(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ownDraftKey);
      if (raw) {
        const draft = JSON.parse(raw) as {
          savedAt?: number;
          payload?: unknown;
        };
        const draftPayload = normalizeOscPayload(draft.payload);
        if (draftPayload) {
          setKnownFrequencyHz(draftPayload.knownFrequencyHz);
          setVoltageRows(draftPayload.voltageRows);
          setTimeRows(draftPayload.timeRows);
          setLissajousRows(draftPayload.lissajousRows);
          setDirty(true);
          setFeedback({
            type: "ok",
            text: "已恢复你上次保存的本地草稿。",
          });
        }
      }
    } catch {
      // Ignore malformed or unavailable local storage.
    }
    setHydrated(true);
  }, [ownDraftKey]);

  useEffect(() => {
    if (!hydrated || !dirty) return;
    try {
      window.localStorage.setItem(
        ownDraftKey,
        JSON.stringify({
          savedAt: Date.now(),
          payload: {
            version: 1,
            knownFrequencyHz,
            voltageRows,
            timeRows,
            lissajousRows,
          },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [
    dirty,
    hydrated,
    knownFrequencyHz,
    lissajousRows,
    ownDraftKey,
    timeRows,
    voltageRows,
  ]);

  const calc = useMemo(
    () =>
      calcOscilloscope({
        version: 1,
        knownFrequencyHz,
        voltageRows,
        timeRows,
        lissajousRows,
      }),
    [knownFrequencyHz, lissajousRows, timeRows, voltageRows],
  );

  function markDirty() {
    setDirty(true);
    setFeedback(null);
  }

  function updateVoltageRow(
    id: string,
    field: keyof OscVoltageRow,
    value: string,
  ) {
    setVoltageRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function updateTimeRow(id: string, field: keyof OscTimeRow, value: string) {
    setTimeRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function updateLissajousRow(
    id: string,
    field: keyof OscLissajousRow,
    value: string,
  ) {
    setLissajousRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function loadSample() {
    const sample = createDefaultOscPayload();
    setKnownFrequencyHz(sample.knownFrequencyHz);
    setVoltageRows(sample.voltageRows);
    setTimeRows(sample.timeRows);
    setLissajousRows(sample.lissajousRows);
    markDirty();
  }

  function clearData() {
    setVoltageRows(BLANK_OSC_VOLTAGE_ROWS.map((row) => ({ ...row })));
    setTimeRows(BLANK_OSC_TIME_ROWS.map((row) => ({ ...row })));
    setLissajousRows(BLANK_OSC_LISSAJOUS_ROWS.map((row) => ({ ...row })));
    markDirty();
  }

  return (
    <>
      <section className="content-card" id="calculation">
        <div className="section-head">
          <div>
            <div className="section-kicker">
              <b>03</b> Calculation
            </div>
            <h2>公式与数据计算</h2>
          </div>
          <p className="section-note">
            由屏幕格数和档位读数计算电压与时间；李萨如图形用切点数求频率。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>实验编号</span>
            <strong>2-20</strong>
          </div>
          <div className="constant-item">
            <span>测量项目</span>
            <strong>电压 / 时间 / 李萨如</strong>
          </div>
          <div className="constant-item">
            <span>数据组数</span>
            <strong>6 + 8 + 7</strong>
          </div>
          <div className="constant-item">
            <span>垂直方式</span>
            <strong>CH1</strong>
          </div>
          <div className="constant-item">
            <span>校准</span>
            <strong>VARIABLE → CAL</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">电压峰峰值与有效值</div>
            <Formula tex={"U_{pp} = \\text{DIV}\\times\\dfrac{\\text{V}}{\\text{DIV}},\\quad U_e = \\dfrac{U_{pp}}{2\\sqrt2}"} />
            <p>格数乘 Y 轴灵敏度；正弦波有效值为峰峰值除以 2√2。</p>
          </div>
          <div className="formula-ref">
            <div className="label">时间与频率</div>
            <Formula tex={"T = \\text{DIV}\\times\\dfrac{\\text{s}}{\\text{DIV}},\\quad f = \\dfrac{1}{T}"} />
            <p>时基微调旋钮应旋到 CAL 位置。</p>
          </div>
          <div className="formula-ref">
            <div className="label">李萨如图测频率</div>
            <Formula tex={"\\dfrac{f_y}{f_x} = \\dfrac{n_x}{n_y},\\quad f_y = f_x\\dfrac{n_x}{n_y}"} />
            <p>n<sub>x</sub>、n<sub>y</sub> 分别为图形在 X、Y 方向的切点数。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            电压峰峰值 U<sub>pp</sub>
            <span>f = 1 kHz · 6 组设定电压</span>
          </div>
          <div className="toolbar-actions">
            <button className="small-button" type="button" onClick={loadSample}>
              <Sparkles size={12} /> 填入示例
            </button>
            <button className="small-button danger" type="button" onClick={clearData}>
              <RotateCcw size={12} /> 清空读数
            </button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact osc-table">
            <thead>
              <tr>
                <th>#</th>
                <th>信号源设定 / V</th>
                <th>屏幕格数 / DIV</th>
                <th>Y 灵敏度 / (V·DIV⁻¹)</th>
                <th>U<sub>pp</sub> / V</th>
                <th>U<sub>e</sub> / V</th>
              </tr>
            </thead>
            <tbody>
              {calc.voltageRows.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`电压第 ${index + 1} 行信号源设定`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      value={row.row.generatorV}
                      onChange={(event) =>
                        updateVoltageRow(row.row.id, "generatorV", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`电压第 ${index + 1} 行屏幕格数`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="DIV"
                      value={row.row.divisions}
                      onChange={(event) =>
                        updateVoltageRow(row.row.id, "divisions", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`电压第 ${index + 1} 行 Y 灵敏度`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="V/DIV"
                      value={row.row.voltsPerDiv}
                      onChange={(event) =>
                        updateVoltageRow(row.row.id, "voltsPerDiv", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.upp === null ? "—" : formatNumber(row.upp, 3)}
                  </td>
                  <td className="computed">
                    {row.ue === null ? "—" : formatNumber(row.ue, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>U<sub>pp</sub> = 格数 × Y 轴灵敏度；U<sub>e</sub> = U<sub>pp</sub>/(2√2)。</span>
          <span>测量前把 Y 灵敏度微调旋钮旋到 CAL。</span>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 20 }}>
          <div className="toolbar-title">
            时基法测时间与频率
            <span>8 组设定频率 · 读一个完整波形的间距</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact osc-table">
            <thead>
              <tr>
                <th>#</th>
                <th>设定频率 / Hz</th>
                <th>一个波形间距 / DIV</th>
                <th>时基 / (ms·DIV⁻¹)</th>
                <th>周期 T / ms</th>
                <th>测得 f / Hz</th>
              </tr>
            </thead>
            <tbody>
              {calc.timeRows.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`时间第 ${index + 1} 行设定频率`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      value={row.row.setFrequencyHz}
                      onChange={(event) =>
                        updateTimeRow(row.row.id, "setFrequencyHz", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`时间第 ${index + 1} 行波形间距`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="DIV"
                      value={row.row.divisions}
                      onChange={(event) =>
                        updateTimeRow(row.row.id, "divisions", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`时间第 ${index + 1} 行时基`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="ms/DIV"
                      value={row.row.timePerDivMs}
                      onChange={(event) =>
                        updateTimeRow(row.row.id, "timePerDivMs", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.periodMs === null ? "—" : formatNumber(row.periodMs, 4)}
                  </td>
                  <td className="computed">
                    {row.frequencyHz === null
                      ? "—"
                      : formatNumber(row.frequencyHz, 1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>T = 一个波形间距 × 时基；f = 1/T。</span>
          <span>时基微调旋钮也应旋到 CAL。</span>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 20 }}>
          <div className="toolbar-title">
            李萨如图测频率
            <span>X-Y 模式 · 固定 f<sub>x</sub></span>
          </div>
          <div className="toolbar-actions">
            <label className="small-button" style={{ cursor: "default" }}>
              f<sub>x</sub> =
              <input
                aria-label="李萨如已知频率 f x，单位赫兹"
                className="cell-input"
                style={{ width: 58, margin: "0 4px", padding: "3px 4px" }}
                value={knownFrequencyHz}
                inputMode="decimal"
                onChange={(event) => {
                  setKnownFrequencyHz(event.target.value.slice(0, 10));
                  markDirty();
                }}
              />
              Hz
            </label>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact osc-table">
            <thead>
              <tr>
                <th>#</th>
                <th>n<sub>x</sub></th>
                <th>n<sub>y</sub></th>
                <th>测得 f<sub>y</sub> / Hz</th>
                <th>标准值 / Hz</th>
                <th>相对误差</th>
              </tr>
            </thead>
            <tbody>
              {calc.lissajousRows.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`李萨如第 ${index + 1} 行 X 方向切点数`}
                      className="cell-input im-input"
                      inputMode="numeric"
                      value={row.row.nx}
                      onChange={(event) =>
                        updateLissajousRow(row.row.id, "nx", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`李萨如第 ${index + 1} 行 Y 方向切点数`}
                      className="cell-input im-input"
                      inputMode="numeric"
                      value={row.row.ny}
                      onChange={(event) =>
                        updateLissajousRow(row.row.id, "ny", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.frequencyHz === null
                      ? "—"
                      : formatNumber(row.frequencyHz, 1)}
                  </td>
                  <td>
                    <input
                      aria-label={`李萨如第 ${index + 1} 行标准频率`}
                      className="cell-input"
                      inputMode="decimal"
                      value={row.row.actualFrequencyHz}
                      onChange={(event) =>
                        updateLissajousRow(
                          row.row.id,
                          "actualFrequencyHz",
                          event.target.value,
                        )
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.relativeError === null
                      ? "—"
                      : `${formatNumber(row.relativeError, 2)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>f<sub>y</sub> = f<sub>x</sub> · n<sub>x</sub> / n<sub>y</sub>。</span>
          <span>切点数按图形与 X、Y 轴的切点计数。</span>
        </div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            当前为示例数据。测量前先把 Y 灵敏度和时基的 VARIABLE 旋钮旋到 CAL；
            李萨如图形要调出稳定、清晰的闭合曲线再数切点。本页实现电压、时间频率
            和李萨如测频，相位测量可作为后续扩展。
          </div>
        </div>

        {calc.complete ? (
          <div className="young-inline-result">
            <div>
              <span>电压平均相对误差</span>
              <strong>{formatNumber(calc.voltageMeanError, 3)}%</strong>
            </div>
            <div>
              <span>时基法平均相对误差</span>
              <strong>{formatNumber(calc.timeMeanError, 3)}%</strong>
            </div>
            <div>
              <span>李萨如平均相对误差</span>
              <strong>{formatNumber(calc.lissajousMeanError, 3)}%</strong>
            </div>
          </div>
        ) : (
          <div className="callout" style={{ marginTop: 16 }}>
            <AlertTriangle size={16} />
            <div>
              还缺少数据：请补全 6 组电压、8 组时间和 7 组李萨如读数。
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginTop: 16,
            paddingTop: 16,
            borderTop: "1px solid var(--line)",
            color: "var(--muted)",
            fontSize: 10,
          }}
        >
          <span>修改会自动保存在当前浏览器的本地草稿中。</span>
          <span>换设备或清除浏览器数据后不会同步。</span>
        </div>
        {feedback ? (
          <div
            className={`saved-toast${feedback.type === "error" ? " error" : ""}`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 size={14} />
            ) : (
              <AlertTriangle size={14} />
            )}
            {feedback.text}
          </div>
        ) : null}
      </section>

      <section className="content-card" id="analysis">
        <div className="section-head">
          <div>
            <div className="section-kicker">
              <b>04</b> Uncertainty
            </div>
            <h2>误差分析与结论</h2>
          </div>
          <p className="section-note">
            把示波器测量值与信号源设定值、标准频率比较，得到三类测量的相对误差，
            并检查校准和读数对结果的影响。
          </p>
        </div>

        {calc.complete ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">MEASUREMENT SUMMARY / 测量概览</div>
                <div className="value">
                  {calc.dataPoints} 组数据
                  <small> · 电压 / 时间 / 李萨如</small>
                </div>
                <p className="sub">
                  三类测量的平均相对误差分别为{" "}
                  {formatNumber(calc.voltageMeanError, 2)}%、{" "}
                  {formatNumber(calc.timeMeanError, 2)}%、{" "}
                  {formatNumber(calc.lissajousMeanError, 2)}%
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>电压平均误差</span>
                  <strong>{formatNumber(calc.voltageMeanError, 3)}</strong>
                  <small>%</small>
                </div>
                <div className="metric">
                  <span>时基法平均误差</span>
                  <strong>{formatNumber(calc.timeMeanError, 3)}</strong>
                  <small>%</small>
                </div>
                <div className="metric">
                  <span>李萨如平均误差</span>
                  <strong>{formatNumber(calc.lissajousMeanError, 3)}</strong>
                  <small>%</small>
                </div>
                <div className="metric">
                  <span>最大电压误差</span>
                  <strong>{formatNumber(calc.voltageMaxError, 3)}</strong>
                  <small>%</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <OscVoltageChart calc={calc} />
              <div className="uncertainty-card">
                <h3>误差汇总</h3>
                <p>
                  以信号源设定值作为参考，比较每类测量的相对误差。示波器读数的
                  分辨力和校准状态会直接进入结果。
                </p>
                <table className="uncertainty-table">
                  <thead>
                    <tr>
                      <th>测量项目</th>
                      <th>平均误差</th>
                      <th>最大误差</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>电压 U<sub>pp</sub></td>
                      <td>{formatNumber(calc.voltageMeanError, 2)}%</td>
                      <td>{formatNumber(calc.voltageMaxError, 2)}%</td>
                    </tr>
                    <tr>
                      <td>时基法频率</td>
                      <td>{formatNumber(calc.timeMeanError, 2)}%</td>
                      <td>{formatNumber(calc.timeMaxError, 2)}%</td>
                    </tr>
                    <tr>
                      <td>李萨如测频</td>
                      <td>{formatNumber(calc.lissajousMeanError, 2)}%</td>
                      <td>{formatNumber(calc.lissajousMaxError, 2)}%</td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  电压测量使用 U<sub>pp</sub> = DIV × VOLTS/DIV；频率测量使用
                  T = DIV × TIME/DIV；李萨如使用 f<sub>y</sub>/f<sub>x</sub> =
                  n<sub>x</sub>/n<sub>y</sub>。若要做完整的 B 类评定，还应计入
                  示波器水平和垂直分辨力、时基误差与信号源准确度。
                </div>
              </div>
            </div>

            <details className="fit-detail" open>
              <summary>查看李萨如测频明细</summary>
              <div className="table-wrap">
                <table
                  className="data-table compact"
                  style={{ minWidth: 520, marginTop: 10 }}
                >
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>n<sub>x</sub></th>
                      <th>n<sub>y</sub></th>
                      <th>测得 f<sub>y</sub> / Hz</th>
                      <th>标准值 / Hz</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.lissajousRows.map((row, index) => (
                      <tr key={row.row.id}>
                        <td>{index + 1}</td>
                        <td>{row.row.nx}</td>
                        <td>{row.row.ny}</td>
                        <td className="computed">
                          {formatNumber(row.frequencyHz, 1)}
                        </td>
                        <td>
                          {formatNumber(Number(row.row.actualFrequencyHz), 1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              电压测量中，U<sub>pp</sub> 的平均相对误差为{" "}
              <strong>{formatNumber(calc.voltageMeanError, 2)}%</strong>；时基法
              频率测量的平均相对误差为{" "}
              <strong>{formatNumber(calc.timeMeanError, 2)}%</strong>；李萨如法
              测频的平均相对误差为{" "}
              <strong>{formatNumber(calc.lissajousMeanError, 2)}%</strong>。
              三组结果都在较小范围内，说明只要校准到位、读数格数准确，示波器可以
              较好地还原信号的电压和时间信息。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                请补全 6 组电压、8 组时间频率和 7 组李萨如读数，才能生成误差汇总。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>校准与档位</strong>
            <p>
              Y 灵敏度和时基的 VARIABLE 旋钮没有旋到 CAL，会使读出的 V/DIV、
              TIME/DIV 不再准确。测量前应先把微调旋钮顺时针旋到底。
            </p>
          </div>
          <div className="reason-item">
            <strong>格数估读</strong>
            <p>
              波形峰峰、谷谷和相邻周期位置都要估读到合适的小数位；格数读错 0.1 DIV
              会直接进入 U<sub>pp</sub> 或 T。应先把波形调得大小适中、占满屏幕。
            </p>
          </div>
          <div className="reason-item">
            <strong>触发与波形稳定</strong>
            <p>
              触发不稳定时波形左右抖动，难以确定峰谷位置。应选择合适的触发源、
              触发电平和触发沿，让波形稳定不动后再读数。
            </p>
          </div>
          <div className="reason-item">
            <strong>李萨如切点计数</strong>
            <p>
              李萨如图形要稳定、闭合后再数 n<sub>x</sub>、n<sub>y</sub>；图形倾斜
              或缓慢扭动时，切点数容易数错。可微调频率让图形变化最慢，再记录。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            <strong>操作提示：</strong>示波器测量前先检查探头衰减比和 CH1/CH2
            挡位；电压读数要用“格数 × V/DIV”，时间读数要用“格数 × TIME/DIV”。
            李萨如法测频时，两路信号频率要成简单整数比，图形才容易稳定。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>示波器为什么能把电压波形显示出来？</summary>
            <div className="question-answer">
              被测信号经 Y 轴放大后加到竖直偏转板，使电子束在竖直方向偏转；扫描
              电路在水平偏转板加锯齿电压，使电子束匀速左右扫描。两者合成，荧光屏
              上就描出电压随时间变化的波形。
            </div>
          </details>
          <details className="question-item">
            <summary>触发扫描的作用是什么？为什么波形会“稳定”？</summary>
            <div className="question-answer">
              触发扫描让每次扫描都从被测信号同一个相位点开始，例如上升沿达到触发电平
              的时刻。这样每次描出的波形位置相同，视觉上就稳定不动；若扫描与信号
              不同步，波形会左右移动。
            </div>
          </details>
          <details className="question-item">
            <summary>如何用示波器测电压峰峰值和有效值？</summary>
            <div className="question-answer">
              读出波形峰到谷在竖直方向的格数，再乘以 Y 轴灵敏度 V/DIV，得到
              U<sub>pp</sub>。对正弦波，有效值 U<sub>e</sub> = U<sub>pp</sub>/(2√2)。
              测量前要把 Y 灵敏度的微调旋钮旋到 CAL。
            </div>
          </details>
          <details className="question-item">
            <summary>李萨如图形为什么能测未知频率？</summary>
            <div className="question-answer">
              两个正弦信号的频率成简单整数比时，合成轨迹闭合。若已知 f<sub>x</sub>，
              数出图形在 X、Y 方向的切点数 n<sub>x</sub>、n<sub>y</sub>，由
              f<sub>y</sub>/f<sub>x</sub> = n<sub>x</sub>/n<sub>y</sub> 就能求出
              f<sub>y</sub>。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
