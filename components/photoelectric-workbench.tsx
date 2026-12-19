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
  BLANK_PHOTOELECTRIC_ROWS,
  calcPhotoelectric,
  createDefaultPhotoelectricPayload,
  normalizePhotoelectricPayload,
  type PhotoelectricPayload,
  type PhotoelectricResult,
  type PhotoelectricRow,
} from "@/lib/photoelectric";
import { formatNumber } from "@/lib/hall";

type Props = {
  initialPayload: PhotoelectricPayload;
};

const DRAFT_KEY_PREFIX = "gewu:photoelectric:draft:v1";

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

function PhotoelectricChart({ calc }: { calc: PhotoelectricResult }) {
  const points = calc.rows
    .filter(
      (row) =>
        row.frequencyThz !== null &&
        row.stoppingVoltage !== null &&
        row.wavelengthNm !== null,
    )
    .map((row) => ({
      id: row.row.id,
      x: row.frequencyThz as number,
      y: row.stoppingVoltage as number,
    }));
  if (points.length === 0 || calc.slope === null || calc.intercept === null) {
    return null;
  }

  const width = 660;
  const height = 292;
  const pad = { left: 60, right: 25, top: 26, bottom: 45 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const xMax = 8.4;
  const yMin = -2.2;
  const yMax = 2.2;
  const x = (value: number) => pad.left + (value / xMax) * innerW;
  const y = (value: number) =>
    pad.top + innerH - ((value - yMin) / (yMax - yMin)) * innerH;
  const lineY = (xValue: number) =>
    calc.slope! * (xValue * 1e14) + calc.intercept!;
  const xTicks = Array.from({ length: 5 }, (_, index) => (xMax / 4) * index);
  const yTicks = Array.from(
    { length: 5 },
    (_, index) => yMin + ((yMax - yMin) / 4) * index,
  );

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>U₀–ν 拟合曲线</h3>
          <span>LINEAR FIT · 4 WAVELENGTHS</span>
        </div>
        <span>h = {formatNumber((calc.h ?? 0) / 1e-34, 3)} × 10⁻³⁴</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`截止电压与频率的线性拟合，普朗克常量 ${formatNumber((calc.h ?? 0) / 1e-34, 3)} 乘十的负三十四次方焦耳秒`}
        style={{ display: "block", width: "100%", height: "auto", marginTop: 8 }}
      >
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
              {tick.toFixed(1)}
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
        <line
          x1={x(0)}
          y1={y(0)}
          x2={x(xMax)}
          y2={y(0)}
          stroke="rgba(20,44,43,.25)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        <line
          x1={x(0)}
          y1={y(lineY(0))}
          x2={x(xMax)}
          y2={y(lineY(xMax))}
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

        <text
          x={x(0) + 4}
          y={y(calc.intercept) + 14}
          fill="#a76a16"
          fontSize="10"
        >
          截距 −W/e
        </text>
        <text
          x={pad.left + innerW / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
        >
          ν / (10¹⁴ Hz)
        </text>
        <text
          x="15"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 15 ${pad.top + innerH / 2})`}
        >
          U₀ / V
        </text>
      </svg>
      <p className="chart-caption">
        斜率 ΔU₀/Δν = h/e，纵轴截距为 −W/e；直线与横轴交点对应截止频率。
      </p>
    </div>
  );
}

export function PhotoelectricWorkbench({ initialPayload }: Props) {
  const [rows, setRows] = useState<PhotoelectricRow[]>(initialPayload.rows);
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
        const draftPayload = normalizePhotoelectricPayload(draft.payload);
        if (draftPayload) {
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
          payload: { version: 1, rows },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [dirty, hydrated, ownDraftKey, rows]);

  const calc = useMemo(
    () => calcPhotoelectric({ version: 1, rows }),
    [rows],
  );

  function markDirty() {
    setDirty(true);
    setFeedback(null);
  }

  function updateRow(id: string, field: keyof PhotoelectricRow, value: string) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function loadSample() {
    const sample = createDefaultPhotoelectricPayload();
    setRows(sample.rows);
    markDirty();
  }

  function clearData() {
    setRows(BLANK_PHOTOELECTRIC_ROWS.map((row) => ({ ...row })));
    markDirty();
  }

  const canShowResult =
    calc.complete &&
    calc.h !== null &&
    calc.hU !== null &&
    calc.hExpanded !== null &&
    calc.workFunctionEv !== null;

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
            输入四条谱线的波长和截止电压，作 U₀–ν 直线，由斜率和截距求 h 与逸出功。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>光速 c</span>
            <strong>2.998 × 10⁸ m/s</strong>
          </div>
          <div className="constant-item">
            <span>电子电荷 e</span>
            <strong>1.602 × 10⁻¹⁹ C</strong>
          </div>
          <div className="constant-item">
            <span>h 公认值</span>
            <strong>6.626 × 10⁻³⁴ J·s</strong>
          </div>
          <div className="constant-item">
            <span>谱线数量</span>
            <strong>4 条</strong>
          </div>
          <div className="constant-item">
            <span>拟合方法</span>
            <strong>最小二乘</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">爱因斯坦方程</div>
            <Formula tex={"h\\nu = \\dfrac{1}{2}mv_m^2 + W"} />
            <p>光子能量一部分用于逸出功 W，其余变为光电子最大初动能。</p>
          </div>
          <div className="formula-ref">
            <div className="label">截止电压</div>
            <Formula tex={"eU_0 = \\dfrac{1}{2}mv_m^2 \\;\\Rightarrow\\; U_0 = \\dfrac{h}{e}\\nu - \\dfrac{W}{e}"} />
            <p>U₀ 与 ν 成线性关系，斜率为 h/e，截距为 −W/e。</p>
          </div>
          <div className="formula-ref">
            <div className="label">普朗克常量与逸出功</div>
            <Formula tex={"h = e\\,k,\\qquad W = -e\\,b"} />
            <p>k 为 U₀–ν 直线斜率，b 为纵轴截距。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            截止电压测量
            <span>同一光电管 · 4 条汞灯谱线</span>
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
          <table className="data-table compact photoelectric-table">
            <thead>
              <tr>
                <th>#</th>
                <th>波长 λ / nm</th>
                <th>频率 ν / (10¹⁴ Hz)</th>
                <th>光子能量 / eV</th>
                <th>截止电压 U₀ / V</th>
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
                      aria-label={`第 ${index + 1} 行波长`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      placeholder="nm"
                      value={row.row.wavelengthNm}
                      onChange={(event) =>
                        updateRow(row.row.id, "wavelengthNm", event.target.value)
                      }
                    />
                  </td>
                  <td className="computed">
                    {row.frequencyThz === null
                      ? "—"
                      : formatNumber(row.frequencyThz, 4)}
                  </td>
                  <td className="computed">
                    {row.photonEnergyEv === null
                      ? "—"
                      : formatNumber(row.photonEnergyEv, 3)}
                  </td>
                  <td>
                    <input
                      aria-label={`第 ${index + 1} 行截止电压`}
                      className="cell-input im-input"
                      inputMode="decimal"
                      placeholder="V"
                      value={row.row.stoppingVoltage}
                      onChange={(event) =>
                        updateRow(
                          row.row.id,
                          "stoppingVoltage",
                          event.target.value,
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footnote">
          <span>ν = c/λ；光子能量 E = hν，用 h 的公认值换算为 eV。</span>
          <span>U₀ 取光电流为零时的反向电压绝对值。</span>
        </div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            当前为示例数据。实验中使用 404.7、435.8、546.1、577.0 nm 四条汞灯
            谱线；实际测量时要用零电流法或补偿法确定每条谱线的截止电压 U₀，
            并注意暗电流、本底光和阳极反向电流的影响。
          </div>
        </div>

        {canShowResult && calc.h !== null ? (
          <div className="young-inline-result">
            <div>
              <span>普朗克常量 h</span>
              <strong>{formatNumber(calc.h / 1e-34, 3)} × 10⁻³⁴ J·s</strong>
            </div>
            <div>
              <span>逸出功 W</span>
              <strong>{formatNumber(calc.workFunctionEv, 3)} eV</strong>
            </div>
            <div>
              <span>与公认值偏差</span>
              <strong>{formatNumber(calc.hErrorPercent, 3)}%</strong>
            </div>
          </div>
        ) : (
          <div className="callout" style={{ marginTop: 16 }}>
            <AlertTriangle size={16} />
            <div>
              还缺少数据：需要 4 条谱线的波长和截止电压，才能拟合 h。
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
            由 U₀–ν 线性回归的斜率求 h、截距求逸出功，并计算拟合不确定度与百分误差。
          </p>
        </div>

        {canShowResult && calc.h !== null && calc.workFunctionEv !== null ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">PLANCK CONSTANT / 普朗克常量</div>
                <div className="value">
                  h = ({formatNumber(calc.h / 1e-34, 3)} ±{" "}
                  {formatNumber((calc.hExpanded ?? 0) / 1e-34, 3)}) × 10⁻³⁴
                  <small> J·s</small>
                </div>
                <p className="sub">
                  扩展不确定度 U（k = 2）· 与公认值偏差{" "}
                  {formatNumber(calc.hErrorPercent, 3)}% · 逸出功{" "}
                  {formatNumber(calc.workFunctionEv, 3)} eV
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>拟合斜率 k</span>
                  <strong>
                    {formatNumber(
                      calc.slope === null ? null : calc.slope * 1e15,
                      4,
                    )}
                  </strong>
                  <small>10⁻¹⁵ V·s</small>
                </div>
                <div className="metric">
                  <span>纵轴截距 b</span>
                  <strong>{formatNumber(calc.intercept, 4)}</strong>
                  <small>V</small>
                </div>
                <div className="metric">
                  <span>决定系数 R²</span>
                  <strong>{calc.r2?.toFixed(5)}</strong>
                  <small>线性拟合</small>
                </div>
                <div className="metric">
                  <span>截止频率 ν₀</span>
                  <strong>
                    {formatNumber(calc.cutoffFrequencyThz, 3)}
                  </strong>
                  <small>10¹⁴ Hz</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <PhotoelectricChart calc={calc} />
              <div className="uncertainty-card">
                <h3>不确定度与逸出功</h3>
                <p>
                  以线性回归斜率的标准误传播 h 的不确定度；纵轴截距给出阴极材料
                  的逸出功 W。
                </p>
                <table className="uncertainty-table">
                  <thead>
                    <tr>
                      <th>项目</th>
                      <th>结果</th>
                      <th>说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>斜率标准误</td>
                      <td>
                        {formatNumber(
                          calc.slopeSe === null ? null : calc.slopeSe * 1e15,
                          3,
                        )}{" "}
                        × 10⁻¹⁵ V·s
                      </td>
                      <td>线性回归</td>
                    </tr>
                    <tr>
                      <td>h 的标准不确定度</td>
                      <td>
                        {formatNumber(
                          calc.hU === null ? null : calc.hU / 1e-34,
                          3,
                        )}{" "}
                        × 10⁻³⁴ J·s
                      </td>
                      <td>u(h)</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>扩展不确定度</strong>
                      </td>
                      <td>
                        <strong>
                          {formatNumber(
                            calc.hExpanded === null
                              ? null
                              : calc.hExpanded / 1e-34,
                            3,
                          )}{" "}
                          × 10⁻³⁴ J·s
                        </strong>
                      </td>
                      <td>
                        U（k = 2），相对{" "}
                        {formatNumber(calc.hRelative, 3)}%
                      </td>
                    </tr>
                    <tr>
                      <td>逸出功 W</td>
                      <td>
                        <strong>{formatNumber(calc.workFunctionEv, 3)} eV</strong>
                      </td>
                      <td>由截距 −W/e</td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  最终结果：h = ({formatNumber(calc.h / 1e-34, 3)} ±{" "}
                  {formatNumber((calc.hExpanded ?? 0) / 1e-34, 3)}) × 10⁻³⁴
                  J·s。
                  <br />
                  截止频率 ν₀ ≈ {formatNumber(calc.cutoffFrequencyThz, 3)} ×
                  10¹⁴ Hz，对应截止波长约{" "}
                  {formatNumber(calc.cutoffWavelengthNm, 1)} nm。
                </div>
              </div>
            </div>

            <details className="fit-detail" open>
              <summary>查看逐条谱线明细</summary>
              <div className="table-wrap">
                <table
                  className="data-table compact"
                  style={{ minWidth: 600, marginTop: 10 }}
                >
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>λ / nm</th>
                      <th>ν / (10¹⁴ Hz)</th>
                      <th>U₀ / V</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.rows.map((row, index) => (
                      <tr key={row.row.id}>
                        <td>{index + 1}</td>
                        <td>{formatNumber(row.wavelengthNm, 1)}</td>
                        <td>{formatNumber(row.frequencyThz, 4)}</td>
                        <td>{formatNumber(row.stoppingVoltage, 3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              对 U₀–ν 作最小二乘拟合，斜率 k ={" "}
              <strong>
                {formatNumber(
                  calc.slope === null ? null : calc.slope * 1e15,
                  4,
                )}{" "}
                × 10⁻¹⁵ V·s
              </strong>
              ，截距 b = <strong>{formatNumber(calc.intercept, 4)} V</strong>。
              由 h = e k 得 h ≈{" "}
              <strong>{formatNumber(calc.h / 1e-34, 3)} × 10⁻³⁴ J·s</strong>；
              由 W = −e b 得逸出功 W ≈{" "}
              <strong>{formatNumber(calc.workFunctionEv, 3)} eV</strong>。
              该结果验证了 U₀ 与 ν 的线性关系。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                需要 4 条谱线的波长和截止电压，才能完成线性拟合与不确定度分析。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>暗电流与本底电流</strong>
            <p>
              光电管未受光时仍有热电子发射和漏电，周围杂散光也会产生本底电流。
              可用零电流法或补偿法确定截止电压，并注意遮挡光源和预热。
            </p>
          </div>
          <div className="reason-item">
            <strong>阳极反向电流</strong>
            <p>
              阳极被溅射上光阴极材料后会发射光电子，形成反向电流，使实测 I–U
              曲线偏离理想曲线。应调整光路，避免光直接照到阳极。
            </p>
          </div>
          <div className="reason-item">
            <strong>截止电压的判断</strong>
            <p>
              电流刚好为零的位置不易判断，读数会受微电流放大器分辨力影响。
              可用交点法、拐点法或补偿法交叉检查，并保持测量条件稳定。
            </p>
          </div>
          <div className="reason-item">
            <strong>波长与拟合</strong>
            <p>
              滤光片的透射波长要准确，谱线不能混用；U₀–ν 拟合应用全部四条谱线，
              并从斜率标准误评估 h 的不确定度。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            <strong>操作提示：</strong>实验前预热汞灯和微电流放大器，校准零点与满度；
            调光路使汞灯成像在光电管阴极上，避免阳极受光。测 U₀ 时用零电流法或
            补偿法，并在每条谱线下重复确认。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>光电效应有哪些实验规律？</summary>
            <div className="question-answer">
              存在截止频率（红限），频率低于它时不发生光电效应；光电子最大初动能
              随入射光频率线性增大，与光强无关；光强只影响光电流大小；光电效应
              几乎是瞬时的。
            </div>
          </details>
          <details className="question-item">
            <summary>什么是截止频率、截止电压和光电管伏安特性曲线？</summary>
            <div className="question-answer">
              截止频率 ν₀ 是能产生光电效应的最低频率，满足 hν₀ = W；截止电压 U₀
              是使光电流降为零的反向电压，满足 eU₀ = ½mv<sub>m</sub>²。伏安特性
              曲线是光电流 I 随 A、K 间电压 U 变化的曲线。
            </div>
          </details>
          <details className="question-item">
            <summary>什么是暗电流？如何测量？</summary>
            <div className="question-answer">
              暗电流是光电管未受光照时，由热电子发射、管壳漏电等形成的电流。
              测量时遮挡光源，在 −2～0 V 间改变电压，用微电流放大器逐点读取电流。
            </div>
          </details>
          <details className="question-item">
            <summary>真空光电管的 I–U 特性曲线包含哪些电流？</summary>
            <div className="question-answer">
              包括阴极光电子流、暗电流、杂散光产生的本底电流，以及阳极受光产生的
              反向电流。实测曲线是这些电流的综合结果，因此截止电压需要用交点法、
              拐点法或补偿法确定。
            </div>
          </details>
          <details className="question-item">
            <summary>如何确定截止电压 U₀？</summary>
            <div className="question-answer">
              常用零电流法：逐渐增大反向电压，使光电流恰好为零，此时的电压作为
              U₀；也可用补偿法扣除暗电流和本底电流，或用交点法/拐点法处理实测
              I–U 曲线。具体方法取决于光电管的特性。
            </div>
          </details>
          <details className="question-item">
            <summary>U₀–ν 曲线与纵轴交点是什么物理量？如何求逸出功 W？</summary>
            <div className="question-answer">
              由 U₀ = (h/e)ν − W/e，纵轴截距 b = −W/e。因此逸出功
              W = −e b；若 b 用伏特、W 用电子伏，则 W(eV) = −b(V)。
            </div>
          </details>
          <details className="question-item">
            <summary>本实验误差的主要原因有哪些？</summary>
            <div className="question-answer">
              暗电流、本底电流和阳极反向电流；截止电压判断不准；滤光片波长误差；
              光路未调好；微电流放大器零点漂移；谱线不纯；以及 U₀–ν 线性拟合的
              统计误差。应通过预热、校准、遮挡杂光、重复测量和线性拟合减小。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
