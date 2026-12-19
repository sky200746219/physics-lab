import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { YoungDiagram } from "@/components/young-diagram";
import { YoungWorkbench } from "@/components/young-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import { createDefaultYoungPayload, type YoungPayload } from "@/lib/youngs";

export const metadata: Metadata = {
  title: "拉伸法测金属丝的弹性模量",
  description:
    "拉伸法测金属丝弹性模量（杨氏模量）实验：光杠杆原理、逐差法、交互式数据表与不确定度分析。",
};

const OBJECTIVES = [
  "测定金属丝的弹性模量（杨氏模量）。",
  "学会用光杠杆测量微小的长度变化。",
  "掌握用逐差法处理实验数据。",
];

const APPARATUS = [
  "弹性模量测定仪",
  "砝码",
  "螺旋测微计",
  "米尺",
  "望远镜与标尺",
  "水平仪",
];

const STEPS = [
  {
    title: "调铅直并预拉",
    body:
      "用水平仪把弹性模量测定仪调成铅直。在金属丝下部挂上砝码托，先放两个砝码把试件拉直，消除初始弯曲。",
  },
  {
    title: "放置光杠杆",
    body:
      "把光杠杆放在小平台上，两个前足尖置于沟槽内，后足尖放在圆柱夹持件 d 上，但不能触碰金属丝。",
  },
  {
    title: "调整望远镜",
    body:
      "将望远镜调成大致与反射镜面中心等高，调整目镜看清十字叉丝像，并转动镜筒使叉丝横平竖直。",
  },
  {
    title: "寻找标尺像",
    body:
      "旋转调焦手轮直到看清标尺刻度。若反射镜中没有标尺像，可顺着镜筒方向观察，并左右移动标尺组支架。",
  },
  {
    title: "记录初始读数",
    body:
      "调反射镜面的仰角，使其尽量铅直，记下此时标尺读数 n₁。",
  },
  {
    title: "加、减砝码读数",
    body:
      "每次增加一个砝码（1 kg），记下相应读数；再依次减一个砝码并记录。同一负荷下取加、减读数的平均值。",
  },
  {
    title: "测量金属丝直径",
    body:
      "在金属丝的不同位置测量直径 5 次，填入直径表。螺旋测微计使用前检查零点。",
  },
  {
    title: "测量长度参数",
    body:
      "测量金属丝长度 L、镜尺距离 x 和光杠杆杆长 b。b 可在纸上压出三足尖位置，用做垂线的方法量取。",
  },
];

