"use client";

import {
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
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
  BLANK_SPECTROMETER_APEX_ROWS,
  BLANK_SPECTROMETER_DEVIATION_ROWS,
  calcSpectrometer,
  createDefaultSpectrometerPayload,
  normalizeSpectrometerPayload,
  type SpectrometerPayload,
  type SpectrometerResult,
  type SpectrometerRow,
} from "@/lib/spectrometer";
import { formatNumber } from "@/lib/hall";

type Props = {
  initialPayload: SpectrometerPayload;
};

const DRAFT_KEY_PREFIX = "gewu:spectrometer:draft:v1";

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

function SpectrometerChart({ calc }: { calc: SpectrometerResult }) {
  const points = calc.nRows
    .map((value, index) => ({ index, value }))
    .filter((point): point is { index: number; value: number } => point.value !== null);
  if (points.length === 0 || calc.n === null) return null;

  const width = 660;
  const height = 292;
  const pad = { left: 64, right: 24, top: 26, bottom: 45 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const values = points.map((point) => point.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const yMin = Math.floor((minValue - 0.003) * 1000) / 1000;
  const yMax = Math.ceil((maxValue + 0.003) * 1000) / 1000;
  const y = (value: number) =>
    pad.top + innerH - ((value - yMin) / (yMax - yMin)) * innerH;
  const step = innerW / points.length;
  const barWidth = Math.min(48, step * 0.42);
  const yTicks = Array.from(
    { length: 5 },
    (_, index) => yMin + ((yMax - yMin) / 4) * index,
  );
  const meanY = calc.nMean !== null ? y(calc.nMean) : null;

  return (
    <div className="chart-card">
      <div className="chart-head">
        <div>
          <h3>逐次折射率 n<sub>i</sub></h3>
          <span>5 MEASUREMENTS · SAME SPECTRAL LINE</span>
        </div>
        <span>n = {formatNumber(calc.n, 4)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`五次测量的玻璃折射率柱状图，最终折射率 ${formatNumber(calc.n, 4)}`}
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
              {tick.toFixed(3)}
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
          const top = y(point.value);
          return (
            <g key={point.index}>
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
                {point.value.toFixed(4)}
              </text>
              <text
                x={cx}
                y={height - 23}
                textAnchor="middle"
                fill="#657570"
                fontSize="10"
                fontFamily="Cascadia Code, Consolas, monospace"
              >
                {point.index + 1}
              </text>
            </g>
          );
        })}

        {meanY !== null ? (
          <line
            x1={pad.left}
            y1={meanY}
            x2={pad.left + innerW}
            y2={meanY}
            stroke="#ce8424"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
        ) : null}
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
          x="14"
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fill="#657570"
          fontSize="11"
          transform={`rotate(-90 14 ${pad.top + innerH / 2})`}
        >
          n
        </text>
      </svg>
      <p className="chart-caption">
        逐次 n<sub>i</sub> 由对应的 A<sub>i</sub>、δ<sub>i</sub> 计算，
        最终结果由平均顶角和平均最小偏向角代入公式得到。
      </p>
    </div>
  );
}

