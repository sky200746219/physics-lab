import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { HallDiagram } from "@/components/hall-diagram";
import { HallWorkbench } from "@/components/hall-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import { createDefaultPayload, type HallPayload } from "@/lib/hall";

export const metadata: Metadata = {
  title: "霍尔效应测磁场",
  description:
    "霍尔效应测磁场实验：原理、步骤、交互式数据表、最小二乘拟合与不确定度分析。",
};

const OBJECTIVES = [
  "了解霍尔效应的物理过程，理解洛伦兹力与霍尔电场的动态平衡。",
  "掌握用霍尔元件测量磁感应强度的原理和方法。",
  "学会用换向法消除副效应，并用最小二乘法处理 V_H–B 数据。",
];

const APPARATUS = [
  "TH-H 型霍尔效应实验组合仪",
  "霍尔效应测试仪",
  "亥姆霍兹线圈",
  "数字毫伏表",
  "换向开关与连接导线",
];

const STEPS = [
  {
    title: "连线与调零",
    body:
      "检查实验仪与测试仪的连接。通电前把 I_S、I_M 调节旋钮逆时针旋到底，调节 X、Y 方向旋钮，使霍尔元件位于磁场中央；此时 V_H 显示应接近 0。",
  },
  {
    title: "设定工作电流",
    body:
      "通电后调节 I_S 为 3.00 mA，并在整个测量过程中保持不变。若仪器需要预热，先等待读数稳定。",
  },
  {
    title: "测量四组换向电压",
    body:
      "令 I_M = 0.1 A，分别切换 I_S 与 I_M 换向开关，记录 (+B,+I_S)、(+B,−I_S)、(−B,+I_S)、(−B,−I_S) 四种组合下的 V_H1–V_H4。",
  },
  {
    title: "改变励磁电流",
    body:
      "依次将 I_M 调至 0.2、0.3 … 0.9 A，重复上述四组换向测量。每次改变电流后，等读数稳定再记录。",
  },
  {
    title: "记录参数并处理数据",
    body:
      "记录线圈匝数、平均半径与霍尔元件厚度。先求四组电压的绝对值平均，再作 V_H–B 图并用最小二乘法求斜率，进而计算 K_H 与载流子浓度 n。",
  },
];