export default function YoungsModulusPage() {
  const initialPayload: YoungPayload = createDefaultYoungPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>杨氏模量</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 2-2 · Young&apos;s Modulus</div>
              <h1>拉伸法测弹性模量</h1>
              <p className="lede">
                一根金属丝被拉伸的伸长量往往只有零点几毫米。用光杠杆把微小位移放大成
                标尺上可读的刻度差，再用逐差法从 8 组数据中求出杨氏模量 E。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">基础性实验</span>
                <span className="hero-tag">力学</span>
                <span className="hero-tag">光杠杆法</span>
                <span className="hero-tag">逐差法</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>2-2</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>8 组读数 + 5 次直径</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>光杠杆 + 逐差法</strong>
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
                弹性模量是材料抵抗弹性形变能力的表征，也是工程中选用材料的重要参数。
              </p>
            </div>

            <div className="prose">
              <p>
                固体在外力作用下会发生形变。外力撤除后能够完全恢复原状的形变称为
                <strong>弹性形变</strong>。在弹性限度内，应力 F/S 与应变 ΔL/L
                成正比，比例系数就是材料的<strong>杨氏弹性模量 E</strong>，简称弹性模量。
              </p>
              <p>
                本实验用拉伸法测定金属丝的弹性模量。金属丝的伸长量 ΔL 很小，普通米尺
                难以直接测准，因此采用<strong>光杠杆</strong>把微小位移放大为标尺读数差
                Δn；数据处理则采用<strong>逐差法</strong>，充分利用 8 组读数并减小随机误差。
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
            <div className="principle-grid principle-stack">
              <div className="prose">
                <p>
                  设金属丝的横截面积为 S、长度为 L，受到外力 F 后伸长 ΔL。由胡克定律，
                  在弹性限度内有
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-2-1) 应力与应变</div>
                  <Formula tex={"\\dfrac{F}{S} = E\\dfrac{\\Delta L}{L}"} display />
                </div>
                <p>
                  若金属丝直径为 D，则 S = πD²/4，于是
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-2-2) 弹性模量</div>
                  <Formula tex={"E = \\dfrac{FL}{S\\Delta L} = \\dfrac{4FL}{\\pi D^2\\Delta L}"} display />
                </div>
                <p>
                  F、L、D 都容易测量，困难在于 ΔL 很小。光杠杆把金属丝的伸长转换为
                  平面镜的微小转角，再由望远镜观察标尺读数的变化，从而把 ΔL 放大为
                  可读的 Δn。
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-2-3) 光杠杆放大关系</div>
                  <Formula tex={"\\Delta L = \\dfrac{b\\Delta n}{2x}"} display />
                </div>
                <p>
                  将式 (2-2-3) 代入式 (2-2-2)，得到本实验的工作公式：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-2-4) 工作公式</div>
                  <Formula tex={"E = \\dfrac{8Lx}{\\pi D^2 b}\\dfrac{F}{\\Delta n}"} display />
                </div>
                <p>
                  式中 x 为光杠杆平面镜与标尺之间的距离，b 为光杠杆杆长；F 是产生读数差
                  Δn 的砝码重力变化。采用逐差法时，Δn 取相隔 4 组的读数差平均值。
                </p>
              </div>
              <YoungDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                光杠杆的灵敏度与 x/b 成正比：增大镜尺距离或减小杆长都能让读数差更明显，
                但 x 过大会使标尺像变暗，b 过小会降低测量精度，实际调节时需要折中。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">逐差法</div>
                <Formula tex={"\\Delta n = \\dfrac{(n_5-n_1)+(n_6-n_2)+(n_7-n_3)+(n_8-n_4)}{4}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">直径平均</div>
                <Formula tex={"\\bar D = \\dfrac{1}{5}\\sum_{i=1}^{5}D_i"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">相对不确定度</div>
                <Formula tex={"\\dfrac{u(E)}{E} = \\sqrt{\\left(\\dfrac{u_L}{L}\\right)^2+\\left(\\dfrac{u_x}{x}\\right)^2+\\left(\\dfrac{2u_D}{D}\\right)^2+\\left(\\dfrac{u_b}{b}\\right)^2+\\left(\\dfrac{u_{\\Delta n}}{\\Delta n}\\right)^2}"} />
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
                光杠杆实验的关键是“稳”和“等”：光路调好后不要碰动，加、减砝码后等读数稳定再记。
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
                <strong>操作提示：</strong>同一负荷下加、减砝码的读数可能不同，这是金属丝
                形变恢复滞后的正常现象。砝码要轻取轻放，避免振动；每个读数都要等标尺像
                稳定后再记录。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                8 组读数采用逐差法处理，不要只取首末两个数。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                D 与 Δn 是误差的主要来源。
              </span>
            </div>
          </section>

          <YoungWorkbench initialPayload={initialPayload} />

          <div className="content-card" style={{ padding: "22px 26px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <FlaskConical size={18} style={{ color: "var(--teal)" }} />
              <div style={{ flex: 1, minWidth: 220 }}>
                <strong style={{ fontSize: 12 }}>内容依据</strong>
                <p
                  style={{
                    margin: 0,
                    color: "var(--muted)",
                    fontSize: 10.5,
                  }}
                >
                  实验 2-2「拉伸法测金属丝的弹性模量」，教材第 029–032 页；公式、参数与思考题已按网页交互需要重新组织。
                </p>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  color: "var(--muted)",
                  fontSize: 10,
                }}
              >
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
