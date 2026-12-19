import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  Sigma,
  Table2,
  Timer,
} from "lucide-react";

export default function HomePage() {
  return (
    <>
      <section className="home-hero">
        <div className="shell">
          <div className="hero-grid">
            <div>
              <div className="eyebrow">University Physics · Lab Notebook</div>
              <h1 className="hero-title">
                把每一次测量，
                <br />
                <span className="accent">算清楚</span>。
              </h1>
              <p className="hero-lede">
                一个为大学物理实验准备的学习与计算工作台。读原理、理步骤、填数据、
                做拟合——从原始读数到带不确定度的最终结果，都在同一页完成。
              </p>
              <div className="hero-actions">
                <Link className="button" href="/experiments/hall-effect">
                  开始霍尔效应实验
                  <ArrowRight size={16} />
                </Link>
                <Link className="button button-secondary" href="#capabilities">
                  看看能做什么
                </Link>
              </div>
              <div className="hero-stats">
                <div className="hero-stat">
                  <strong>08</strong>
                  <span>个实验已上线</span>
                </div>
                <div className="hero-stat">
                  <strong>71</strong>
                  <span>组可录入实验数据</span>
                </div>
                <div className="hero-stat">
                  <strong>4</strong>
                  <span>步完成误差分析</span>
                </div>
                <div className="hero-stat">
                  <strong>∞</strong>
                  <span>次可重算的记录</span>
                </div>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="hero-orbit" />
              <div className="float-chip one">
                <span className="dot" />
                最小二乘拟合就绪
              </div>
              <div className="float-chip two">R² 由数据实时更新</div>
              <div className="lab-note">
                <div className="note-head">
                  <span>LAB NOTE / 02-22</span>
                  <span>HALL EFFECT</span>
                </div>
                <div className="note-formula">
                  V<sub>H</sub> = <em>K</em>
                  <sub>H</sub> · I<sub>S</sub> · B
                </div>
                <div className="note-chart">
                  <svg viewBox="0 0 300 104" preserveAspectRatio="none">
                    <polyline
                      points="12,90 58,78 104,66 150,53 196,40 242,27 288,13"
                      fill="none"
                      stroke="#0d5c54"
                      strokeWidth="2"
                    />
                    {[
                      [12, 90],
                      [58, 78],
                      [104, 66],
                      [150, 53],
                      [196, 40],
                      [242, 27],
                      [288, 13],
                    ].map(([x, y]) => (
                      <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#ce8424" />
                    ))}
                  </svg>
                </div>
                <div className="note-rows">
                  <div>
                    SLOPE
                    <b>0.278 V/T</b>
                  </div>
                  <div>
                    K<sub>H</sub>
                    <b>92.7</b>
                  </div>
                  <div>
                    R²
                    <b>0.999</b>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="feature-strip" style={{ marginTop: 38 }}>
            <div className="feature-item">
              <span className="feature-icon">
                <BookOpen size={18} strokeWidth={1.7} />
              </span>
              <div>
                <strong>讲义与步骤，一页读全</strong>
                <p>原理、器材、操作要点与常见误差来源，不用来回翻 PDF。</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">
                <Table2 size={18} strokeWidth={1.7} />
              </span>
              <div>
                <strong>表格输入，自动计算</strong>
                <p>改一个读数，磁场、弹性模量、折射率与拟合结果同步更新。</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">
                <ChartNoAxesCombined size={18} strokeWidth={1.7} />
              </span>
              <div>
                <strong>误差分析，不只给答案</strong>
                <p>同时给出拟合线、残差、标准误与扩展不确定度。</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="experiments">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Experiment Library</div>
              <h2>八个实验，一套方法</h2>
            </div>
            <p>
              每个实验都按同一套结构展开：介绍 → 步骤 → 计算 → 误差分析。
              新的实验会循序渐进地补进来。
            </p>
          </div>

          <div className="experiment-grid">
            <Link className="experiment-card featured" href="/experiments/hall-effect">
              <div className="experiment-art" aria-hidden="true">
                <svg viewBox="0 0 620 420">
                  <defs>
                    <pattern id="home-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,.055)" strokeWidth="1" />
                    </pattern>
                    <marker id="home-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#e2a54a" />
                    </marker>
                  </defs>
                  <rect width="620" height="420" fill="url(#home-grid)" />
                  <circle cx="470" cy="210" r="150" fill="none" stroke="rgba(255,255,255,.08)" />
                  <circle cx="470" cy="210" r="105" fill="none" stroke="rgba(255,255,255,.06)" />
                  <rect x="380" y="165" width="180" height="95" rx="8" fill="rgba(13,92,84,.55)" stroke="rgba(226,165,74,.55)" />
                  {[410, 470, 530].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="310"
                      x2={x}
                      y2="120"
                      stroke="#e2a54a"
                      strokeWidth="1.4"
                      strokeDasharray="6 5"
                      markerEnd="url(#home-arrow)"
                    />
                  ))}
                  <line x1="330" y1="212" x2="580" y2="212" stroke="rgba(255,255,255,.7)" strokeWidth="1.4" markerEnd="url(#home-arrow)" />
                  <text x="330" y="201" fill="rgba(255,255,255,.7)" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
                    I
                    <tspan fontSize="8" dy="2">S</tspan>
                  </text>
                  <text x="548" y="133" fill="#e2a54a" fontSize="14" fontFamily="Cascadia Code, Consolas, monospace">
                    B
                  </text>
                </svg>
              </div>
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 2-22 · 电磁学</span>
                  <span className="experiment-index">01 / AVAILABLE</span>
                </div>
                <h3>霍尔效应测磁场</h3>
                <p>
                  用四组换向读数消除副效应，从 V<sub>H</sub>–B 直线出发，
                  求霍尔系数、载流子浓度，并把不确定度讲明白。
                </p>
                <div className="card-meta">
                  <span>
                    <Timer size={13} /> 约 90 分钟
                  </span>
                  <span>
                    <Table2 size={13} /> 9 组数据
                  </span>
                  <span>
                    <Sigma size={13} /> 最小二乘 + 误差分析
                  </span>
                </div>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>

            <Link className="experiment-card" href="/experiments/youngs-modulus">
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 2-2 · 力学</span>
                  <span className="experiment-index">02 / AVAILABLE</span>
                </div>
                <h3>杨氏模量</h3>
                <p>
                  光杠杆把微小伸长量放大成标尺读数差，再用逐差法从 8 组数据中
                  求出金属丝的弹性模量。
                </p>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>

            <Link className="experiment-card" href="/experiments/newtons-rings">
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 2-31 · 光学</span>
                  <span className="experiment-index">03 / AVAILABLE</span>
                </div>
                <h3>牛顿环实验</h3>
                <p>
                  等厚干涉的同心圆环里，藏着平凸透镜的曲率半径。测量 5 对暗环，
                  用平方差法消去绝对级次。
                </p>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>

            <Link className="experiment-card" href="/experiments/spectrometer">
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 2-28 · 光学</span>
                  <span className="experiment-index">04 / AVAILABLE</span>
                </div>
                <h3>分光计测玻璃折射率</h3>
                <p>
                  调整分光计、测三棱镜顶角，再追踪最小偏向角处的谱线折回点，
                  从角度中求出玻璃折射率。
                </p>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>

            <Link className="experiment-card" href="/experiments/rotating-liquid">
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 3-14 · 综合</span>
                  <span className="experiment-index">05 / AVAILABLE</span>
                </div>
                <h3>旋转液体测重力加速度</h3>
                <p>
                  旋转液面形成抛物面。用高度差和激光斜率两种方法测 g，
                  再对 tanθ–n² 作线性拟合。
                </p>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>

            <Link className="experiment-card" href="/experiments/oscilloscope">
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 2-20 · 电子学</span>
                  <span className="experiment-index">06 / AVAILABLE</span>
                </div>
                <h3>示波器的基础测量</h3>
                <p>
                  用屏幕格数测电压和时间，用双踪与 X-Y 模式观察李萨如图形，
                  从切点里读出频率。
                </p>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>

            <Link className="experiment-card" href="/experiments/grating">
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 2-29 · 光学</span>
                  <span className="experiment-index">07 / AVAILABLE</span>
                </div>
                <h3>光栅常数的测定</h3>
                <p>
                  用分光计测左右一级衍射谱线的衍射角，从 d sinφ = kλ
                  求出光栅常数和刻线密度。
                </p>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>

            <Link className="experiment-card" href="/experiments/photoelectric">
              <div className="experiment-content">
                <div className="card-topline">
                  <span className="tag">实验 3-8 · 近代物理</span>
                  <span className="experiment-index">08 / AVAILABLE</span>
                </div>
                <h3>光电效应测普朗克常量</h3>
                <p>
                  测四条汞灯谱线的截止电压，作 U₀–ν 直线，从斜率和截距求
                  h 与逸出功。
                </p>
                <span className="card-link">
                  进入实验工作台 <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="section" id="capabilities" style={{ paddingTop: 12 }}>
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Inside the Workbench</div>
              <h2>不是一张计算器，<br />是一份可交互的实验报告</h2>
            </div>
            <p>
              公式、数据、图形和文字结论相互联动。你改一次测量，
              后面的分析会跟着一起变。
            </p>
          </div>
          <div className="capability-grid">
            <div className="capability-card">
              <div className="capability-number">01</div>
              <h3>公式与常量已就位</h3>
              <p>
                亥姆霍兹线圈常数、霍尔元件厚度、光杠杆参数等直接参与计算，
                避免手算时代入错误。每条公式都标注符号与单位。
              </p>
            </div>
            <div className="capability-card">
              <div className="capability-number">02</div>
              <h3>数据表就是工作区</h3>
              <p>
                从霍尔效应的换向电压到分光计的双游标读数，每张表格都即时重算；
                支持示例数据与浏览器本地草稿。
              </p>
            </div>
            <div className="capability-card">
              <div className="capability-number">03</div>
              <h3>把结论写完整</h3>
              <p>
                最小二乘拟合、R²、斜率标准误、K<sub>H</sub> 与 n 的扩展不确定度、
                误差来源和思考题提示，都在第四段集中呈现。
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="shell">
        <div className="cta-band">
          <div>
            <h2>打开就能算，数据留在本机。</h2>
            <p>纯静态网站，无需登录；修改会自动保存在当前浏览器，换设备不会同步。</p>
          </div>
          <Link className="button" href="/experiments/hall-effect">
            进入实验工作台 <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </>
  );
}