export default function HallEffectPage() {
  const initialPayload: HallPayload = createDefaultPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>霍尔效应测磁场</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 2-22 · Electromagnetism</div>
              <h1>霍尔效应测磁场</h1>
              <p className="lede">
                让磁场穿过一片半导体薄片，量出两侧的微小电压。用四组换向读数消除
                副效应，再从一条 V<sub>H</sub>–B 直线里读出霍尔系数与载流子浓度。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">基础性实验</span>
                <span className="hero-tag">电磁学</span>
                <span className="hero-tag">霍尔元件</span>
                <span className="hero-tag">最小二乘拟合</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>2-22</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>9 组 × 4 个换向读数</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>换向平均 + 最小二乘</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="shell experiment-layout">
        <aside className="experiment-sidebar">
          <div className="toc-card">
            <div className="toc-label">On this page</div>
            <nav className="toc-list" aria-label="实验页目录">
              <a href="#introduction">
                <b>01</b> 实验介绍
              </a>
              <a href="#procedure">
                <b>02</b> 实验步骤
              </a>
              <a href="#calculation">
                <b>03</b> 公式与计算
              </a>
              <a href="#analysis">
                <b>04</b> 误差分析
              </a>
            </nav>
            <div className="toc-progress">
              <div className="progress-track">
                <span />
              </div>
              <p>四段式实验工作区 · 数据可回存</p>
            </div>
          </div>

          <LocalStorageNote />
        </aside>

        <div className="experiment-main">
          <section className="content-card" id="introduction">
            <div className="section-head">
              <div>
                <div className="section-kicker">
                  <b>01</b> Introduction
                </div>
                <h2>实验介绍</h2>
              </div>
              <p className="section-note">
                霍尔效应是磁敏传感器的物理基础，也是测量磁场与判断半导体载流子类型的经典方法。
              </p>
            </div>

            <div className="prose">
              <p>
                1879 年，霍尔发现：当电流通过置于磁场中的导体或半导体时，在垂直于电流和磁场的
                方向会出现电势差。这个现象后来被称为<strong>霍尔效应</strong>。与金属相比，
                半导体的载流子浓度低，霍尔电压更明显，因此霍尔元件通常由半导体材料制成。
              </p>
              <p>
                本实验把一片长 a、宽 b、厚 d 的半导体薄片放入均匀磁场。磁场垂直于薄片表面，
                工作电流 I<sub>S</sub> 沿长度方向通过。载流子在洛伦兹力作用下向一侧偏转，
                形成横向电场；当电场力与洛伦兹力平衡时，两侧之间出现稳定的霍尔电压
                V<sub>H</sub>。
              </p>
            </div>

            <div className="objective-grid">
              {OBJECTIVES.map((objective, index) => (
                <div className="objective-item" key={objective}>
                  <span>0{index + 1}</span>
                  <p>{objective}</p>
                </div>
              ))}
            </div>

            <h3 className="prose-subtitle">实验仪器</h3>
            <div className="apparatus-line">
              {APPARATUS.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            <h3 className="prose-subtitle">实验原理</h3>
            <div className="principle-grid">
              <div className="prose">
                <p>
                  设载流子电荷量为 q、漂移速度为 v。磁场 B 垂直于运动方向时，洛伦兹力大小为
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-22-1) 洛伦兹力</div>
                  <Formula tex={"f_B = qvB"} display />
                </div>
                <p>
                  电荷在两侧积累形成横向电场 E，电场力 f<sub>E</sub> = qE = qV<sub>H</sub>/b。
                  动态平衡时 f<sub>B</sub> = f<sub>E</sub>，再结合电流与载流子浓度的关系
                  I<sub>S</sub> = qnvbd，可以得到：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-22-5) 霍尔电压</div>
                  <Formula tex={"V_H = K_H I_S B, \\qquad K_H = \\dfrac{1}{nqd}"} display />
                </div>
                <p>
                  式中的 K<sub>H</sub> 称为霍尔系数，由材料与元件尺寸决定。固定工作电流
                  I<sub>S</sub>，改变励磁电流 I<sub>M</sub> 从而改变 B，测出对应的
                  V<sub>H</sub>。若 V<sub>H</sub> 与 B 成线性关系，斜率就等于
                  K<sub>H</sub>I<sub>S</sub>，由此可求 K<sub>H</sub> 与载流子浓度 n。
                </p>
              </div>
              <HallDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                磁场由亥姆霍兹线圈产生。两个完全相同的圆形线圈正对放置，间距等于半径，
                在公共轴线中心附近形成较均匀的磁场。本实验 N = 1500 匝、R = 38.0 mm，
                线圈常数 k ≈ 0.03549 T·A⁻¹。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">亥姆霍兹线圈</div>
                <Formula tex={"B = \\dfrac{8}{5\\sqrt5}\\dfrac{\\mu_0 N}{R} I_M"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">霍尔系数</div>
                <Formula tex={"K_H = \\dfrac{b}{I_S}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">载流子浓度</div>
                <Formula tex={"n = \\dfrac{1}{K_H e d}"} />
              </div>
            </div>
          </section>

          <section className="content-card" id="procedure">
            <div className="section-head">
              <div>
                <div className="section-kicker">
                  <b>02</b> Procedure
                </div>
                <h2>实验步骤</h2>
              </div>
              <p className="section-note">
                操作的关键不是“读一个数”，而是保证每次换向只改变一个方向，并让读数稳定。
              </p>
            </div>

            <div className="step-list">
              {STEPS.map((step, index) => (
                <div className="step-item" key={step.title}>
                  <div className="step-number">{String(index + 1).padStart(2, "0")}</div>
                  <div>
                    <h4>{step.title}</h4>
                    <p>{step.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="callout">
              <Info size={16} />
              <div>
                <strong>操作提示：</strong>切换换向开关时动作要干脆，待毫伏表读数稳定后再记录；
                不要把 I<sub>S</sub> 调得过大，以免霍尔元件发热导致读数漂移。实验结束后先将
                I<sub>S</sub>、I<sub>M</sub> 调回零位再断电。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                原始记录建议保留到 0.001 mV；中间计算不要提前四舍五入。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                最终结果按不确定度决定有效数字。
              </span>
            </div>
          </section>

          <HallWorkbench initialPayload={initialPayload} />

          <div className="content-card" style={{ padding: "22px 26px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <FlaskConical size={18} style={{ color: "var(--teal)" }} />
              <div style={{ flex: 1, minWidth: 220 }}>
                <strong style={{ fontSize: 12 }}>内容依据</strong>
                <p style={{ margin: 0, color: "var(--muted)", fontSize: 10.5 }}>
                  实验 2-22「霍尔效应测磁场」，教材第 118–121 页；公式、参数与思考题已按网页交互需要重新组织。
                </p>
              </div>
              <div style={{ display: "flex", gap: 12, color: "var(--muted)", fontSize: 10 }}>
                <span>
                  <BookOpen size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                  第 2 章 基础性实验
                </span>
                <span>
                  <Clock size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                  约 90 分钟
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