export function SpectrometerWorkbench({ initialPayload }: Props) {
  const [apexRows, setApexRows] = useState<SpectrometerRow[]>(
    initialPayload.apexRows,
  );
  const [deviationRows, setDeviationRows] = useState<SpectrometerRow[]>(
    initialPayload.deviationRows,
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
        const draftPayload = normalizeSpectrometerPayload(draft.payload);
        if (draftPayload) {
          setApexRows(draftPayload.apexRows);
          setDeviationRows(draftPayload.deviationRows);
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
          payload: { version: 1, apexRows, deviationRows },
        }),
      );
    } catch {
      // Local storage may be disabled; the server save still works.
    }
  }, [apexRows, deviationRows, dirty, hydrated, ownDraftKey]);

  const calc = useMemo(
    () =>
      calcSpectrometer({
        version: 1,
        apexRows,
        deviationRows,
      }),
    [apexRows, deviationRows],
  );
  const canShowResult =
    calc.complete &&
    calc.n !== null &&
    calc.uN !== null &&
    calc.expandedUN !== null &&
    calc.apex.mean !== null &&
    calc.deviation.mean !== null;

  function markDirty() {
    setDirty(true);
    setFeedback(null);
  }

  function updateRow(
    setter: Dispatch<SetStateAction<SpectrometerRow[]>>,
    id: string,
    field: keyof SpectrometerRow,
    value: string,
  ) {
    setter((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    markDirty();
  }

  function loadSample() {
    const sample = createDefaultSpectrometerPayload();
    setApexRows(sample.apexRows);
    setDeviationRows(sample.deviationRows);
    markDirty();
  }

  function clearData() {
    setApexRows(BLANK_SPECTROMETER_APEX_ROWS.map((row) => ({ ...row })));
    setDeviationRows(
      BLANK_SPECTROMETER_DEVIATION_ROWS.map((row) => ({ ...row })),
    );
    markDirty();
  }

  const angleTable = (
    rows: SpectrometerRow[],
    results: SpectrometerResult["apex"]["rows"],
    setter: Dispatch<SetStateAction<SpectrometerRow[]>>,
    kind: "apex" | "deviation",
  ) => (
    <div className="table-wrap">
      <table className="data-table compact spectrometer-table">
        <thead>
          <tr>
            <th>#</th>
            <th>α₁ / °</th>
            <th>β₁ / °</th>
            <th>α₂ / °</th>
            <th>β₂ / °</th>
            <th>转过的角 / °</th>
            <th>{kind === "apex" ? "A / °" : "δm / °"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const result = results[index];
            return (
              <tr key={row.id}>
                <td className="row-index">
                  {String(index + 1).padStart(2, "0")}
                </td>
                {(["alpha1", "beta1", "alpha2", "beta2"] as const).map(
                  (field, fieldIndex) => (
                    <td key={field}>
                      <input
                        aria-label={`${kind === "apex" ? "顶角" : "偏向角"}第 ${index + 1} 行第 ${fieldIndex + 1} 个游标读数`}
                        className="cell-input"
                        inputMode="decimal"
                        placeholder={fieldIndex < 2 ? "120.00" : "240.00"}
                        value={row[field]}
                        onChange={(event) =>
                          updateRow(setter, row.id, field, event.target.value)
                        }
                      />
                    </td>
                  ),
                )}
                <td className="computed">
                  {result?.turningAngle === null ||
                  result?.turningAngle === undefined
                    ? "—"
                    : formatNumber(result.turningAngle, 3)}
                </td>
                <td className="computed">
                  {result?.value === null || result?.value === undefined
                    ? "—"
                    : formatNumber(result.value, 3)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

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
            用两个游标的读数差求顶角和最小偏向角，再代入最小偏向角公式计算玻璃折射率。
          </p>
        </div>

        <div className="constants-bar">
          <div className="constant-item">
            <span>分光计读数分辨力</span>
            <strong>1′</strong>
          </div>
          <div className="constant-item">
            <span>顶角 A 参考值</span>
            <strong>约 60°</strong>
          </div>
          <div className="constant-item">
            <span>每组测量次数</span>
            <strong>5 次</strong>
          </div>
          <div className="constant-item">
            <span>光源</span>
            <strong>单色光</strong>
          </div>
          <div className="constant-item">
            <span>空气折射率</span>
            <strong>n₀ ≈ 1</strong>
          </div>
        </div>

        <div className="formula-ref-grid">
          <div className="formula-ref">
            <div className="label">反射法测顶角</div>
            <Formula tex={"A = \\dfrac{\\varphi}{2}"} />
            <p>φ 为望远镜从 AB 面反射像转到 AC 面反射像的角。</p>
          </div>
          <div className="formula-ref">
            <div className="label">最小偏向角</div>
            <Formula tex={"\\delta_m = \\dfrac{|\\Delta\\alpha|+|\\Delta\\beta|}{2}"} />
            <p>两个游标分别读数再取平均，可减小刻度偏心。</p>
          </div>
          <div className="formula-ref">
            <div className="label">玻璃折射率</div>
            <Formula tex={"n = \\dfrac{\\sin\\left[(A+\\delta_m)/2\\right]}{\\sin(A/2)}"} />
            <p>在最小偏向角条件下，入射光与出射光对称。</p>
          </div>
        </div>

        <div className="workbench-toolbar">
          <div className="toolbar-title">
            顶角 A 的测量
            <span>反射法 · AB 面与 AC 面</span>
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
        {angleTable(apexRows, calc.apex.rows, setApexRows, "apex")}
        <div className="table-footnote">
          <span>φ = (|Δα| + |Δβ|) / 2，A = φ / 2；按圆周角处理跨 360° 的读数。</span>
          <span>角度支持 120.00 或 120°30′ 这样的写法。</span>
        </div>

        <div className="workbench-toolbar" style={{ marginTop: 20 }}>
          <div className="toolbar-title">
            最小偏向角 δm 的测量
            <span>同一谱线 · 望远镜跟踪谱线折回点</span>
          </div>
        </div>
        {angleTable(
          deviationRows,
          calc.deviation.rows,
          setDeviationRows,
          "deviation",
        )}
        <div className="table-footnote">
          <span>δm = (|α₂−α₁| + |β₂−β₁|) / 2，读数应取同一游标盘的对应方向。</span>
          <span>平均偏向角 δ̄m = {formatNumber(calc.deviation.mean, 3)}°。</span>
        </div>

        <div className="callout teal" style={{ marginTop: 16 }}>
          <Info size={16} />
          <div>
            当前为示例数据。测顶角时，α₁、β₁ 为 AB 面反射像读数，α₂、β₂ 为 AC
            面反射像读数；测最小偏向角时，α₁、β₁ 为谱线折回位置读数，α₂、β₂
            为直射光位置读数。跨过 360° 时程序按圆周角自动取小差。
          </div>
        </div>

        {canShowResult && calc.n !== null ? (
          <div className="young-inline-result">
            <div>
              <span>当前折射率</span>
              <strong>n ≈ {formatNumber(calc.n, 4)}</strong>
            </div>
            <div>
              <span>顶角 A</span>
              <strong>{formatNumber(calc.apex.mean, 3)}°</strong>
            </div>
            <div>
              <span>最小偏向角 δm</span>
              <strong>{formatNumber(calc.deviation.mean, 3)}°</strong>
            </div>
          </div>
        ) : (
          <div className="callout" style={{ marginTop: 16 }}>
            <AlertTriangle size={16} />
            <div>
              还缺少数据：需要 5 组完整的顶角读数和 5 组完整的最小偏向角读数，
              才能计算折射率。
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
            以五次顶角、五次最小偏向角的平均值代入，并按偏导数传播角度测量的
            A 类不确定度。
          </p>
        </div>

        {canShowResult &&
        calc.n !== null &&
        calc.expandedUN !== null &&
        calc.uN !== null &&
        calc.apex.mean !== null &&
        calc.deviation.mean !== null ? (
          <>
            <div className="analysis-summary">
              <div className="result-hero">
                <div className="label">REFRACTIVE INDEX / 玻璃折射率</div>
                <div className="value">
                  n = ({formatNumber(calc.n, 4)} ±{" "}
                  {formatNumber(calc.expandedUN, 4)})
                </div>
                <p className="sub">
                  扩展不确定度 U（k = 2）· λ 对应同一谱线 ·
                  A = {formatNumber(calc.apex.mean, 3)}°，δm ={" "}
                  {formatNumber(calc.deviation.mean, 3)}°
                </p>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <span>顶角 A</span>
                  <strong>{formatNumber(calc.apex.mean, 3)}</strong>
                  <small>°</small>
                </div>
                <div className="metric">
                  <span>最小偏向角 δm</span>
                  <strong>{formatNumber(calc.deviation.mean, 3)}</strong>
                  <small>°</small>
                </div>
                <div className="metric">
                  <span>标准不确定度 u(n)</span>
                  <strong>{formatNumber(calc.uN, 5)}</strong>
                  <small>—</small>
                </div>
                <div className="metric">
                  <span>相对扩展不确定度</span>
                  <strong>{formatNumber(calc.relativeU, 3)}</strong>
                  <small>%</small>
                </div>
              </div>
            </div>

            <div className="analysis-grid">
              <SpectrometerChart calc={calc} />
              <div className="uncertainty-card">
                <h3>不确定度预算</h3>
                <p>
                  以五次测量平均值的标准差作为 A 类不确定度，再按 n 对 A、δm
                  的偏导数传播。
                </p>
                <table className="uncertainty-table">
                  <thead>
                    <tr>
                      <th>来源</th>
                      <th>标准不确定度</th>
                      <th>对 n 的相对贡献</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>顶角 A</td>
                      <td>u(A) = {formatNumber(calc.apex.uA, 4)}°</td>
                      <td>
                        {formatNumber(
                          calc.n && calc.contributionA
                            ? (calc.contributionA / calc.n) * 100
                            : null,
                          3,
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>最小偏向角 δm</td>
                      <td>u(δm) = {formatNumber(calc.deviation.uA, 4)}°</td>
                      <td>
                        {formatNumber(
                          calc.n && calc.contributionD
                            ? (calc.contributionD / calc.n) * 100
                            : null,
                          3,
                        )}
                        %
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <strong>合成</strong>
                      </td>
                      <td>
                        <strong>
                          u(n) = {formatNumber(calc.uN, 5)}
                        </strong>
                      </td>
                      <td>
                        <strong>
                          {formatNumber(
                            calc.n ? (calc.uN / calc.n) * 100 : null,
                            3,
                          )}
                          %
                        </strong>
                      </td>
                    </tr>
                    <tr>
                      <td>扩展（k=2）</td>
                      <td>U = {formatNumber(calc.expandedUN, 4)}</td>
                      <td>{formatNumber(calc.relativeU, 3)}%</td>
                    </tr>
                  </tbody>
                </table>
                <div className="analysis-note">
                  最终结果：n = ({formatNumber(calc.n, 4)} ±{" "}
                  {formatNumber(calc.expandedUN, 4)})。
                  <br />
                  只计入五次测量列的 A 类分量；分光计读数分辨力对应的 B 类分量未单独合成。
                </div>
              </div>
            </div>

            <details className="fit-detail" open>
              <summary>查看逐次 A、δm 与 n</summary>
              <div className="table-wrap">
                <table
                  className="data-table compact"
                  style={{ minWidth: 560, marginTop: 10 }}
                >
                  <thead>
                    <tr>
                      <th>测量</th>
                      <th>A<sub>i</sub> / °</th>
                      <th>δ<sub>i</sub> / °</th>
                      <th>n<sub>i</sub></th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.nRows.map((value, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{formatNumber(calc.apex.rows[index].value, 3)}</td>
                        <td>{formatNumber(calc.deviation.rows[index].value, 3)}</td>
                        <td className="computed">
                          {formatNumber(value, 4)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <p className="prose" style={{ marginTop: 18 }}>
              由五组数据得平均顶角 A ={" "}
              <strong>{formatNumber(calc.apex.mean, 3)}°</strong>，平均最小偏向角
              δ<sub>m</sub> = <strong>{formatNumber(calc.deviation.mean, 3)}°</strong>。
              代入 n = sin[(A + δ<sub>m</sub>)/2] / sin(A/2)，得
              n ≈ <strong>{formatNumber(calc.n, 4)}</strong>；五次逐次 n<sub>i</sub>
              的平均值为 {formatNumber(calc.nMean, 4)}，两者一致，说明逐次测量结果稳定。
            </p>
          </>
        ) : (
          <div className="empty-analysis">
            <div>
              <strong>还差一点数据</strong>
              <p>
                需要 5 组完整的顶角读数和 5 组完整的最小偏向角读数，才能生成折射率
                与不确定度。补全上方表格后，这里会自动更新。
              </p>
            </div>
          </div>
        )}

        <h3 className="prose-subtitle" style={{ marginTop: 28 }}>
          主要误差来源与改进
        </h3>
        <div className="reason-grid">
          <div className="reason-item">
            <strong>分光计的调整</strong>
            <p>
              载物台不水平、望远镜与平行光管光轴不共线或不垂直于中心轴，都会使
              角度读数产生系统偏差。实验前应按实验 2-27 的方法仔细调整并检查。
            </p>
          </div>
          <div className="reason-item">
            <strong>最小偏向角的判断</strong>
            <p>
              谱线在折回点附近移动很慢，位置判断不准确会直接影响 δm。应轻轻转动
              载物台，反复观察谱线折回，锁定载物台后再读数。
            </p>
          </div>
          <div className="reason-item">
            <strong>顶角反射法读数</strong>
            <p>
              AB 面与 AC 面的反射像都要与竖直叉丝对齐。若游标盘存在偏心，单用一个
              游标会带来误差；应同时读两个游标并取平均。
            </p>
          </div>
          <div className="reason-item">
            <strong>三棱镜与光源</strong>
            <p>
              棱镜表面有灰尘、划痕或放置不正，会使谱线模糊、偏向角判断困难。
              应保持棱镜清洁，使用同一条谱线完成整组测量，并避免环境杂光。
            </p>
          </div>
        </div>

        <div className="callout">
          <Lightbulb size={16} />
          <div>
            <strong>操作提示：</strong>寻找最小偏向角时，先让望远镜跟踪某一条谱线，
            缓慢转动载物台；当谱线到达某一位置后不再继续移动、随后折回，这个折回点
            就是最小偏向角位置。此时锁住载物台，再让叉丝对准谱线读数。
          </div>
        </div>

        <h3 className="prose-subtitle">思考题 · 自检</h3>
        <div className="question-list">
          <details className="question-item">
            <summary>为什么最小偏向角时光线对称地通过三棱镜？</summary>
            <div className="question-answer">
              偏向角 δ = i + i′ − A。对入射角 i 求导并令 dδ/di = 0，可得 i = i′、
              r = r′。此时 r = r′ = A/2，光路关于棱镜顶角平分线对称，偏向角取极小值。
              根据对称性可直接得到 δm = 2i − A，进而 n = sin[(A+δm)/2]/sin(A/2)。
            </div>
          </details>
          <details className="question-item">
            <summary>反射法测顶角时，为什么 A = φ/2？</summary>
            <div className="question-answer">
              三棱镜两折射面的法线夹角为 180° − A。用望远镜分别接收两个面的反射像时，
              望远镜转过的角度 φ 是两法线夹角的外角，等于 2A。因此 A = φ/2。
            </div>
          </details>
          <details className="question-item">
            <summary>分光计为什么要读两个游标？</summary>
            <div className="question-answer">
              两个游标相隔 180°，用于抵消刻度盘的偏心误差。每次读数同时记下 α、β，
              最后对两个游标的角差取平均，可以减小由刻度盘中心和转轴不重合带来的
              系统误差。
            </div>
          </details>
          <details className="question-item">
            <summary>为什么最小偏向角法能测折射率？复色光会怎样？</summary>
            <div className="question-answer">
              在最小偏向角条件下，入射和出射光路对称，A、δm 与 n 之间有确定关系。
              复色光中不同波长的光折射率不同，最小偏向角也不同，因此会看到彩色谱线；
              测量时必须选定同一条谱线，并记录其波长。
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
