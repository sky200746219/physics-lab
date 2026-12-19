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
  BLANK_YOUNG_ROWS,
  YOUNG_CONSTANTS,
  calcYoung,
  createDefaultYoungPayload,
  normalizeYoungPayload,
  type YoungFit,
  type YoungPayload,
  type YoungRow,
} from "@/lib/youngs";
import { formatNumber } from "@/lib/hall";

type Props = {
  initialPayload: YoungPayload;
};

const DRAFT_KEY_PREFIX = "gewu:youngs-modulus:draft:v1";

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

function YoungChart({ fit }: { fit: YoungFit }) {
  const width = 660;
  const height = 300;
  const pad = { left: 58, right: 24, top: 22, bottom: 44 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxLoad = Math.max(...fit.points.map((point) => point.loadKg));
  const minReading = Math.min(...fit.points.map((point) => point.readingMm));
  const maxReading = Math.max(...fit.points.map((point) => point.readingMm));
  const xMax = Math.ceil(maxLoad) + 1;
  const yMin = Math.max(0, Math.floor(minReading / 10) * 10 - 10);
  const yMax = Math.ceil(maxReading / 10) * 10 + 5;
  const x = (value: number) => pad.left + (value / xMax) * innerW;
  const y = (value: number) =>
    pad.top + innerH - ((value - yMin) / (yMax - yMin)) * innerH;
  const lineStartY = fit.intercept;
  const lineEndY = fit.slope * xMax + fit.intercept;
  const xTicks = Array.from({ length: 5 }, (_, index) => (xMax / 4) * index);
  const yTicks = Array.from(
    { length: 5 },
    (_, index) => yMin + ((yMax - yMin) / 4) * index,
  );

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>n̄–F 拟合曲线</h3>
          <span>LEAST SQUARES · n = {fit.points.length}</span>
        </div>
        <span>R² = {fit.r2.toFixed(4)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`望远镜标尺读数与砝码质量的最小二乘拟合图，R 平方为 ${fit.r2.toFixed(4)}`}
        style={{ display: "block", width: "100%", height: "auto", marginTop: 8 }}
      >
        <defs>
          <clipPath id="young-plot-clip">
            <rect x={pad.left} y={pad.top} width={innerW} height={innerH} />
          </clipPath>
          <linearGradient id="young-fit-area" x1="0" y1="0" x2="0" y2="1">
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
              {tick.toFixed(0)}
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
              {tick.toFixed(0)}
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

        <g clipPath="url(#young-plot-clip)">
          <path
            d={`M ${x(0)} ${y(lineStartY)} L ${x(xMax)} ${y(lineEndY)} L ${x(
              xMax,
            )} ${y(yMin)} L ${x(0)} ${y(yMin)} Z`}
            fill="url(#young-fit-area)"
          />
          <line
            x1={x(0)}
            y1={y(lineStartY)}
            x2={x(xMax)}
            y2={y(lineEndY)}
            stroke="#0d5c54"
            strokeWidth="2"
          />
          {fit.points.map((point) => (
            <g key={point.id}>
              <circle
                cx={x(point.loadKg)}
                cy={y(point.readingMm)}
                r="4.4"
                fill="#ce8424"
                stroke="#fffdf8"
                strokeWidth="1.5"
              />
              <circle
                cx={x(point.loadKg)}
                cy={y(point.readingMm)}
                r="8"
                fill="#ce8424"
                opacity="0.1"
              />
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
          y = {fit.slope.toFixed(3)}x {fit.intercept >= 0 ? "+" : "−"}{" "}
          {Math.abs(fit.intercept).toFixed(2)}
        </text>
        <text
          x={pad.left + innerW / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
        >
          F / kg
        </text>
        <text
          x="13"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 13 ${pad.top + innerH / 2})`}
        >
          n̄ / mm
        </text>
      </svg>
      <p className="chart-caption">
        每个点是同一负荷下加、减砝码读数的平均值；斜率为每千克对应的标尺读数变化。
      </p>
    </div>
  );
}

export function YoungWorkbench({ initialPayload }: Props) {
  const [lengthMm, setLengthMm] = useState(initialPayload.lengthMm);
  const [mirrorScaleMm, setMirrorScaleMm] = useState(initialPayload.mirrorScaleMm);
  const [leverArmMm, setLeverArmMm] = useState(initialPayload.leverArmMm);
  const [diameters, setDiameters] = useState(initialPayload.diameters);
  const [rows, setRows] = useState<YoungRow[]>(initialPayload.rows);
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
        const draftPayload = normalizeYoungPayload(draft.payload);
        if (draftPayload) {
          setLengthMm(draftPayload.lengthMm);
          setMirrorScaleMm(draftPayload.mirrorScaleMm);
          setLeverArmMm(draftPayload.leverArmMm);
          setDiameters(draftPayload.diameters);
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
          payload: {
            version: 1,
            lengthMm,
            mirrorScaleMm,
            leverArmMm,
            diameters,
            rows,
          },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [
    diameters,
    dirty,
    hydrated,
    lengthMm,
    leverArmMm,
    mirrorScaleMm,
    ownDraftKey,
    rows,
  ]);

  const calc = useMemo(
    () =>
      calcYoung({
        version: 1,
        lengthMm,
        mirrorScaleMm,
        leverArmMm,
        diameters,
        rows,
      }),
    [diameters, lengthMm, leverArmMm, mirrorScaleMm, rows],
  );
  const completeCount = calc.rows.filter((row) => row.complete).length;
  const modulusGpa = calc.modulusPa === null ? null : calc.modulusPa / 1e9;
  const expandedGpa = calc.expandedUGpa;

  function markDirty() {
    setDirty(true);
    setFeedback(null);
  }

  function updateRow(id: string, field: keyof YoungRow, value: string) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function updateDiameter(index: number, value: string) {
    setDiameters((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
    markDirty();
  }

  function loadSample() {
    const sample = createDefaultYoungPayload();
    setLengthMm(sample.lengthMm);
    setMirrorScaleMm(sample.mirrorScaleMm);
    setLeverArmMm(sample.leverArmMm);
    setDiameters(sample.diameters);
    setRows(sample.rows);
    markDirty();
  }

  function clearData() {
    setDiameters(["", "", "", "", ""]);
    setRows(BLANK_YOUNG_ROWS.map((row) => ({ ...row })));
    markDirty();
  }

  const uLengthRel =
    calc.lengthMm && calc.lengthMm > 0
      ? (YOUNG_CONSTANTS.lengthLimitM / Math.sqrt(3) / (calc.lengthMm / 1000)) *
        100
      : null;
  const uMirrorRel =
    calc.mirrorScaleMm && calc.mirrorScaleMm > 0
      ? (YOUNG_CONSTANTS.mirrorScaleLimitM /
          Math.sqrt(3) /
          (calc.mirrorScaleMm / 1000)) *
        100
      : null;
  const uLeverRel =
    calc.leverArmMm && calc.leverArmMm > 0
      ? (YOUNG_CONSTANTS.leverArmLimitM /
          Math.sqrt(3) /
          (calc.leverArmMm / 1000)) *
        100
      : null;
  const uDiameterRel =
    calc.diameterUMm !== null && calc.diameterMeanMm
      ? ((2 * calc.diameterUMm) / calc.diameterMeanMm) * 100
      : null;
  const uDeltaNRel =
    calc.deltaNUMm !== null && calc.deltaNMm
      ? (calc.deltaNUMm / calc.deltaNMm) * 100
      : null;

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
            金属丝直径取 5 次平均，标尺读数用逐差法求 Δn，再由光杠杆公式计算
            弹性模量 E。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>重力加速度 g</span>
            <strong>9.80 m/s²</strong>
          </div>
          <div className="constant-item">
            <span>L、x 误差限</span>
            <strong>0.5 mm</strong>
          </div>
          <div className="constant-item">
            <span>光杠杆杆长 b 误差限</span>
            <strong>0.02 mm</strong>
          </div>
          <div className="constant-item">
            <span>直径 D 误差限</span>
            <strong>0.005 mm</strong>
          </div>
          <div className="constant-item">
            <span>读数差 Δn 误差限</span>
            <strong>0.3 mm</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">弹性模量定义</div>
            <Formula tex={"E = \\dfrac{FL}{S\\Delta L} = \\dfrac{4FL}{\\pi D^2\\Delta L}"} />
            <p>E 是材料本身的属性，与试件的粗细、长度无关。</p>
          </div>
          <div className="formula-ref">
            <div className="label">光杠杆放大</div>
            <Formula tex={"\\Delta L = \\dfrac{b\\Delta n}{2x}"} />
            <p>b 为光杠杆杆长，x 为镜尺距离，Δn 为标尺读数差。</p>
          </div>
          <div className="formula-ref">
            <div className="label">本实验工作公式</div>
            <Formula tex={"E = \\dfrac{8Lx}{\\pi D^2 b}\\dfrac{F}{\\Delta n}"} />
            <p>F 为逐差法对应的砝码重力变化，单位 N。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            测量参数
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
              金属丝长度 L <small>mm</small>
            </span>
            <input
              aria-label="金属丝长度 L，单位毫米"
              value={lengthMm}
              inputMode="decimal"
              onChange={(event) => {
                setLengthMm(event.target.value.slice(0, 12));
                markDirty();
              }}
            />
          </label>
          <label className="parameter-field">
            <span>
              镜尺距离 x <small>mm</small>
            </span>
            <input
              aria-label="光杠杆镜尺距离 x，单位毫米"
              value={mirrorScaleMm}
              inputMode="decimal"
              onChange={(event) => {
                setMirrorScaleMm(event.target.value.slice(0, 12));
                markDirty();
              }}
            />
          </label>
          <label className="parameter-field">
            <span>
              光杠杆杆长 b <small>mm</small>
            </span>
            <input
              aria-label="光杠杆杆长 b，单位毫米"
              value={leverArmMm}
              inputMode="decimal"
              onChange={(event) => {
                setLeverArmMm(event.target.value.slice(0, 12));
                markDirty();
              }}
            />
          </label>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 22 }}>
          <div className="toolbar-title">
            金属丝直径
            <span>在金属丝不同位置测量 5 次</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact young-diameter-table">
            <thead>
              <tr>
                <th>测量序号</th>
                <th>1</th>
                <th>2</th>
                <th>3</th>
                <th>4</th>
                <th>5</th>
                <th>平均值 D̄ / mm</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="row-index">Dᵢ / mm</td>
                {diameters.map((value, index) => (
                  <td key={index}>
                    <input
                      aria-label={`第 ${index + 1} 次金属丝直径`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="mm"
                      value={value}
                      onChange={(event) => updateDiameter(index, event.target.value)}
                    />
                  </td>
                ))}
                <td className="computed">
                  {calc.diameterMeanMm === null
                    ? "—"
                    : formatNumber(calc.diameterMeanMm, 4)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>
            D̄ = (D₁ + … + D₅) / 5；标准差可用于评定 A 类不确定度。
          </span>
          <span>螺旋测微计分辨率 0.001 mm。</span>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 22 }}>
          <div className="toolbar-title">
            标尺读数
            <span>单位：F / kg，n / mm</span>
          </div>
          <div className="toolbar-actions">
            <span className="tag">
              已完成 {completeCount} / 8 行
            </span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table young-reading-table">
            <thead>
              <tr>
                <th>#</th>
                <th>
                  F / kg
                  <small>砝码质量</small>
                </th>
                <th>
                  n 加 / mm
                  <small>增重读数</small>
                </th>
                <th>
                  n 减 / mm
                  <small>减重读数</small>
                </th>
                <th>
                  n̄ / mm
                  <small>平均</small>
                </th>
                <th>
                  n̄<sub>i</sub> − n̄<sub>i−4</sub>
                  <small>逐差</small>
                </th>
              </tr>
            </thead>
            <tbody>
              {calc.rows.map((row, index) => {
                const before =
                  index >= 4 ? calc.rows[index - 4].averageMm : null;
                const difference =
                  row.averageMm !== null && before !== null
                    ? row.averageMm - before
                    : null;
                return (
                  <tr key={row.row.id}>
                    <td className="row-index">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td>
                      <input
                        aria-label={`第 ${index + 1} 行砝码质量`}
                        className="cell-input im-input"
                        inputMode="decimal"
                        value={row.row.load}
                        placeholder="kg"
                        onChange={(event) =>
                          updateRow(row.row.id, "load", event.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`第 ${index + 1} 行增重读数`}
                        className="cell-input"
                        inputMode="decimal"
                        value={row.row.nAdd}
                        placeholder="mm"
                        onChange={(event) =>
                          updateRow(row.row.id, "nAdd", event.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`第 ${index + 1} 行减重读数`}
                        className="cell-input"
                        inputMode="decimal"
                        value={row.row.nRemove}
                        placeholder="mm"
                        onChange={(event) =>
                          updateRow(row.row.id, "nRemove", event.target.value)
                        }
                      />
                    </td>
                    <td className="computed">
                      {row.averageMm === null
                        ? "—"
                        : formatNumber(row.averageMm, 3)}
                    </td>
                    <td className="computed">
                      {difference === null ? "—" : formatNumber(difference, 3)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>
            逐差法：Δn = [(n₅−n₁) + (n₆−n₂) + (n₇−n₃) + (n₈−n₄)] / 4。
          </span>
          <span>同一负荷下加、减砝码读数取平均。</span>
        </div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            当前读数来自示例数据。实际测量时直接覆盖即可；如果砝码不是每次增加
            1 kg，请同时修改 F 列，公式会按对应质量差计算。
          </div>
        </div>

        {calc.modulusPa !== null ? (
          <div className="young-inline-result">
            <div>
              <span>当前计算值</span>
              <strong>
                E ≈ {formatNumber(modulusGpa, 1)} GPa
              </strong>
            </div>
            <div>
              <span>逐差 Δn</span>
              <strong>{formatNumber(calc.deltaNMm, 3)} mm</strong>
            </div>
            <div>
              <span>对应重力变化 F</span>
              <strong>{formatNumber(calc.deltaFN, 2)} N</strong>
            </div>
          </div>
        ) : (
          <div className="callout">
            <AlertTriangle size={16} />
            <div>
              还缺少数据：需要 5 个直径读数和 8 组完整的加/减砝码读数，才能计算
              弹性模量。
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
            用逐差法求 Δn，按光杠杆公式合成各直接测量量的不确定度，结果以
            扩展不确定度 U（k = 2）表示。
          </p>
        </div>

        {calc.modulusPa !== null &&
        modulusGpa !== null &&
        expandedGpa !== null &&
        calc.fit ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">YOUNG&apos;S MODULUS / 弹性模量</div>
                <div className="value">
                  E = ({formatNumber(modulusGpa, 1)} ±{" "}
                  {formatNumber(expandedGpa, 1)})
                  <small> GPa</small>
                </div>
                <p className="sub">
                  相对扩展不确定度 {formatNumber((calc.relativeU ?? 0) * 200, 2)}% ·
                  光杠杆逐差法
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>逐差 Δn</span>
                  <strong>{formatNumber(calc.deltaNMm, 3)}</strong>
                  <small>mm（对应 {(calc.deltaFkg ?? 0).toFixed(2)} kg）</small>
                </div>
                <div className="metric">
                  <span>平均直径 D̄</span>
                  <strong>{formatNumber(calc.diameterMeanMm, 4)}</strong>
                  <small>mm</small>
                </div>
                <div className="metric">
                  <span>决定系数 R²</span>
                  <strong>{calc.fit.r2.toFixed(4)}</strong>
                  <small>n̄–F 线性</small>
                </div>
                <div className="metric">
                  <span>拟合斜率</span>
                  <strong>{formatNumber(calc.fit.slope, 3)}</strong>
                  <small>mm/kg</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <YoungChart fit={calc.fit} />
              <div className="uncertainty-card">
                <h3>不确定度预算</h3>
                <p>
                  L、x、b 按教材误差限作 B 类评定；D 与 Δn 同时计入重复测量的 A
                  类和仪器误差限的 B 类分量。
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
                      <td>L</td>
                      <td>u(L) = 0.289 mm</td>
                      <td>{uLengthRel?.toFixed(2)}%</td>
                    </tr>
                    <tr>
                      <td>x</td>
                      <td>u(x) = 0.289 mm</td>
                      <td>{uMirrorRel?.toFixed(2)}%</td>
                    </tr>
                    <tr>
                      <td>b</td>
                      <td>u(b) = 0.012 mm</td>
                      <td>{uLeverRel?.toFixed(2)}%</td>
                    </tr>
                    <tr>
                      <td>D</td>
                      <td>u(D) = {formatNumber(calc.diameterUMm, 4)} mm</td>
                      <td>{uDiameterRel?.toFixed(2)}%</td>
                    </tr>
                    <tr>
                      <td>Δn</td>
                      <td>u(Δn) = {formatNumber(calc.deltaNUMm, 3)} mm</td>
                      <td>{uDeltaNRel?.toFixed(2)}%</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>合成</strong>
                      </td>
                      <td>
                        <strong>
                          u(E)/E = {formatNumber((calc.relativeU ?? 0) * 100, 2)}%
                        </strong>
                      </td>
                      <td>
                        <strong>
                          U = {formatNumber((calc.relativeU ?? 0) * 200, 2)}%
                        </strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  最终结果：E = ({formatNumber(modulusGpa, 1)} ±{" "}
                  {formatNumber(expandedGpa, 1)}) GPa。
                  <br />
                  按教材误差限直接估算：ΔE/E ≈ 2ΔD/D + Δ(Δn)/Δn ≈{" "}
                  {formatNumber((calc.textbookRelativeU ?? 0) * 100, 2)}%。
                </div>
              </div>
            </div>

            <details className="fit-detail" open>
              <summary>查看逐差法明细</summary>
              <div className="table-wrap">
                <table
                  className="data-table compact"
                  style={{ minWidth: 520, marginTop: 10 }}
                >
                  <thead>
                    <tr>
                      <th>对应读数</th>
                      <th>n₅−n₁</th>
                      <th>n₆−n₂</th>
                      <th>n₇−n₃</th>
                      <th>n₈−n₄</th>
                      <th>平均 Δn / mm</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>差值 / mm</td>
                      {calc.differencesMm.map((value, index) => (
                        <td key={index}>{formatNumber(value, 3)}</td>
                      ))}
                      <td className="computed">
                        {formatNumber(calc.deltaNMm, 3)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              对 8 组平均读数作线性拟合，得到斜率{" "}
              <strong>{formatNumber(calc.fit.slope, 3)} mm/kg</strong>，R² ={" "}
              <strong>{calc.fit.r2.toFixed(4)}</strong>。逐差法给出 Δn ={" "}
              <strong>{formatNumber(calc.deltaNMm, 3)} mm</strong>，对应{" "}
              {(calc.deltaFkg ?? 0).toFixed(2)} kg 砝码的重力变化{" "}
              {formatNumber(calc.deltaFN, 2)} N。代入 E = 8Lx/(πD²b)·F/Δn，得
              E ≈ {formatNumber(modulusGpa, 1)} GPa。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                需要 5 个金属丝直径读数和 8 组完整的加/减砝码读数，才能生成弹性模量
                与不确定度结果。补全上方表格后，这里会自动更新。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>金属丝直径 D</strong>
            <p>
              E 与 D² 成反比，直径的相对误差会被放大 2 倍。应在金属丝不同位置多次
              测量并取平均，使用螺旋测微计并注意零点修正。
            </p>
          </div>
          <div className="reason-item">
            <strong>标尺读数差 Δn</strong>
            <p>
              逐差法充分利用了 8 个读数；但读数仍受望远镜调焦、视线和标尺像清晰度
              影响。测量时应保持光杠杆稳定，读数前等待形变恢复。
            </p>
          </div>
          <div className="reason-item">
            <strong>光杠杆参数 L、x、b</strong>
            <p>
              x 和 b 的相对误差会直接进入结果。镜尺距离应量准，光杠杆杆长 b 可用
              压痕法测出三足尖位置后作垂线量取。
            </p>
          </div>
          <div className="reason-item">
            <strong>砝码滞后与振动</strong>
            <p>
              加、减砝码时金属丝存在形变恢复滞后，读数可能不同。砝码要轻取轻放，
              同一负荷下取加、减读数的平均值，并避免碰动实验台。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            <strong>注意事项：</strong>加、减砝码时读数不完全相同是正常现象，不要
            强行取同一个数；砝码的取放要轻，避免金属丝振动。实验前还应检查光杠杆
            后足尖是否可靠接触夹持件。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>材料相同但粗细、长度不同的两根金属丝，弹性模量是否不同？</summary>
            <div className="question-answer">
              弹性模量 E 是材料本身的力学性质，材料相同则 E 相同，与试件的粗细、长度
              无关。实验中若测得不同，通常来自直径测量、读数或试件缺陷等误差。
            </div>
          </details>
          <details className="question-item">
            <summary>光杠杆有什么优点？怎样提高测量微小长度变化的灵敏度？</summary>
            <div className="question-answer">
              光杠杆把微小伸长量 ΔL 转换为可观测的标尺读数差 Δn，起到光学放大作用。
              由 Δn = 2xΔL/b 可知，增大镜尺距离 x 或减小杆长 b 可提高灵敏度；但 x
              过大会使标尺像变暗、b 过小会降低测量精度，需要权衡。
            </div>
          </details>
          <details className="question-item">
            <summary>为什么不同长度量要用不同仪器测量？</summary>
            <div className="question-answer">
              测量仪器要与被测量的数量级和精度要求匹配。L、x 较大，用米尺即可；
              D、b 较小，需要螺旋测微计或游标卡尺。这样既能保证相对误差足够小，
              又不会过度增加测量成本。
            </div>
          </details>
          <details className="question-item">
            <summary>能否用作图法求弹性模量？图形应是什么形状？</summary>
            <div className="question-answer">
              可以。以砝码质量 F 为横坐标、标尺读数 n̄ 为纵坐标作图，在弹性限度内
              应得到一条直线。求出斜率 k = Δn/ΔF（注意单位换算），再由
              E = 8Lx/(πD²b)·g/k 即可求出弹性模量。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
