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
  BLANK_GRATING_LEFT,
  BLANK_GRATING_RIGHT,
  calcGrating,
  createDefaultGratingPayload,
  normalizeGratingPayload,
  type GratingPayload,
  type GratingResult,
  type GratingSideRow,
} from "@/lib/grating";
import { formatNumber } from "@/lib/hall";

type Props = {
  initialPayload: GratingPayload;
};

const DRAFT_KEY_PREFIX = "gewu:grating:draft:v1";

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

function GratingChart({ calc }: { calc: GratingResult }) {
  if (calc.dValuesNm.length === 0 || calc.dMeanNm === null) return null;
  const width = 660;
  const height = 292;
  const pad = { left: 68, right: 25, top: 26, bottom: 45 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const minValue = Math.min(...calc.dValuesNm);
  const maxValue = Math.max(...calc.dValuesNm);
  const yMin = Math.floor((minValue - 6) / 10) * 10;
  const yMax = Math.ceil((maxValue + 6) / 10) * 10;
  const y = (value: number) =>
    pad.top + innerH - ((value - yMin) / (yMax - yMin)) * innerH;
  const step = innerW / calc.dValuesNm.length;
  const barWidth = Math.min(48, step * 0.42);
  const yTicks = Array.from(
    { length: 5 },
    (_, index) => yMin + ((yMax - yMin) / 4) * index,
  );
  const meanY = y(calc.dMeanNm);

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>逐次光栅常数 d<sub>i</sub></h3>
          <span>5 MEASUREMENTS · FIRST ORDER</span>
        </div>
        <span>d̄ = {formatNumber(calc.dMeanNm, 1)} nm</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`五次测量的光栅常数柱状图，平均值 ${formatNumber(calc.dMeanNm, 1)} 纳米`}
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

        {calc.dValuesNm.map((value, index) => {
          const cx = pad.left + step * (index + 0.5);
          const top = y(value);
          return (
            <g key={index}>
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
                {value.toFixed(1)}
              </text>
              <text
                x={cx}
                y={height - 23}
                textAnchor="middle"
                fill="#657570"
                fontSize="10"
                fontFamily="Cascadia Code, Consolas, monospace"
              >
                {index + 1}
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
          测量序号
        </text>
        <text
          x="15"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 15 ${pad.top + innerH / 2})`}
        >
          d / nm
        </text>
      </svg>
      <p className="chart-caption">
        纵轴从非零刻度开始，用于观察五次测量的分散程度。
      </p>
    </div>
  );
}

export function GratingWorkbench({ initialPayload }: Props) {
  const [wavelengthNm, setWavelengthNm] = useState(initialPayload.wavelengthNm);
  const [zeroAlpha, setZeroAlpha] = useState(initialPayload.zeroAlpha);
  const [zeroBeta, setZeroBeta] = useState(initialPayload.zeroBeta);
  const [leftRows, setLeftRows] = useState<GratingSideRow[]>(
    initialPayload.leftRows,
  );
  const [rightRows, setRightRows] = useState<GratingSideRow[]>(
    initialPayload.rightRows,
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
        const draftPayload = normalizeGratingPayload(draft.payload);
        if (draftPayload) {
          setWavelengthNm(draftPayload.wavelengthNm);
          setZeroAlpha(draftPayload.zeroAlpha);
          setZeroBeta(draftPayload.zeroBeta);
          setLeftRows(draftPayload.leftRows);
          setRightRows(draftPayload.rightRows);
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
            wavelengthNm,
            zeroAlpha,
            zeroBeta,
            leftRows,
            rightRows,
          },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [
    dirty,
    hydrated,
    leftRows,
    ownDraftKey,
    rightRows,
    wavelengthNm,
    zeroAlpha,
    zeroBeta,
  ]);

  const calc = useMemo(
    () =>
      calcGrating({
        version: 1,
        wavelengthNm,
        zeroAlpha,
        zeroBeta,
        leftRows,
        rightRows,
      }),
    [leftRows, rightRows, wavelengthNm, zeroAlpha, zeroBeta],
  );

  function markDirty() {
    setDirty(true);
    setFeedback(null);
  }

  function updateLeftRow(id: string, field: keyof GratingSideRow, value: string) {
    setLeftRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function updateRightRow(id: string, field: keyof GratingSideRow, value: string) {
    setRightRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function loadSample() {
    const sample = createDefaultGratingPayload();
    setWavelengthNm(sample.wavelengthNm);
    setZeroAlpha(sample.zeroAlpha);
    setZeroBeta(sample.zeroBeta);
    setLeftRows(sample.leftRows);
    setRightRows(sample.rightRows);
    markDirty();
  }

  function clearData() {
    setLeftRows(BLANK_GRATING_LEFT.map((row) => ({ ...row })));
    setRightRows(BLANK_GRATING_RIGHT.map((row) => ({ ...row })));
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
            以中央零级明纹为基准，分别测左右一级谱线的衍射角，再求光栅常数 d。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>入射光波长 λ</span>
            <strong>589.3 nm</strong>
          </div>
          <div className="constant-item">
            <span>衍射级次</span>
            <strong>k = ±1</strong>
          </div>
          <div className="constant-item">
            <span>测量次数</span>
            <strong>5 次</strong>
          </div>
          <div className="constant-item">
            <span>光栅方程</span>
            <strong>d sinφ = kλ</strong>
          </div>
          <div className="constant-item">
            <span>结果表示</span>
            <strong>d̄ ± U</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">光栅方程</div>
            <Formula tex={"d\\sin\\varphi = k\\lambda"} />
            <p>d = a + b，是一组缝与刻痕的周期；k 为衍射级次。</p>
          </div>
          <div className="formula-ref">
            <div className="label">左右衍射角</div>
            <Formula tex={"\\varphi_L = \\dfrac{|\\alpha_L-\\alpha_0|+|\\beta_L-\\beta_0|}{2}"} />
            <p>α、β 为两个游标的读数，取两游标角差的平均。</p>
          </div>
          <div className="formula-ref">
            <div className="label">光栅常数</div>
            <Formula tex={"\\varphi_1 = \\dfrac{\\varphi_L+\\varphi_R}{2},\\quad d = \\dfrac{\\lambda}{\\sin\\varphi_1}"} />
            <p>取左右一级谱线的平均衍射角来求 d。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            测量参数
            <span>角度单位：°</span>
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
              已知波长 λ <small>nm</small>
            </span>
            <input
              aria-label="已知入射光波长，单位纳米"
              value={wavelengthNm}
              inputMode="decimal"
              onChange={(event) => {
                setWavelengthNm(event.target.value.slice(0, 10));
                markDirty();
              }}
            />
          </label>
          <label className="parameter-field">
            <span>
              零级 α<sub>0</sub> <small>°</small>
            </span>
            <input
              aria-label="零级明纹 alpha 游标读数"
              value={zeroAlpha}
              inputMode="decimal"
              onChange={(event) => {
                setZeroAlpha(event.target.value.slice(0, 14));
                markDirty();
              }}
            />
          </label>
          <label className="parameter-field">
            <span>
              零级 β<sub>0</sub> <small>°</small>
            </span>
            <input
              aria-label="零级明纹 beta 游标读数"
              value={zeroBeta}
              inputMode="decimal"
              onChange={(event) => {
                setZeroBeta(event.target.value.slice(0, 14));
                markDirty();
              }}
            />
          </label>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 20 }}>
          <div className="toolbar-title">
            左侧一级谱线
            <span>k = −1 · 记录两个游标</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact grating-table">
            <thead>
              <tr>
                <th>#</th>
                <th>α<sub>L</sub> / °</th>
                <th>β<sub>L</sub> / °</th>
                <th>φ<sub>L</sub> / °</th>
              </tr>
            </thead>
            <tbody>
              {calc.left.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`左侧第 ${index + 1} 行 alpha 读数`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      placeholder="°"
                      value={row.row.alpha}
                      onChange={(event) =>
                        updateLeftRow(row.row.id, "alpha", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`左侧第 ${index + 1} 行 beta 读数`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      placeholder="°"
                      value={row.row.beta}
                      onChange={(event) =>
                        updateLeftRow(row.row.id, "beta", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.phi === null ? "—" : formatNumber(row.phi, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>φ<sub>L</sub> = (|α<sub>L</sub>−α<sub>0</sub>| + |β<sub>L</sub>−β<sub>0</sub>|)/2。</span>
          <span>角度支持十进制度或度分格式。</span>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 20 }}>
          <div className="toolbar-title">
            右侧一级谱线
            <span>k = +1 · 记录两个游标</span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table compact grating-table">
            <thead>
              <tr>
                <th>#</th>
                <th>α<sub>R</sub> / °</th>
                <th>β<sub>R</sub> / °</th>
                <th>φ<sub>R</sub> / °</th>
              </tr>
            </thead>
            <tbody>
              {calc.right.map((row, index) => (
                <tr key={row.row.id}>
                  <td className="row-index">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <input
                      aria-label={`右侧第 ${index + 1} 行 alpha 读数`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      placeholder="°"
                      value={row.row.alpha}
                      onChange={(event) =>
                        updateRightRow(row.row.id, "alpha", event.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`右侧第 ${index + 1} 行 beta 读数`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      placeholder="°"
                      value={row.row.beta}
                      onChange={(event) =>
                        updateRightRow(row.row.id, "beta", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.phi === null ? "—" : formatNumber(row.phi, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>φ<sub>R</sub> = (|α<sub>R</sub>−α<sub>0</sub>| + |β<sub>R</sub>−β<sub>0</sub>|)/2。</span>
          <span>左右两侧应使用同一个零级读数。</span>
        </div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            当前为示例数据，λ = 589.3 nm 为钠黄光。光栅常数 d 由 d = λ/sinφ 计算；
            如果使用汞灯或其他谱线，请把 λ 改成对应波长，并在同一谱线下完成测量。
          </div>
        </div>

        {calc.complete && calc.dMeanNm !== null ? (
          <div className="young-inline-result">
            <div>
              <span>当前光栅常数</span>
              <strong>{formatNumber(calc.dMeanNm / 1000, 4)} μm</strong>
            </div>
            <div>
              <span>平均衍射角</span>
              <strong>{formatNumber(calc.phiMean, 3)}°</strong>
            </div>
            <div>
              <span>每毫米刻线数</span>
              <strong>{formatNumber(calc.linesPerMm, 1)} 条/mm</strong>
            </div>
          </div>
        ) : (
          <div className="callout" style={{ marginTop: 16 }}>
            <AlertTriangle size={16} />
            <div>
              还缺少数据：需要零级读数和左右各 5 组一级谱线读数，才能计算 d。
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
            以五次测量的 d<sub>i</sub> 求平均值、标准差和扩展不确定度。
          </p>
        </div>

        {calc.complete &&
        calc.dMeanNm !== null &&
        calc.dSdNm !== null &&
        calc.dUaNm !== null &&
        calc.dExpandedNm !== null ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">GRATING CONSTANT / 光栅常数</div>
                <div className="value">
                  d = ({formatNumber(calc.dMeanNm / 1000, 4)} ±{" "}
                  {formatNumber(calc.dExpandedNm / 1000, 4)})
                  <small> μm</small>
                </div>
                <p className="sub">
                  扩展不确定度 U（k = 2）· 平均衍射角{" "}
                  {formatNumber(calc.phiMean, 3)}° · λ ={" "}
                  {formatNumber(calc.wavelengthNm, 1)} nm
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>平均衍射角 φ</span>
                  <strong>{formatNumber(calc.phiMean, 3)}</strong>
                  <small>°</small>
                </div>
                <div className="metric">
                  <span>平均光栅常数 d̄</span>
                  <strong>{formatNumber(calc.dMeanNm, 2)}</strong>
                  <small>nm</small>
                </div>
                <div className="metric">
                  <span>扩展不确定度 U</span>
                  <strong>{formatNumber(calc.dExpandedNm, 2)}</strong>
                  <small>nm（k = 2）</small>
                </div>
                <div className="metric">
                  <span>刻线密度</span>
                  <strong>{formatNumber(calc.linesPerMm, 1)}</strong>
                  <small>条/mm</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <GratingChart calc={calc} />
              <div className="uncertainty-card">
                <h3>不确定度评定</h3>
                <p>
                  以五次 d<sub>i</sub> 的测量列标准差作为 A 类分量，再给出
                  k = 2 的扩展不确定度。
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
                      <td>d<sub>i</sub> 测量列</td>
                      <td>σ<sub>d</sub> = {formatNumber(calc.dSdNm, 2)} nm</td>
                      <td>
                        {formatNumber(
                          calc.dMeanNm
                            ? (calc.dSdNm / calc.dMeanNm) * 100
                            : null,
                          3,
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>平均值的标准不确定度</td>
                      <td>u(d) = {formatNumber(calc.dUaNm, 2)} nm</td>
                      <td>
                        {formatNumber(
                          calc.dMeanNm
                            ? (calc.dUaNm / calc.dMeanNm) * 100
                            : null,
                          3,
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <strong>扩展（k=2）</strong>
                      </td>
                      <td>
                        <strong>U = {formatNumber(calc.dExpandedNm, 2)} nm</strong>
                      </td>
                      <td>
                        <strong>{formatNumber(calc.relativeU, 3)}%</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  最终结果：d = ({formatNumber(calc.dMeanNm / 1000, 4)} ±{" "}
                  {formatNumber(calc.dExpandedNm / 1000, 4)}) μm。
                  <br />
                  对应刻线密度约为 {formatNumber(calc.linesPerMm, 1)} 条/mm；
                  未计入波长与分光计读数的 B 类分量。
                </div>
              </div>
            </div>

            <details className="fit-detail" open>
              <summary>查看逐次衍射角与 d</summary>
              <div className="table-wrap">
                <table
                  className="data-table compact"
                  style={{ minWidth: 600, marginTop: 10 }}
                >
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>φ<sub>L</sub> / °</th>
                      <th>φ<sub>R</sub> / °</th>
                      <th>φ<sub>1</sub> / °</th>
                      <th>d / nm</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.phiRows.map((row, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{formatNumber(row.left, 3)}</td>
                        <td>{formatNumber(row.right, 3)}</td>
                        <td>{formatNumber(row.phi, 3)}</td>
                        <td className="computed">
                          {formatNumber(calc.dValuesNm[index], 2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              由 d = λ/sinφ，五次测量的平均光栅常数为{" "}
              <strong>{formatNumber(calc.dMeanNm, 2)} nm</strong>，即{" "}
              <strong>{formatNumber(calc.dMeanNm / 1000, 4)} μm</strong>。
              对应的刻线密度约为{" "}
              <strong>{formatNumber(calc.linesPerMm, 1)} 条/mm</strong>，与常见
              300 条/mm 光栅一致。结果可写成 d = ({formatNumber(calc.dMeanNm / 1000, 4)}{" "}
              ± {formatNumber(calc.dExpandedNm / 1000, 4)}) μm。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                需要零级读数和左右各 5 组一级谱线读数，才能生成光栅常数与不确定度。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>分光计调整</strong>
            <p>
              望远镜、平行光管和载物台未调好，会使谱线倾斜或左右不对称。测量前应
              按实验 2-27 调好分光计，并保证光栅面与入射光垂直。
            </p>
          </div>
          <div className="reason-item">
            <strong>谱线对准</strong>
            <p>
              十字叉丝竖线要与谱线中心重合，左右一级谱线要读取同一零级基准。
              谱线较宽时，应统一按谱线中心读数。
            </p>
          </div>
          <div className="reason-item">
            <strong>光栅位置</strong>
            <p>
              光栅表面不能用手触摸或哈气，以免污染。光栅面不垂直于入射光，会使
              左右衍射角不等，d 的计算出现系统偏差。
            </p>
          </div>
          <div className="reason-item">
            <strong>波长与级次</strong>
            <p>
              必须确认所用谱线的波长和级次；本页取 k = ±1。若误用高级次或混用
              不同颜色谱线，d 会明显偏离真实值。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            <strong>操作提示：</strong>先让望远镜对准中央零级明纹并读取 α₀、β₀，
            再分别转向左右一级谱线。左右两侧必须用同一个零级基准；若中途碰动
            光栅或载物台，应重新对零后再测。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>光栅衍射光谱与棱镜色散光谱有什么不同？</summary>
            <div className="question-answer">
              光栅光谱由多缝衍射形成，级次由 k 标记，同一级光谱按波长均匀排列，
              长波（红）衍射角大；不同级次可能重叠，高级次强度较弱。棱镜色散由
              折射率随波长变化形成，通常只有一套光谱，紫光偏折更大，且色散不均匀。
            </div>
          </details>
          <details className="question-item">
            <summary>如何把光栅衍射与傅里叶变换联系起来？</summary>
            <div className="question-answer">
              光栅的透过率是周期性函数，远场衍射振幅与透过率函数互为傅里叶变换。
              周期一定时，衍射图样是一系列离散的主极大；光栅周期 d 决定相邻主极大
              的角间距。缝数增加会使主极大变细，分辨本领提高。
            </div>
          </details>
          <details className="question-item">
            <summary>用白光做光源，为什么中央是白色，两边是彩色光谱？</summary>
            <div className="question-answer">
              中央零级满足 k = 0、φ = 0，各波长都沿同一方向，重新叠加成白光。
              一级及更高级次中，不同波长的衍射角不同，按紫、蓝、绿、黄、红的顺序
              展开，形成彩色光谱；级次越高，光谱越宽，也越容易重叠。
            </div>
          </details>
          <details className="question-item">
            <summary>用钠光灯照在每厘米 500 条缝的光栅上，能观察到第几级谱线？</summary>
            <div className="question-answer">
              光栅常数 d = 1/500 cm = 20 μm。由 k ≤ d/λ，并取钠黄光
              λ ≈ 589.3 nm，得 k ≤ 33.9，所以理论上最多可观察到第 33 级。
              实际能否看清还受谱线强度、重叠和光栅质量限制。
            </div>
          </details>
          <details className="question-item">
            <summary>光线斜入射到光栅上，谱线位置会怎样变化？</summary>
            <div className="question-answer">
              斜入射时，相邻缝的光程差中要计入入射光本身的程差，光栅方程变为
              d(sinφ − sin i) = kλ（符号取决于入射方向）。零级不再位于正前方，
              谱线整体向一侧移动，左右不再对称，同级谱线的角位置也会改变。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
