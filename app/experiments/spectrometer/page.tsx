import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { SpectrometerDiagram } from "@/components/spectrometer-diagram";
import { SpectrometerWorkbench } from "@/components/spectrometer-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import {
  createDefaultSpectrometerPayload,
  type SpectrometerPayload,
} from "@/lib/spectrometer";

export const metadata: Metadata = {
  title: "分光计测玻璃折射率",
  description:
    "分光计测玻璃折射率：分光计调节、反射法测三棱镜顶角、最小偏向角法测折射率与不确定度分析。",
};

const OBJECTIVES = [
  "加深了解分光计的构造、基本原理和调整方法。",
  "掌握分光计测量三棱镜顶角和偏向角的方法。",
  "掌握玻璃折射率的计算方法。",
  "观察三棱镜的色散现象。",
];

const APPARATUS = [
  "分光计",
  "三棱镜",
  "钠灯或汞灯",
  "平行光管",
  "望远镜",
  "载物台",
];

const STEPS = [
  {
    title: "调整分光计",
    body:
      "按实验 2-27 的方法调整分光计：载物台水平，望远镜光轴与平行光管光轴共线，且都垂直于分光计中心轴。从望远镜中应看到竖直明亮的狭缝像。",
  },
  {
    title: "放置三棱镜",
    body:
      "将三棱镜放在载物台上，按图 2-28-3 放置，顶角 A 位于载物台中心位置。注意不要用手触摸光学面。",
  },
  {
    title: "用反射法测顶角",
    body:
      "让顶角对准平行光管光轴。将望远镜转到 AB 面，找到反射回来的狭缝像，使像与竖直叉丝重合，读出 α₁、β₁；再转到 AC 面，用同样方法读出 α₂、β₂。",
  },
  {
    title: "求顶角并重复",
    body:
      "望远镜转过的角度 φ = (|α₂−α₁| + |β₂−β₁|)/2，顶角 A = φ/2。改变三棱镜在载物台上的位置，重复测量 5 次，记录 A 值。",
  },
  {
    title: "寻找最小偏向角",
    body:
      "把三棱镜按图 2-28-5 放置，使折射面法线与平行光管光轴夹角约 60°。用眼睛观察色散谱线，缓慢转动载物台，找到某条谱线不再移动、随后折回的位置，即最小偏向角位置。",
  },
  {
    title: "测最小偏向角并计算",
    body:
      "用望远镜跟踪该谱线，停在折回点，记录 α₁、β₁；取下三棱镜，让望远镜对准平行光管，记录 α₂、β₂。δm = (|α₂−α₁| + |β₂−β₁|)/2，重复 5 次后代入 n 公式。",
  },
];

export default function SpectrometerPage() {
  const initialPayload: SpectrometerPayload = createDefaultSpectrometerPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>分光计测玻璃折射率</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 2-28 · Spectrometer</div>
              <h1>分光计测玻璃折射率</h1>
              <p className="lede">
                一束单色光穿过三棱镜，会在最小偏向角处留下一个对称的光路。测出顶角
                A 与最小偏向角 δm，就能从角度里读出玻璃的折射率 n。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">基础性实验</span>
                <span className="hero-tag">光学</span>
                <span className="hero-tag">最小偏向角</span>
                <span className="hero-tag">分光计</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>2-28</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>5 组顶角 + 5 组偏向角</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>反射法 + 最小偏向角法</strong>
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
                三棱镜是分光仪器中的色散元件；精确测量角度，是获得折射率的关键。
              </p>
            </div>

            <div className="prose">
              <p>
                光从一种介质进入另一种介质时会发生折射，入射角与折射角之间的定量关系
                由折射定律描述。三棱镜的主截面是等腰三角形，两个折射面的夹角称为
                <strong>顶角 A</strong>。白光穿过棱镜后会分解成不同颜色的光谱，这就是
                <strong>色散</strong>：同一介质对不同频率的光折射率不同。
              </p>
              <p>
                单色光通过三棱镜时，出射光与入射光之间的夹角称为<strong>偏向角 δ</strong>。
                转动三棱镜改变入射角，偏向角先减小后增大，中间经过一个最小值，称为
                <strong>最小偏向角 δm</strong>。此时光路对称，入射光与出射光满足
                i = i′、r = r′ = A/2，由此可得到折射率与 A、δm 的关系。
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
                  设三棱镜顶角为 A，光线在 AB 面入射角为 i、折射角为 r，在 AC 面入射角
                  为 r′、折射角为 i′。几何关系给出
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-28-1)～(2-28-3)</div>
                  <Formula tex={"\\delta = i+i'-A,\\qquad A = r+r',\\qquad \\sin i = n\\sin r"} display />
                </div>
                <p>
                  对入射角 i 求导并令 dδ/di = 0，可以得到最小偏向角条件：
                  i = i′、r = r′ = A/2。此时偏向角取极小值，光路关于顶角平分线对称。
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-28-11) 最小偏向角</div>
                  <Formula tex={"\\delta_m = 2\\arcsin\\left(n\\sin\\dfrac{A}{2}\\right)-A"} display />
                </div>
                <p>反解出折射率：</p>
                <div className="formula-block">
                  <div className="formula-caption">(2-28-12) 折射率</div>
                  <Formula tex={"n = \\dfrac{\\sin\\left[(A+\\delta_m)/2\\right]}{\\sin(A/2)}"} display />
                </div>
                <p>
                  实验中用反射法测顶角：望远镜从 AB 面反射像转到 AC 面反射像，转过的
                  角度 φ 等于 2A，所以 A = φ/2。最小偏向角则由谱线折回点位置与直射光
                  位置的读数差求得。
                </p>
              </div>
              <SpectrometerDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                分光计有两个相隔 180° 的游标。每次读数同时记下 α、β，再对两个游标的
                角差取平均，可以抵消刻度盘的偏心误差。测量同一组数据时应使用同一条
                谱线，避免不同波长带来的折射率差异。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">反射法测顶角</div>
                <Formula tex={"A = \\dfrac{1}{2}\\cdot\\dfrac{|\\Delta\\alpha|+|\\Delta\\beta|}{2}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">最小偏向角</div>
                <Formula tex={"\\delta_m = \\dfrac{|\\Delta\\alpha|+|\\Delta\\beta|}{2}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">折射率</div>
                <Formula tex={"n = \\dfrac{\\sin[(A+\\delta_m)/2]}{\\sin(A/2)}"} />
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
                先调好分光计，再测顶角；找到谱线折回点，是测准最小偏向角的关键。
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
                <strong>操作提示：</strong>分光计调整不到位，后面的角度读数都会带系统
                误差。测最小偏向角时，先让眼睛看到彩色谱线，再换望远镜跟踪；谱线在
                折回点附近移动很慢，要缓慢转动载物台，确认折回后再锁住载物台读数。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                顶角和最小偏向角各测 5 次，分别取平均。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                读数同时记录两个游标，最后取平均。
              </span>
            </div>
          </section>

          <SpectrometerWorkbench initialPayload={initialPayload} />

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
                  实验 2-28「玻璃折射率的测量」，教材第 149–152 页；分光计调整方法参见实验 2-27。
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
