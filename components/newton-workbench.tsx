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
  BLANK_NEWTON_ROWS,
  calcNewton,
  createDefaultNewtonPayload,
  normalizeNewtonPayload,
  type NewtonPayload,
  type NewtonResult,
  type NewtonRow,
} from "@/lib/newton";
import { formatNumber } from "@/lib/hall";

type Props = {
  initialPayload: NewtonPayload;
};

const DRAFT_KEY_PREFIX = "gewu:newtons-rings:draft:v1";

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

function NewtonChart({ calc }: { calc: NewtonResult }) {
  const points = calc.rows
    .filter((row) => row.radiusMm !== null)
    .map((row) => ({
      id: row.row.id,
      label: `${row.m}/${row.n}`,
      radius: row.radiusMm as number,
    }));
  if (points.length === 0 || calc.meanRadiusMm === null) return null;

  const width = 660;
  const height = 292;
  const pad = { left: 62, right: 24, top: 26, bottom: 45 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const values = points.map((point) => point.radius);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const yMin = Math.max(0, Math.floor((minValue - 30) / 50) * 50);
  const yMax = Math.ceil((maxValue + 30) / 50) * 50;
  const y = (value: number) =>
    pad.top + innerH - ((value - yMin) / (yMax - yMin)) * innerH;
  const step = innerW / points.length;
  const barWidth = Math.min(48, step * 0.42);
  const yTicks = Array.from(
    { length: 5 },
    (_, index) => yMin + ((yMax - yMin) / 4) * index,
  );
  const meanY = y(calc.meanRadiusMm);

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>R<sub>i</sub> 测量列</h3>
          <span>5 PAIRS · m − n = 10</span>
        </div>
        <span>R̄ = {formatNumber(calc.meanRadiusMm, 1)} mm</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`逐差法得到的五组曲率半径测量值柱状图，平均值 ${formatNumber(calc.meanRadiusMm, 1)} 毫米`}
        style={{ display: "block", width: "100%", height: "auto", marginTop: 8 }}
      >
        {yTicks.map((tick) => (
          <g key={tick}>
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

        {points.map((point, index) => {
          const cx = pad.left + step * (index + 0.5);
          const top = y(point.radius);
          return (
            <g key={point.id}>
              <rect
                x={cx - barWidth / 2}
                y={top}
                width={barWidth}
                height={pad.top + innerH - top}
                rx="4"
                fill="#0d5c54"
                opacity="0.82"
              />
              <text
                x={cx}
                y={top - 6}
                textAnchor="middle"
                fill="#0d5c54"
                fontSize="10"
                fontFamily="Cascadia Code, Consolas, monospace"
              >
                {point.radius.toFixed(1)}
              </text>
              <text
                x={cx}
                y={height - 23}
                textAnchor="middle"
                fill="#657570"
                fontSize="10"
                fontFamily="Cascadia Code, Consolas, monospace"
              >
                {point.label}
              </text>
            </g>
          );
        })}

        <line
          x1={pad.left}
          y1={meanY}
          x2={pad.left + innerW}
          y2={meanY}
          stroke="#ce8424"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x={pad.left + innerW / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
        >
          环对 m / n
        </text>
        <text
          x="14"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 14 ${pad.top + innerH / 2})`}
        >
          R / mm
        </text>
      </svg>
      <p className="chart-caption">
        纵轴从非零刻度开始，用于观察五组测量值的分散程度。
      </p>
    </div>
  );
}

export function NewtonWorkbench({ initialPayload }: Props) {
  const [wavelengthNm, setWavelengthNm] = useState(initialPayload.wavelengthNm);
  const [rows, setRows] = useState<NewtonRow[]>(initialPayload.rows);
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
        const draftPayload = normalizeNewtonPayload(draft.payload);
        if (draftPayload) {
          setWavelengthNm(draftPayload.wavelengthNm);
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
          payload: { version: 1, wavelengthNm, rows },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [dirty, hydrated, ownDraftKey, rows, wavelengthNm]);

  const calc = useMemo(
    () =>
      calcNewton({
        version: 1,
        wavelengthNm,
        rows,
      }),
    [rows, wavelengthNm],
  );
  const completeCount = calc.rows.filter((row) => row.complete).length;
  const canShowResult =
    calc.complete &&
    calc.meanRadiusMm !== null &&
    calc.radiusUaMm !== null &&
    calc.expandedUMm !== null;

  function markDirty() {
    setDirty(true);
    setFeedback(null);
  }

  function updateRow(id: string, field: keyof NewtonRow, value: string) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function loadSample() {
    const sample = createDefaultNewtonPayload();
    setWavelengthNm(sample.wavelengthNm);
    setRows(sample.rows);
    markDirty();
  }

  function clearData() {
    setRows(BLANK_NEWTON_ROWS.map((row) => ({ ...row })));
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
            读取左右两侧环的位置，求直径 D 与 D²，再用 m 与 n 两环的 D² 差计算
            曲率半径 R。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>默认钠光波长 λ</span>
            <strong>589.3 nm</strong>
          </div>
          <div className="constant-item">
            <span>默认环级差 m−n</span>
            <strong>10</strong>
          </div>
          <div className="constant-item">
            <span>逐差组数</span>
            <strong>5 组</strong>
          </div>
          <div className="constant-item">
            <span>空气膜折射率</span>
            <strong>n ≈ 1</strong>
          </div>
          <div className="constant-item">
            <span>显微镜读数</span>
            <strong>0.001 mm</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">暗环半径条件</div>
            <Formula tex={"r_m^2 = mR\\lambda \\;\\Rightarrow\\; D_m^2 = 4mR\\lambda"} />
            <p>第 m 级暗环的半径 r<sub>m</sub> 与曲率半径 R、波长 λ 有关。</p>
          </div>
          <div className="formula-ref">
            <div className="label">两环半径差法</div>
            <Formula tex={"R = \\dfrac{D_m^2-D_n^2}{4(m-n)\\lambda}"} />
            <p>用 m 与 n 两级暗环相减，消除绝对级次的不确定性。</p>
          </div>
          <div className="formula-ref">
            <div className="label">平均值与平均值的标准差</div>
            <Formula tex={"\\bar R = \\dfrac{1}{5}\\sum R_i,\\quad \\sigma_R = \\sqrt{\\dfrac{\\sum (R_i-\\bar R)^2}{5\\times 4}}"} />
            <p>取 m−n = 10，得到 5 组 R<sub>i</sub> 后求平均和平均值的标准差。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            测量数据
            <span>左右位置单位：mm</span>
          </div>
          <div className="toolbar-actions">
            <label className="small-button" style={{ cursor: "default" }}>
              λ =
              <input
                aria-label="入射光波长，单位纳米"
                className="cell-input"
                style={{ width: 62, margin: "0 4px", padding: "3px 4px" }}
                value={wavelengthNm}
                inputMode="decimal"
                onChange={(event) => {
                  setWavelengthNm(event.target.value.slice(0, 10));
                  markDirty();
                }}
              />
              nm
            </label>
            <button className="small-button" type="button" onClick={loadSample}>
              <Sparkles size={12} /> 填入示例
            </button>
            <button className="small-button danger" type="button" onClick={clearData}>
              <RotateCcw size={12} /> 清空读数
            </button>
          </div>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 18 }}>
          <div className="toolbar-title">
            m 级暗环
            <span>默认 m = 30, 29, 28, 27, 26</span>
          </div>
          <div className="toolbar-actions">
            <span className="tag">已完成 {completeCount} / 5 对</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact newton-table">
            <thead>
              <tr>
                <th>#</th>
                <th>m</th>
                <th>x<sub>m左</sub> / mm</th>
                <th>x<sub>m右</sub> / mm</th>
                <th>D<sub>m</sub> / mm</th>
                <th>D<sub>m</sub>² / mm²</th>
              </tr>
            </thead>
            <tbody>
              {calc.rows.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 对 m 级环级数`}
                      className="cell-input im-input"
                      inputMode="numeric"
                      value={row.row.m}
                      onChange={(event) =>
                        updateRow(row.row.id, "m", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 对 m 级环左侧位置`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="mm"
                      value={row.row.xmLeft}
                      onChange={(event) =>
                        updateRow(row.row.id, "xmLeft", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 对 m 级环右侧位置`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="mm"
                      value={row.row.xmRight}
                      onChange={(event) =>
                        updateRow(row.row.id, "xmRight", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.dm === null ? "—" : formatNumber(row.dm, 3)}
                  </td>
                  <td className="computed">
                    {row.dmSquared === null
                      ? "—"
                      : formatNumber(row.dmSquared, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>D<sub>m</sub> = |x<sub>m右</sub> − x<sub>m左</sub>|。</span>
          <span>测量时测微鼓轮只能单向旋转，避免回程差。</span>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 18 }}>
          <div className="toolbar-title">
            n 级暗环
            <span>默认 n = 20, 19, 18, 17, 16</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact newton-table">
            <thead>
              <tr>
                <th>#</th>
                <th>n</th>
                <th>x<sub>n左</sub> / mm</th>
                <th>x<sub>n右</sub> / mm</th>
                <th>D<sub>n</sub> / mm</th>
                <th>D<sub>n</sub>² / mm²</th>
              </tr>
            </thead>
            <tbody>
              {calc.rows.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 对 n 级环级数`}
                      className="cell-input im-input"
                      inputMode="numeric"
                      value={row.row.n}
                      onChange={(event) =>
                        updateRow(row.row.id, "n", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 对 n 级环左侧位置`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="mm"
                      value={row.row.xnLeft}
                      onChange={(event) =>
                        updateRow(row.row.id, "xnLeft", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 对 n 级环右侧位置`}
                      className="cell-input"
                      inputMode="decimal"
                      placeholder="mm"
                      value={row.row.xnRight}
                      onChange={(event) =>
                        updateRow(row.row.id, "xnRight", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.dn === null ? "—" : formatNumber(row.dn, 3)}
                  </td>
                  <td className="computed">
                    {row.dnSquared === null
                      ? "—"
                      : formatNumber(row.dnSquared, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>D<sub>n</sub> = |x<sub>n右</sub> − x<sub>n左</sub>|。</span>
          <span>每一对 m、n 的级次差默认保持为 10。</span>
        </div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            当前为示例数据，可直接覆盖。测环位置时十字叉丝应通过牛顿环中心，且
            测微鼓轮全程保持同一方向转动；如果实际选用的环级次不同，修改 m、n
            两列即可。
          </div>
        </div>

        {canShowResult && calc.meanRadiusMm !== null ? (
          <div className="young-inline-result">
            <div>
              <span>当前曲率半径</span>
              <strong>R̄ ≈ {formatNumber(calc.meanRadiusMm, 1)} mm</strong>
            </div>
            <div>
              <span>平均 D_m² − D_n²</span>
              <strong>
                {formatNumber(calc.meanDifference, 3)} mm²
              </strong>
            </div>
            <div>
              <span>已配对</span>
              <strong>{completeCount} / 5 组</strong>
            </div>
          </div>
        ) : (
          <div className="callout" style={{ marginTop: 16 }}>
            <AlertTriangle size={16} />
            <div>
              还缺少数据：需要 5 对完整读数，且每对 m &gt; n、左右位置都已填写，
              才能计算曲率半径。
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
            用五组 R<sub>i</sub> 的平均值作为结果，按教材以平均值的标准差 σ<sub>R</sub>
            表示不确定度，同时给出 k = 2 的扩展不确定度。
          </p>
        </div>

        {canShowResult && calc.meanRadiusMm !== null && calc.radiusUaMm !== null ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">RADIUS OF CURVATURE / 曲率半径</div>
                <div className="value">
                  R = ({formatNumber(calc.meanRadiusMm, 1)} ±{" "}
                  {formatNumber(calc.radiusUaMm, 1)})
                  <small> mm</small>
                </div>
                <p className="sub">
                  标准不确定度（1σ）· 逐差法 {completeCount} 组 · 钠光 λ =
                  {formatNumber(
                    calc.wavelengthMm === null
                      ? null
                      : calc.wavelengthMm * 1e6,
                    1,
                  )}{" "}
                  nm
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>平均值 R̄</span>
                  <strong>{formatNumber(calc.meanRadiusMm, 1)}</strong>
                  <small>mm</small>
                </div>
                <div className="metric">
                  <span>σ<sub>R</sub>（平均值的标准差）</span>
                  <strong>{formatNumber(calc.radiusUaMm, 2)}</strong>
                  <small>mm（1σ）</small>
                </div>
                <div className="metric">
                  <span>扩展不确定度 U</span>
                  <strong>{formatNumber(calc.expandedUMm, 2)}</strong>
                  <small>mm（k = 2）</small>
                </div>
                <div className="metric">
                  <span>相对扩展不确定度</span>
                  <strong>{formatNumber(calc.relativeU, 2)}</strong>
                  <small>%</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <NewtonChart calc={calc} />
              <div className="uncertainty-card">
                <h3>不确定度评定</h3>
                <p>
                  教材以五组 R<sub>i</sub> 平均值的标准差 σ<sub>R</sub>
                  作为结果的不确定度；本页同时给出扩展不确定度 U = 2σ<sub>R</sub>。
                </p>
                <table className="uncertainty-table">
                  <thead>
                    <tr>
                      <th>分量</th>
                      <th>表达式 / 数值</th>
                      <th>相对贡献</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>测量列 A 类</td>
                      <td>σ<sub>R</sub> = {formatNumber(calc.radiusUaMm, 2)} mm</td>
                      <td>
                        {formatNumber(
                          calc.meanRadiusMm
                            ? (calc.radiusUaMm / calc.meanRadiusMm) * 100
                            : null,
                          2,
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>扩展不确定度</td>
                      <td>U = 2σ<sub>R</sub> = {formatNumber(calc.expandedUMm, 2)} mm</td>
                      <td>{formatNumber(calc.relativeU, 2)}%</td>
                    </tr>
                    <tr>
                      <td>读数显微镜</td>
                      <td>分辨率 0.001 mm（B 类，未单独合成）</td>
                      <td>—</td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  按教材写法：R = R̄ ± σ<sub>R</sub> = ({formatNumber(calc.meanRadiusMm, 1)}{" "}
                  ± {formatNumber(calc.radiusUaMm, 1)}) mm。
                  <br />
                  若取 k = 2：R = ({formatNumber(calc.meanRadiusMm, 1)} ±{" "}
                  {formatNumber(calc.expandedUMm, 1)}) mm。
                </div>
              </div>
            </div>

            <details className="fit-detail" open>
              <summary>查看逐差法明细</summary>
              <div className="table-wrap">
                <table
                  className="data-table compact"
                  style={{ minWidth: 700, marginTop: 10 }}
                >
                  <thead>
                    <tr>
                      <th>环对</th>
                      <th>D<sub>m</sub>² / mm²</th>
                      <th>D<sub>n</sub>² / mm²</th>
                      <th>D<sub>m</sub>² − D<sub>n</sub>² / mm²</th>
                      <th>R<sub>i</sub> / mm</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.rows.map((row) =>
                      row.complete &&
                      row.m !== null &&
                      row.n !== null &&
                      row.radiusMm !== null ? (
                        <tr key={row.row.id}>
                          <td>
                            {row.m} / {row.n}
                          </td>
                          <td>{formatNumber(row.dmSquared, 3)}</td>
                          <td>{formatNumber(row.dnSquared, 3)}</td>
                          <td>{formatNumber(row.difference, 3)}</td>
                          <td className="computed">
                            {formatNumber(row.radiusMm, 1)}
                          </td>
                        </tr>
                      ) : null,
                    )}
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              由五组数据得到平均{" "}
              <strong>
                D<sub>m</sub>² − D<sub>n</sub>² ={" "}
                {formatNumber(calc.meanDifference, 3)} mm²
              </strong>
              。代入 R = (D<sub>m</sub>² − D<sub>n</sub>²)/[4(m−n)λ]，得
              R̄ ≈ <strong>{formatNumber(calc.meanRadiusMm, 1)} mm</strong>；五组
              R<sub>i</sub> 平均值的标准差为 {formatNumber(calc.radiusUaMm, 2)} mm。
              可见测量列较集中，结果可写为 R = ({formatNumber(calc.meanRadiusMm, 1)}{" "}
              ± {formatNumber(calc.radiusUaMm, 1)}) mm。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                需要 5 对完整的 m、n 环位置读数，且每对 m &gt; n，才能生成曲率半径
                和不确定度。补全上方表格后，这里会自动更新。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>接触点与中心暗斑</strong>
            <p>
              玻璃面间的尘埃、接触压力和形变会使中心暗斑变亮或变模糊，绝对级次
              m 难以确定。采用两环 D² 差法可以消去绝对级次的不确定性。
            </p>
          </div>
          <div className="reason-item">
            <strong>十字叉丝未过圆心</strong>
            <p>
              若叉丝不通过牛顿环中心，测到的是弦长而不是直径。若同一偏移量同时
              影响 m、n 两环，D<sub>m</sub>² − D<sub>n</sub>² 在理论上可以抵消该偏移，
              但实际操作应尽量让叉丝通过中心。
            </p>
          </div>
          <div className="reason-item">
            <strong>测微鼓轮回程差</strong>
            <p>
              读数显微镜的丝杆存在间隙。测量过程中应保持测微鼓轮单向旋转；一旦
              中途反向，应重新从头测量，否则读数会带入系统误差。
            </p>
          </div>
          <div className="reason-item">
            <strong>视场与调焦</strong>
            <p>
              视场应均匀充满钠黄光，十字叉丝像与牛顿环图像要消除视差。环纹较宽
              或边缘模糊时，应统一按环的中心位置读数。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            <strong>操作提示：</strong>转动测微鼓轮时只能单向移动；若中途反向，
            必须从头开始测量。读数显微镜读到 0.001 mm，但估读精度仍受环纹清晰度
            和叉丝对位影响。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>牛顿环中心在什么情况下是暗的？什么情况下是亮的？中心是高级次还是低级次？</summary>
            <div className="question-answer">
              反射光观察时，空气膜下表面反射存在半波损失，中心接触处光程差为
              λ/2，因此中心是暗纹，对应 m = 0 的第零级。若接触面间有灰尘、油膜
              或压力使接触状态改变，中心可能变亮或模糊。中心是低级次。
            </div>
          </details>
          <details className="question-item">
            <summary>测 D 时十字叉丝交点不通过圆环中心，对结果有什么影响？</summary>
            <div className="question-answer">
              叉丝不通过圆心时，测得的是弦长 L 而不是直径 D。由于
              L_m² = D_m² − 4y²、L_n² = D_n² − 4y²，若偏移量 y 相同，作差
              L_m² − L_n² 时 y² 项抵消，结果不变；但实际移动中 y 可能变化，
              且弦长与直径的对应关系会带来误差，所以仍应让叉丝通过中心。
            </div>
          </details>
          <details className="question-item">
            <summary>读数显微镜测的是牛顿环直径还是放大像的直径？改变放大倍数有影响吗？</summary>
            <div className="question-answer">
              读数显微镜通过主尺和测微鼓轮测量载物台的移动距离，刻度已按实际
              位移标定，因此测的是牛顿环的实际直径，不是放大像的直径。只要仪器
              标尺准确，改变放大倍数不会改变测量结果，但会影响视场和读数方便程度。
            </div>
          </details>
          <details className="question-item">
            <summary>透射光的牛顿环如何形成？如何观察？与反射光牛顿环的明暗关系如何？</summary>
            <div className="question-answer">
              透射光也会在空气膜上下表面发生干涉，但透射光没有反射时的半波损失
              差异，因此透射牛顿环与反射牛顿环明暗互补：反射为暗纹处透射为亮纹，
              反射为亮纹处透射为暗纹。可在玻璃板下方用接收屏或目镜观察透射光。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
