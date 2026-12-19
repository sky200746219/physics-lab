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
  BLANK_ROTATING_HEIGHT_ROWS,
  BLANK_ROTATING_SLOPE_ROWS,
  calcRotating,
  createDefaultRotatingPayload,
  normalizeRotatingPayload,
  type RotatingHeightRow,
  type RotatingPayload,
  type RotatingResult,
  type RotatingSlopeRow,
} from "@/lib/rotating";
import { formatNumber } from "@/lib/hall";

type Props = {
  initialPayload: RotatingPayload;
};

const DRAFT_KEY_PREFIX = "gewu:rotating-liquid:draft:v1";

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

function RotatingChart({ calc }: { calc: RotatingResult }) {
  const points = calc.slopeRows
    .filter((row) => row.n !== null && row.tanTheta !== null)
    .map((row) => ({
      id: row.row.id,
      x: (row.n as number) ** 2,
      y: row.tanTheta as number,
    }));
  if (points.length === 0 || calc.slopeK === null) return null;

  const width = 660;
  const height = 292;
  const pad = { left: 66, right: 25, top: 26, bottom: 45 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxX = Math.max(...points.map((point) => point.x)) * 1.08;
  const maxY = Math.max(...points.map((point) => point.y)) * 1.14;
  const x = (value: number) => pad.left + (value / maxX) * innerW;
  const y = (value: number) => pad.top + innerH - (value / maxY) * innerH;
  const xTicks = Array.from({ length: 5 }, (_, index) => (maxX / 4) * index);
  const yTicks = Array.from({ length: 5 }, (_, index) => (maxY / 4) * index);
  const lineEndY = calc.slopeK * maxX;

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>tanθ–n² 拟合</h3>
          <span>SLOPE THROUGH ORIGIN · n = {points.length}</span>
        </div>
        <span>R² = {calc.slopeR2?.toFixed(4)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`角正切 tan theta 与转速平方 n 平方的过原点拟合，斜率用于计算重力加速度`}
        style={{ display: "block", width: "100%", height: "auto", marginTop: 8 }}
      >
        <defs>
          <clipPath id="rotating-plot-clip">
            <rect x={pad.left} y={pad.top} width={innerW} height={innerH} />
          </clipPath>
          <linearGradient id="rotating-fit-area" x1="0" y1="0" x2="0" y2="1">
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
              {Math.round(tick).toLocaleString("zh-CN")}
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
              {tick.toFixed(2)}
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

        <g clipPath="url(#rotating-plot-clip)">
          <path
            d={`M ${x(0)} ${y(0)} L ${x(maxX)} ${y(lineEndY)} L ${x(maxX)} ${y(
              0,
            )} Z`}
            fill="url(#rotating-fit-area)"
          />
          <line
            x1={x(0)}
            y1={y(0)}
            x2={x(maxX)}
            y2={y(lineEndY)}
            stroke="#0d5c54"
            strokeWidth="2"
          />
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
        </g>

        <text
          x={pad.left + innerW - 4}
          y={pad.top + 4}
          textAnchor="end"
          fill="#0d5c54"
          fontSize="10.5"
          fontFamily="Cascadia Code, Consolas, monospace"
        >
          k = {calc.slopeK.toExponential(2)}
        </text>
        <text
          x={pad.left + innerW / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
        >
          n² / (r·min⁻¹)²
        </text>
        <text
          x="15"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 15 ${pad.top + innerH / 2})`}
        >
          tan θ
        </text>
      </svg>
      <p className="chart-caption">
        tanθ 与 n² 成正比，过原点拟合的斜率 k 用来求重力加速度 g。
      </p>
    </div>
  );
}

export function RotatingWorkbench({ initialPayload }: Props) {
  const [diameterMm, setDiameterMm] = useState(initialPayload.diameterMm);
  const [screenHeightMm, setScreenHeightMm] = useState(
    initialPayload.screenHeightMm,
  );
  const [liquidHeightMm, setLiquidHeightMm] = useState(
    initialPayload.liquidHeightMm,
  );
  const [heightRows, setHeightRows] = useState<RotatingHeightRow[]>(
    initialPayload.heightRows,
  );
  const [slopeRows, setSlopeRows] = useState<RotatingSlopeRow[]>(
    initialPayload.slopeRows,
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
        const draftPayload = normalizeRotatingPayload(draft.payload);
        if (draftPayload) {
          setDiameterMm(draftPayload.diameterMm);
          setScreenHeightMm(draftPayload.screenHeightMm);
          setLiquidHeightMm(draftPayload.liquidHeightMm);
          setHeightRows(draftPayload.heightRows);
          setSlopeRows(draftPayload.slopeRows);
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
            diameterMm,
            screenHeightMm,
            liquidHeightMm,
            heightRows,
            slopeRows,
          },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [
    diameterMm,
    dirty,
    heightRows,
    hydrated,
    liquidHeightMm,
    ownDraftKey,
    screenHeightMm,
    slopeRows,
  ]);

  const calc = useMemo(
    () =>
      calcRotating({
        version: 1,
        diameterMm,
        screenHeightMm,
        liquidHeightMm,
        heightRows,
        slopeRows,
      }),
    [diameterMm, heightRows, liquidHeightMm, screenHeightMm, slopeRows],
  );
  const heightComplete = calc.heightRows.every((row) => row.complete);
  const slopeComplete = calc.slopeRows.every((row) => row.complete);
  const canShowResult =
    calc.complete &&
    calc.gFit !== null &&
    calc.gFitExpanded !== null &&
    calc.gFitU !== null;

  function markDirty() {
    setDirty(true);
    setFeedback(null);
  }

  function updateHeightRow(
    id: string,
    field: keyof RotatingHeightRow,
    value: string,
  ) {
    setHeightRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function updateSlopeRow(
    id: string,
    field: keyof RotatingSlopeRow,
    value: string,
  ) {
    setSlopeRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function loadSample() {
    const sample = createDefaultRotatingPayload();
    setDiameterMm(sample.diameterMm);
    setScreenHeightMm(sample.screenHeightMm);
    setLiquidHeightMm(sample.liquidHeightMm);
    setHeightRows(sample.heightRows);
    setSlopeRows(sample.slopeRows);
    markDirty();
  }

  function clearData() {
    setHeightRows(BLANK_ROTATING_HEIGHT_ROWS.map((row) => ({ ...row })));
    setSlopeRows(BLANK_ROTATING_SLOPE_ROWS.map((row) => ({ ...row })));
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
            方法一用液面高度差，方法二用屏幕光点距离；两种方法分别计算 g，
            再对 tanθ–n² 作线性拟合。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>圆桶内径 D</span>
            <strong>102 mm</strong>
          </div>
          <div className="constant-item">
            <span>屏幕高度 H</span>
            <strong>100 mm</strong>
          </div>
          <div className="constant-item">
            <span>静止液面 h</span>
            <strong>56 mm</strong>
          </div>
          <div className="constant-item">
            <span>刻度尺零位修正</span>
            <strong>+5 mm</strong>
          </div>
          <div className="constant-item">
            <span>青岛 g 公认值</span>
            <strong>9.7985 m/s²</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">方法一：液面高度差</div>
            <Formula tex={"g = \\dfrac{\\omega^2R^2}{2\\Delta h} = \\dfrac{\\pi^2D^2n^2}{7200\\Delta h}"} />
            <p>Δh 为液面最高处与最低处的高度差，D、Δh 用 m。</p>
          </div>
          <div className="formula-ref">
            <div className="label">方法二：斜率法</div>
            <Formula tex={"\\tan 2\\theta = \\dfrac{d}{H-h},\\quad g = \\dfrac{2\\pi^2Dn^2}{3600\\sqrt2\\tan\\theta}"} />
            <p>d 为屏幕上入射光点与反射光点 BC 的距离。</p>
          </div>
          <div className="formula-ref">
            <div className="label">过原点拟合</div>
            <Formula tex={"k = \\dfrac{\\sum n_i^2\\tan\\theta_i}{\\sum n_i^4},\\quad g = \\dfrac{2\\pi^2D}{3600\\sqrt2\\,k}"} />
            <p>tanθ 与 n² 成正比，斜率 k 用于求 g。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            仪器参数
            <span>长度单位：mm</span>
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

        <div className="parameter-grid">
          <label className="parameter-field">
            <span>
              圆桶内径 D <small>mm</small>
            </span>
            <input
              aria-label="圆桶内径 D，单位毫米"
              value={diameterMm}
              inputMode="decimal"
              onChange={(event) => {
                setDiameterMm(event.target.value.slice(0, 10));
                markDirty();
              }}
            />
          </label>
          <label className="parameter-field">
            <span>
              屏幕高度 H <small>mm，含 +5 mm</small>
            </span>
            <input
              aria-label="屏幕高度 H，单位毫米"
              value={screenHeightMm}
              inputMode="decimal"
              onChange={(event) => {
                setScreenHeightMm(event.target.value.slice(0, 10));
                markDirty();
              }}
            />
          </label>
          <label className="parameter-field">
            <span>
              静止液面高度 h <small>mm</small>
            </span>
            <input
              aria-label="静止液面高度 h，单位毫米"
              value={liquidHeightMm}
              inputMode="decimal"
              onChange={(event) => {
                setLiquidHeightMm(event.target.value.slice(0, 10));
                markDirty();
              }}
            />
          </label>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 20 }}>
          <div className="toolbar-title">
            方法一：液面高度差
            <span>6 个转速 · Δh / mm</span>
          </div>
          <div className="toolbar-actions">
            <span className="tag">
              {heightComplete ? "已完成 6 / 6" : "数据未齐"}
            </span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact rotating-table">
            <thead>
              <tr>
                <th>#</th>
                <th>n / (r·min⁻¹)</th>
                <th>Δh / mm</th>
                <th>g / (m·s⁻²)</th>
              </tr>
            </thead>
            <tbody>
              {calc.heightRows.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`方法一第 ${index + 1} 行转速`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      value={row.row.n}
                      onChange={(event) =>
                        updateHeightRow(row.row.id, "n", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`方法一第 ${index + 1} 行高度差`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="mm"
                      value={row.row.deltaH}
                      onChange={(event) =>
                        updateHeightRow(row.row.id, "deltaH", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.g === null ? "—" : formatNumber(row.g, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>g = π²D²n² / (7200Δh)，计算时 D、Δh 已换算为 m。</span>
          <span>Δh 为液面最高处与最低处的高度差。</span>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 20 }}>
          <div className="toolbar-title">
            方法二：斜率法
            <span>8 个转速 · 屏幕上 BC 间距 d / mm</span>
          </div>
          <div className="toolbar-actions">
            <span className="tag">
              {slopeComplete ? "已完成 8 / 8" : "数据未齐"}
            </span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact rotating-table">
            <thead>
              <tr>
                <th>#</th>
                <th>n / (r·min⁻¹)</th>
                <th>d / mm</th>
                <th>tan 2θ</th>
                <th>θ / °</th>
                <th>tan θ</th>
                <th>g / (m·s⁻²)</th>
              </tr>
            </thead>
            <tbody>
              {calc.slopeRows.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`方法二第 ${index + 1} 行转速`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      value={row.row.n}
                      onChange={(event) =>
                        updateSlopeRow(row.row.id, "n", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`方法二第 ${index + 1} 行光点距离`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="mm"
                      value={row.row.d}
                      onChange={(event) =>
                        updateSlopeRow(row.row.id, "d", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.tan2Theta === null
                      ? "—"
                      : formatNumber(row.tan2Theta, 4)}
                  </td>
                  <td className="computed">
                    {row.thetaDeg === null
                      ? "—"
                      : formatNumber(row.thetaDeg, 3)}
                  </td>
                  <td className="computed">
                    {row.tanTheta === null
                      ? "—"
                      : formatNumber(row.tanTheta, 4)}
                  </td>
                  <td className="computed">
                    {row.g === null ? "—" : formatNumber(row.g, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>tan2θ = d / (H−h)，θ = ½ arctan(tan2θ)。</span>
          <span>H 应为刻度尺示值加 5 mm 零位修正。</span>
        </div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            当前为示例数据。方法一改变转速测 Δh；方法二在水平屏幕上读出入射光点
            与反射光点 B、C 的距离 d。H 要包含刻度尺零位到桶底的 5 mm 修正。
          </div>
        </div>

        {canShowResult &&
        calc.gFit !== null &&
        calc.gFitU !== null &&
        calc.gFitExpanded !== null ? (
          <div className="young-inline-result">
            <div>
              <span>斜率法 g</span>
              <strong>{formatNumber(calc.gFit, 3)} m/s²</strong>
            </div>
            <div>
              <span>扩展不确定度 U</span>
              <strong>{formatNumber(calc.gFitExpanded, 3)} m/s²</strong>
            </div>
            <div>
              <span>与青岛公认值偏差</span>
              <strong>{formatNumber(calc.relativeError, 3)}%</strong>
            </div>
          </div>
        ) : (
          <div className="callout" style={{ marginTop: 16 }}>
            <AlertTriangle size={16} />
            <div>
              还缺少数据：需要 6 组高度差和 8 组光点距离，才能完成两种方法并做
              tanθ–n² 拟合。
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
            两种方法互相校验；最终采用 tanθ–n² 过原点拟合的斜率法结果，并给出
            k = 2 的扩展不确定度。
          </p>
        </div>

        {canShowResult &&
        calc.gFit !== null &&
        calc.gFitU !== null &&
        calc.gFitExpanded !== null ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">GRAVITATIONAL ACCELERATION / 重力加速度</div>
                <div className="value">
                  g = ({formatNumber(calc.gFit, 3)} ±{" "}
                  {formatNumber(calc.gFitExpanded, 3)})
                  <small> m/s²</small>
                </div>
                <p className="sub">
                  扩展不确定度 U（k = 2）· 斜率法 ·
                  与青岛公认值 9.7985 m/s² 偏差{" "}
                  {formatNumber(calc.relativeError, 3)}%
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>方法一平均 g</span>
                  <strong>{formatNumber(calc.heightMean, 3)}</strong>
                  <small>m/s²</small>
                </div>
                <div className="metric">
                  <span>方法二逐点平均 g</span>
                  <strong>{formatNumber(calc.slopeMean, 3)}</strong>
                  <small>m/s²</small>
                </div>
                <div className="metric">
                  <span>拟合 R²</span>
                  <strong>{calc.slopeR2?.toFixed(4)}</strong>
                  <small>tanθ–n²</small>
                </div>
                <div className="metric">
                  <span>斜率 k</span>
                  <strong>{calc.slopeK?.toExponential(2)}</strong>
                  <small>(r·min⁻¹)⁻²</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <RotatingChart calc={calc} />
              <div className="uncertainty-card">
                <h3>不确定度评定</h3>
                <p>
                  方法一、方法二各以测量列的 A 类分量评估；最终结果采用过原点拟合
                  的斜率标准误传播。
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
                      <td>方法一 g 测量列</td>
                      <td>u(g₁) = {formatNumber(calc.heightUa, 4)} m/s²</td>
                      <td>
                        {formatNumber(
                          calc.heightMean
                            ? (calc.heightUa! / calc.heightMean) * 100
                            : null,
                          3,
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>方法二 g 测量列</td>
                      <td>u(g₂) = {formatNumber(calc.slopeUa, 4)} m/s²</td>
                      <td>
                        {formatNumber(
                          calc.slopeMean
                            ? (calc.slopeUa! / calc.slopeMean) * 100
                            : null,
                          3,
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>斜率拟合</td>
                      <td>u(g) = {formatNumber(calc.gFitU, 4)} m/s²</td>
                      <td>{formatNumber(calc.gRelative, 3)}%</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>扩展（k=2）</strong>
                      </td>
                      <td>
                        <strong>
                          U = {formatNumber(calc.gFitExpanded, 4)} m/s²
                        </strong>
                      </td>
                      <td>
                        <strong>{formatNumber(calc.gRelative, 3)}%</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  最终结果：g = ({formatNumber(calc.gFit, 3)} ±{" "}
                  {formatNumber(calc.gFitExpanded, 3)}) m/s²。
                  <br />
                  方法一平均 g = {formatNumber(calc.heightMean, 3)} m/s²；
                  方法二逐点平均 g = {formatNumber(calc.slopeMean, 3)} m/s²。
                </div>
              </div>
            </div>

            <details className="fit-detail" open>
              <summary>查看方法二逐点数据</summary>
              <div className="table-wrap">
                <table
                  className="data-table compact"
                  style={{ minWidth: 650, marginTop: 10 }}
                >
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>n / (r·min⁻¹)</th>
                      <th>d / mm</th>
                      <th>tan θ</th>
                      <th>g / (m·s⁻²)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.slopeRows.map((row, index) => (
                      <tr key={row.row.id}>
                        <td>{index + 1}</td>
                        <td>{formatNumber(row.n, 0)}</td>
                        <td>{formatNumber(row.d, 2)}</td>
                        <td>{formatNumber(row.tanTheta, 4)}</td>
                        <td className="computed">
                          {formatNumber(row.g, 3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              方法一得到 ḡ₁ = <strong>{formatNumber(calc.heightMean, 3)} m/s²</strong>；
              方法二逐点平均 ḡ₂ ={" "}
              <strong>{formatNumber(calc.slopeMean, 3)} m/s²</strong>。对 tanθ–n²
              作过原点拟合，斜率 k = {calc.slopeK?.toExponential(3)} (r·min⁻¹)⁻²，
              代入 g = 2π²D/(3600√2 k)，得 g ≈{" "}
              <strong>{formatNumber(calc.gFit, 3)} m/s²</strong>，与青岛地区公认值
              9.7985 m/s² 很接近。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                需要 6 组液面高度差和 8 组光点距离，才能生成两种方法的 g 与
                斜率拟合结果。补全上方表格后，这里会自动更新。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>液面稳定性</strong>
            <p>
              转速变化或外界振动会使液面波动，Δh 和光点位置都难以读准。应等转速
              稳定、液面静止后再读数，并避免碰动实验台。
            </p>
          </div>
          <div className="reason-item">
            <strong>激光对准 x₀</strong>
            <p>
              方法二要求激光束平行转轴并对准桶底的 x₀ = R/√2 标记。激光束不平行
              或落点偏离 x₀，会直接改变 tanθ–n² 的斜率。
            </p>
          </div>
          <div className="reason-item">
            <strong>H、h 与零位修正</strong>
            <p>
              屏幕高度 H 是刻度尺示值加 5 mm 零位修正后的值；h 为静止液面高度。
              两者测量不准会使 H−h 偏小或偏大，影响 d/(H−h)。
            </p>
          </div>
          <div className="reason-item">
            <strong>转速与液面形状</strong>
            <p>
              圆桶内径 D 和转速 n 的读数会进入 n² 项。应保持转速稳定，并用同一
              套参数完成整组测量；液面接近筒口时不宜继续提高转速。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            <strong>操作提示：</strong>先调水平、再调激光；测方法二时务必让激光
            对准 x₀ = R/√2 标记。H 的刻度尺读数要加 5 mm 零位修正。本页实现
            重力加速度的两种测法，同一实验的凹面镜焦距与黏滞系数可作为后续扩展。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>为什么旋转液体的自由表面是抛物面？</summary>
            <div className="question-answer">
              在随液体一起转动的参考系中，液块受重力 mg、惯性离心力 mω²x 和周围
              液体的支持力 N。支持力垂直于液面，平衡条件给出 tanθ = ω²x/g，而
              tanθ = dy/dx。积分得 y = ω²x²/(2g) + y₀，即绕转轴旋转的抛物面。
            </div>
          </details>
          <details className="question-item">
            <summary>为什么 x₀ = R/√2 处的液面高度等于静止液面高度 h？</summary>
            <div className="question-answer">
              旋转前后液体体积不变，可推出 y₀ = h − ω²R²/(4g)。代入抛物线方程
              并令 x = R/√2，得 y = y₀ + ω²R²/(4g) = h。因此 x₀ 处液面恰好与
              静止液面等高，便于用激光和水平屏幕测量。
            </div>
          </details>
          <details className="question-item">
            <summary>方法一和方法二分别测量哪些量？哪种更稳健？</summary>
            <div className="question-answer">
              方法一测不同转速下的液面最高、最低高度差 Δh；方法二测屏幕上的光点
              距离 d，以及 H、h。方法二利用多个转速作 tanθ–n² 直线拟合，能更好
              地平均随机误差，通常比单点高度差法更稳健。
            </div>
          </details>
          <details className="question-item">
            <summary>为什么 tanθ 与 n² 成正比？</summary>
            <div className="question-answer">
              由 tanθ = ω²x₀/g，而 ω = 2πn/60，x₀ = R/√2，可得
              tanθ = 2π²Dn²/(3600√2 g)。对同一套装置，D 和 g 为常数，因此
              tanθ 与 n² 成正比，直线斜率 k = 2π²D/(3600√2 g)。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
