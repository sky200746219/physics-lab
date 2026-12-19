"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Lightbulb,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Formula } from "@/components/formula";
import {
  BLANK_ROWS,
  COIL_FACTOR,
  SAMPLE_ROWS,
  calcRows,
  fitHallData,
  formatNumber,
  normalizePayload,
  toNumber,
  type FitResult,
  type HallPayload,
  type HallRow,
} from "@/lib/hall";

type Props = {
  initialPayload: HallPayload;
};

const DRAFT_KEY_PREFIX = "gewu:hall-effect:draft:v1";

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

function powerOfTen(value: number | null) {
  if (value === null || !Number.isFinite(value)) return null;
  const exponent = Math.floor(Math.log10(Math.abs(value)));
  return { mantissa: value / 10 ** exponent, exponent };
}

function FitChart({ fit }: { fit: FitResult }) {
  const width = 640;
  const height = 292;
  const pad = { left: 58, right: 23, top: 20, bottom: 43 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxX = Math.max(...fit.points.map((point) => point.fieldMt)) * 1.08;
  const maxY = Math.max(...fit.points.map((point) => point.voltageMv)) * 1.12;
  const x = (value: number) => pad.left + (value / maxX) * innerW;
  const y = (value: number) => pad.top + innerH - (value / maxY) * innerH;
  const lineStartY = fit.intercept * 1000;
  const lineEndY = (fit.slope * (maxX / 1000) + fit.intercept) * 1000;
  const xTicks = Array.from({ length: 6 }, (_, index) => (maxX / 5) * index);
  const yTicks = Array.from({ length: 6 }, (_, index) => (maxY / 5) * index);

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>V<sub>H</sub>–B 拟合曲线</h3>
          <span>LEAST SQUARES · n = {fit.points.length}</span>
        </div>
        <span>R² = {fit.r2.toFixed(4)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`霍尔电压与磁感应强度的最小二乘拟合图，斜率对应 K_H 乘以 I_S，R 平方为 ${fit.r2.toFixed(4)}`}
        style={{ display: "block", width: "100%", height: "auto", marginTop: 8 }}
      >
        <defs>
          <clipPath id="plot-clip">
            <rect x={pad.left} y={pad.top} width={innerW} height={innerH} />
          </clipPath>
          <linearGradient id="fit-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d5c54" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#0d5c54" stopOpacity="0" />
          </linearGradient>
        </defs>

        {xTicks.map((tick) => (
          <g key={`x-${tick}`}>
            <line
              x1={x(tick)}
              y1={pad.top}
              x2={x(tick)}
              y2={pad.top + innerH}
              stroke="rgba(20,44,43,.075)"
              strokeWidth="1"
            />
            <text
              x={x(tick)}
              y={height - 22}
              textAnchor="middle"
              fill="#7d8983"
              fontSize="10.5"
              fontFamily="Cascadia Code, Consolas, monospace"
            >
              {tick.toFixed(2)}
            </text>
          </g>
        ))}
        {yTicks.map((tick) => (
          <g key={`y-${tick}`}>
            <line
              x1={pad.left}
              y1={y(tick)}
              x2={pad.left + innerW}
              y2={y(tick)}
              stroke="rgba(20,44,43,.075)"
              strokeWidth="1"
            />
            <text
              x={pad.left - 10}
              y={y(tick) + 3}
              textAnchor="end"
              fill="#7d8983"
              fontSize="10.5"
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

        <g clipPath="url(#plot-clip)">
          <path
            d={`M ${x(0)} ${y(Math.max(lineStartY, 0))} L ${x(maxX)} ${y(
              Math.max(lineEndY, 0),
            )} L ${x(maxX)} ${y(0)} L ${x(0)} ${y(0)} Z`}
            fill="url(#fit-area)"
          />
          <line
            x1={x(0)}
            y1={y(lineStartY)}
            x2={x(maxX)}
            y2={y(lineEndY)}
            stroke="#0d5c54"
            strokeWidth="2"
          />
          {fit.points.map((point) => (
            <g key={point.id}>
              <circle
                cx={x(point.fieldMt)}
                cy={y(point.voltageMv)}
                r="4.2"
                fill="#ce8424"
                stroke="#fffdf8"
                strokeWidth="1.5"
              />
              <circle cx={x(point.fieldMt)} cy={y(point.voltageMv)} r="8" fill="#ce8424" opacity="0.1" />
            </g>
          ))}
        </g>

        <text
          x={pad.left + innerW}
          y={pad.top + 4}
          textAnchor="end"
          fill="#0d5c54"
          fontSize="11"
          fontFamily="Cascadia Code, Consolas, monospace"
        >
          y = {fit.slope.toFixed(4)}x {fit.intercept >= 0 ? "+" : "−"}{" "}
          {Math.abs(fit.intercept).toFixed(6)}
        </text>
        <text
          x={pad.left + innerW / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
        >
          B / mT
        </text>
        <text
          x="13"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 13 ${pad.top + innerH / 2})`}
        >
          V̄H / mV
        </text>
      </svg>
      <p className="chart-caption">
        纵轴为四组换向读数的绝对值平均，横轴由亥姆霍兹线圈公式换算。
      </p>
    </div>
  );
}

export function HallWorkbench({ initialPayload }: Props) {
  const [isMa, setIsMa] = useState(initialPayload.isMa);
  const [rows, setRows] = useState<HallRow[]>(initialPayload.rows);
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null,
  );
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
        const draftPayload = normalizePayload(draft.payload);
        if (draftPayload) {
          setIsMa(draftPayload.isMa);
          setRows(draftPayload.rows);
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
          payload: { version: 1, isMa, rows },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [dirty, hydrated, isMa, ownDraftKey, rows]);

  const results = useMemo(() => calcRows(rows, isMa), [rows, isMa]);
  const fit = useMemo(() => fitHallData(results, isMa), [results, isMa]);
  const completeCount = results.filter((item) => item.complete).length;
  const nPower = fit ? powerOfTen(fit.carrierDensity) : null;
  const nScale = nPower ? 10 ** nPower.exponent : 1;
  const nScaledUncertainty = fit ? fit.carrierExpanded / nScale : null;
  const nExpandedPower = fit ? powerOfTen(fit.carrierExpanded) : null;
  const nUncertaintyDigits =
    nScaledUncertainty !== null && nScaledUncertainty < 0.1 ? 3 : 2;

  function updateCell(id: string, field: keyof HallRow, value: string) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setDirty(true);
    setFeedback(null);
  }

  function addRow() {
    const last = rows[rows.length - 1];
    const nextIndex = rows.length + 1;
    const nextIm = last ? toNumber(last.im) : null;
    setRows((current) => [
      ...current,
      {
        id: `r${Date.now()}`,
        im: nextIm !== null ? (nextIm + 0.1).toFixed(1) : "",
        vh1: "",
        vh2: "",
        vh3: "",
        vh4: "",
      },
    ]);
    setDirty(true);
    setFeedback(null);
  }

  function removeRow(id: string) {
    if (rows.length <= 1) return;
    setRows((current) => current.filter((row) => row.id !== id));
    setDirty(true);
    setFeedback(null);
  }

  function loadSample() {
    setRows(SAMPLE_ROWS.map((row) => ({ ...row })));
    setIsMa("3.00");
    setDirty(true);
    setFeedback(null);
  }

  function clearRows() {
    setRows(BLANK_ROWS.map((row) => ({ ...row })));
    setDirty(true);
    setFeedback(null);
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
            四个换向电压取绝对值平均，再换算磁场、霍尔系数与载流子浓度。
            修改任意读数，结果即时更新。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>线圈匝数 N</span>
            <strong>1500 匝</strong>
          </div>
          <div className="constant-item">
            <span>平均半径 R</span>
            <strong>38.0 mm</strong>
          </div>
          <div className="constant-item">
            <span>元件厚度 d</span>
            <strong>0.50 mm</strong>
          </div>
          <div className="constant-item">
            <span>电子电荷 e</span>
            <strong>1.602 × 10⁻¹⁹ C</strong>
          </div>
          <div className="constant-item">
            <span>线圈常数 k</span>
            <strong>{COIL_FACTOR.toFixed(5)} T/A</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">亥姆霍兹线圈磁场</div>
            <Formula tex={"B = \\dfrac{8}{5\\sqrt5}\\dfrac{\\mu_0 N}{R} I_M"} />
            <p>k = 8/(5√5)·μ₀N/R = 0.03549 T·A⁻¹。</p>
          </div>
          <div className="formula-ref">
            <div className="label">霍尔系数</div>
            <Formula tex={"V_H = K_H I_S B \\;\\Rightarrow\\; K_H = \\dfrac{V_H}{I_S B}"} />
            <p>本实验默认 I<sub>S</sub> = 3.00 mA，B 由励磁电流换算。</p>
          </div>
          <div className="formula-ref">
            <div className="label">载流子浓度</div>
            <Formula tex={"n = \\dfrac{1}{K_H e d}"} />
            <p>d = 0.50 mm；取电子电荷 e = 1.602 × 10⁻¹⁹ C。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            原始数据表
            <span>单位：I<sub>M</sub> / A，V<sub>H</sub> / mV</span>
          </div>
          <div className="toolbar-actions">
            <label className="small-button" style={{ cursor: "default" }}>
              I<sub>S</sub> =
              <input
                aria-label="工作电流 I S，单位毫安"
                className="cell-input"
                style={{ width: 54, marginLeft: 4, padding: "3px 4px" }}
                value={isMa}
                onChange={(event) => {
                  setIsMa(event.target.value.slice(0, 10));
                  setDirty(true);
                  setFeedback(null);
                }}
                inputMode="decimal"
              />
              mA
            </label>
            <button className="small-button" type="button" onClick={loadSample}>
              <Sparkles size={12} /> 填入示例
            </button>
            <button className="small-button danger" type="button" onClick={clearRows}>
              <RotateCcw size={12} /> 清空
            </button>
            <button className="small-button" type="button" onClick={addRow}>
              <Plus size={12} /> 添加一行
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>
                  I<sub>M</sub> / A
                </th>
                <th>
                  V<sub>H1</sub> / mV
                  <small>+B, +I<sub>S</sub></small>
                </th>
                <th>
                  V<sub>H2</sub> / mV
                  <small>+B, −I<sub>S</sub></small>
                </th>
                <th>
                  V<sub>H3</sub> / mV
                  <small>−B, +I<sub>S</sub></small>
                </th>
                <th>
                  V<sub>H4</sub> / mV
                  <small>−B, −I<sub>S</sub></small>
                </th>
                <th>
                  V̄<sub>H</sub> / mV
                  <small>自动</small>
                </th>
                <th>
                  B / mT
                  <small>自动</small>
                </th>
                <th>
                  K<sub>H</sub>
                  <small>V·A⁻¹·T⁻¹</small>
                </th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr key={result.row.id}>
                  <td className="row-index">{String(index + 1).padStart(2, "0")}</td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 行励磁电流`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      value={result.row.im}
                      placeholder="0.0"
                      onChange={(event) =>
                        updateCell(result.row.id, "im", event.target.value)
                      }
                    />
                  </td>
                  {(["vh1", "vh2", "vh3", "vh4"] as const).map((field, fieldIndex) => (
                    <td key={field}>
                      <input
                        aria-label={`第 ${index + 1} 行换向电压 VH${fieldIndex + 1}`}
                        className="cell-input"
                        inputMode="decimal"
                        value={result.row[field]}
                        placeholder="mV"
                        onChange={(event) =>
                          updateCell(result.row.id, field, event.target.value)
                        }
                      />
                    </td>
                  ))}
                  <td className="computed">
                    {result.averageMv === null ? "—" : formatNumber(result.averageMv, 3)}
                  </td>
                  <td className="computed">
                    {result.fieldMt === null ? "—" : formatNumber(result.fieldMt, 3)}
                  </td>
                  <td className="computed">
                    {result.kh === null ? "—" : formatNumber(result.kh, 1)}
                  </td>
                  <td>
                    <button
                      className="row-delete"
                      type="button"
                      aria-label={`删除第 ${index + 1} 行`}
                      onClick={() => removeRow(result.row.id)}
                      disabled={rows.length <= 1}
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-footnote">
          <span>
            已完成 <strong>{completeCount}</strong> / {rows.length} 行。仅当四个换向电压均填写时，
            该行参与拟合。
          </span>
          <span>V̄H = (|VH1| + |VH2| + |VH3| + |VH4|) / 4</span>
        </div>
        <div className="mobile-table-hint">表格较宽，可左右滑动查看全部列。</div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            表中逐行的 K<sub>H</sub> 便于检查异常点；最终结果以右侧误差分析中的
            V<sub>H</sub>–B 最小二乘拟合为准。想快速体验可点「填入示例」，实际测量时直接覆盖表格即可。
          </div>
        </div>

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
          <div className={`saved-toast${feedback.type === "error" ? " error" : ""}`}>
            {feedback.type === "ok" ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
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
            用最小二乘法求 V<sub>H</sub>–B 的斜率，再传播到 K<sub>H</sub> 与 n。
            不确定度以扩展不确定度 U（k = 2）表示。
          </p>
        </div>

        {fit && nPower && nScaledUncertainty !== null ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">CARRIER DENSITY / 载流子浓度</div>
                <div className="value">
                  n = ({nPower.mantissa.toFixed(2)} ±{" "}
                  {nScaledUncertainty.toFixed(nUncertaintyDigits)})
                  <small>
                    {" "}
                    × 10<sup>{nPower.exponent}</sup> m<sup>−3</sup>
                  </small>
                </div>
                <p className="sub">
                  相对扩展不确定度 {formatNumber(fit.carrierRelative * 2, 2)}% · 由
                  V<sub>H</sub>–B 拟合斜率传播得到
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>拟合斜率 b</span>
                  <strong>{formatNumber(fit.slope * 1000, 2)}</strong>
                  <small>mV/T</small>
                </div>
                <div className="metric">
                  <span>决定系数 R²</span>
                  <strong>{fit.r2.toFixed(4)}</strong>
                  <small>越接近 1 越线性</small>
                </div>
                <div className="metric">
                  <span>霍尔系数 K<sub>H</sub></span>
                  <strong>{formatNumber(fit.kh, 1)}</strong>
                  <small>V·A⁻¹·T⁻¹</small>
                </div>
                <div className="metric">
                  <span>有效数据点</span>
                  <strong>{fit.points.length}</strong>
                  <small>组</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <FitChart fit={fit} />
              <div className="uncertainty-card">
                <h3>不确定度预算</h3>
                <p>
                  仅计入拟合的 A 类统计分量；仪器分辨力、线圈常数与厚度误差可作为
                  B 类分量另行合成。
                </p>
                <table className="uncertainty-table">
                  <thead>
                    <tr>
                      <th>来源</th>
                      <th>标准不确定度</th>
                      <th>相对贡献</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>斜率 b</td>
                      <td>u(b) = {formatNumber(fit.slopeSe * 1000, 3)} mV/T</td>
                      <td>{formatNumber((fit.slopeSe / Math.abs(fit.slope)) * 100, 2)}%</td>
                    </tr>
                    <tr>
                      <td>K<sub>H</sub> = b / I<sub>S</sub></td>
                      <td>u(K<sub>H</sub>) = {formatNumber(fit.khSe, 2)}</td>
                      <td>{formatNumber(fit.khRelative, 2)}%</td>
                    </tr>
                    <tr>
                      <td>n = 1/(K<sub>H</sub>ed)</td>
                      <td>
                        U(n) = {nExpandedPower?.mantissa.toFixed(2)} × 10
                        <sup>{nExpandedPower?.exponent}</sup> m<sup>−3</sup>
                      </td>
                      <td>{formatNumber(fit.carrierRelative * 2, 2)}%</td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  最终结果：K<sub>H</sub> = ({formatNumber(fit.kh, 1)} ±{" "}
                  {formatNumber(fit.khExpanded, 1)}) V·A⁻¹·T⁻¹；
                  <br />
                  n = ({nPower.mantissa.toFixed(2)} ±{" "}
                  {nScaledUncertainty.toFixed(nUncertaintyDigits)}) × 10
                  <sup>{nPower.exponent}</sup> m<sup>−3</sup>。
                </div>
              </div>
            </div>

            <details className="fit-detail">
              <summary>查看逐点拟合明细与残差</summary>
              <div className="table-wrap">
                <table className="data-table" style={{ minWidth: 640 }}>
                  <thead>
                    <tr>
                      <th>i</th>
                      <th>B / mT</th>
                      <th>V̄<sub>H</sub> / mV</th>
                      <th>拟合值 / mV</th>
                      <th>残差 / mV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fit.points.map((point, index) => (
                      <tr key={point.id}>
                        <td className="row-index">{index + 1}</td>
                        <td>{formatNumber(point.fieldMt, 3)}</td>
                        <td>{formatNumber(point.voltageMv, 3)}</td>
                        <td>{formatNumber(point.predictedV * 1000, 3)}</td>
                        <td>{formatNumber(point.residualV * 1000, 3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              对 <strong>V<sub>H</sub>–B</strong> 作最小二乘拟合，得到斜率 b ={" "}
              <strong>{formatNumber(fit.slope * 1000, 2)} mV/T</strong>，截距 a ={" "}
              {formatNumber(fit.intercept * 1000, 3)} mV，R² ={" "}
              <strong>{fit.r2.toFixed(4)}</strong>。由 K<sub>H</sub> = b/I<sub>S</sub>
              得到 K<sub>H</sub> = {formatNumber(fit.kh, 1)} V·A⁻¹·T⁻¹；再由 n =
              1/(K<sub>H</sub>ed) 得 n ≈ {nPower.mantissa.toFixed(2)} × 10
              <sup>{nPower.exponent}</sup> m<sup>−3</sup>。截距接近零，说明换向平均
              已较好地抵消了不等位电势等固定偏移。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                至少需要 3 组完整数据（I<sub>M</sub> 与四个换向电压均填写）才能进行
                最小二乘拟合。回到上方表格补全数据后，这里会自动生成结果。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>副效应与不等位电势</strong>
            <p>
              霍尔元件存在埃廷豪森、能斯特等副效应，且两电压电极不完全对称。
              采用四组换向读数取绝对值平均，可抵消大部分固定偏移和奇次项。
            </p>
          </div>
          <div className="reason-item">
            <strong>磁场非均匀与位置误差</strong>
            <p>
              亥姆霍兹线圈只在轴线中心附近近似均匀。实验前应把霍尔元件调到磁场
              中央，并避免测量过程中碰动位置。
            </p>
          </div>
          <div className="reason-item">
            <strong>温度与接触电阻</strong>
            <p>
              通电后元件发热会使载流子浓度和迁移率变化。应缩短通电时间、
              保持工作电流稳定，并确保插头接触良好。
            </p>
          </div>
          <div className="reason-item">
            <strong>仪器分辨力与读数</strong>
            <p>
              毫伏表与电流表的分辨力有限，读数末位会带来 B 类不确定度。
              可适当增加测量次数，并用拟合而不是单点计算最终结果。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            本页的“不确定度”只传播了拟合的统计分量。若实验报告要求完整的
            A/B 类合成，还需要把仪器误差限、线圈半径与元件厚度的容差换算成标准
            不确定度后平方合成。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>本实验中导致误差的因素有哪些？怎样减小？</summary>
            <div className="question-answer">
              副效应、不等位电势、磁场不均匀、温度漂移、接触电阻和仪表分辨力是主要来源。
              可用四组换向测量取平均、实验前调零、保持霍尔元件位于磁场中心、稳定工作电流
              并缩短通电时间来减小。
            </div>
          </details>
          <details className="question-item">
            <summary>如何从霍尔电压的正负判断载流子类型？</summary>
            <div className="question-answer">
              在已知 B 与 I<sub>S</sub> 方向的前提下，由 V<sub>H</sub> 的极性可判断载流子
              受洛伦兹力偏转的方向，进而判断其电荷正负和半导体是 P 型还是 N 型。若换向
              后霍尔电压符号与理论预期相反，应先检查接线与换向开关的定义。
            </div>
          </details>
          <details className="question-item">
            <summary>能否固定 I<sub>M</sub>、改变 I<sub>S</sub> 来求 K<sub>H</sub>？</summary>
            <div className="question-answer">
              可以。固定励磁电流时 B 不变，V<sub>H</sub> 与 I<sub>S</sub> 成正比，直线斜率
              为 K<sub>H</sub>B。只要由 I<sub>M</sub> 算出 B，就能进一步求出 K<sub>H</sub>。
              两种做法在数据处理上等价。
            </div>
          </details>
          <details className="question-item">
            <summary>为什么要测四组不同换向组合的霍尔电压？</summary>
            <div className="question-answer">
              通过分别反转 B 与 I<sub>S</sub>，把霍尔电压中随 B、I<sub>S</sub> 同时变号的
              部分与不随其变号的不等位电势、副效应分离开。四组读数取绝对值平均能更有效
              地消除这些干扰。
            </div>
          </details>
          <details className="question-item">
            <summary>金属材料能用来制作霍尔元件吗？</summary>
            <div className="question-answer">
              理论上可以，但金属载流子浓度很高，霍尔系数很小，霍尔电压微弱，实际测量
              困难。霍尔元件通常采用载流子浓度较低的半导体材料，以获得足够大的霍尔
              电压和灵敏度。
            </div>
          </details>
          <details className="question-item">
            <summary>霍尔元件还能测量哪些物理量？</summary>
            <div className="question-answer">
              除磁场外，还可用于测量电流、功率、相位、位移、转速和角度等；利用磁敏
              特性可制作接近开关、转速传感器和无接触测速装置。核心是把待测量转换成
              磁感应强度或工作电流的变化。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
