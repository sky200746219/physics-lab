import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { GratingDiagram } from "@/components/grating-diagram";
import { GratingWorkbench } from "@/components/grating-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import { createDefaultGratingPayload, type GratingPayload } from "@/lib/grating";

export const metadata: Metadata = {
  title: "光栅常数的测定",
  description:
    "光栅常数测定实验：光栅方程、分光计测左右一级衍射角、d=λ/sinφ 与不确定度分析。",
};

const OBJECTIVES = [
  "观察光通过光栅的衍射情况，了解干涉条纹的特点。",
  "进一步熟悉分光计的调整和使用。",
  "用已知波长的光的衍射测定光栅常数。",
];

const APPARATUS = [
  "分光计",
  "透射光栅",
  "水银灯或钠灯",
  "平行光管",
  "望远镜",
  "光栅载物台",
];

const STEPS = [
  {
    title: "调整分光计",
    body:
      "按实验 2-27 的方法调整分光计：望远镜、平行光管共轴，载物台水平，从望远镜中看到清晰的狭缝像和双十字叉丝。",
  },
  {
    title: "放置光栅",
    body:
      "取下平面镜，把光栅放在载物台原平面镜的位置，按图 2-29-3 放正。光栅表面不能用手触摸或哈气，以免污染或损坏。",
  },
  {
    title: "观察衍射光谱",
    body:
      "望远镜对准光栅时看到中央明纹。转动望远镜，在中央明纹两侧观察对称分布的谱线簇，注意各谱线的颜色、级次和疏密。",
  },
  {
    title: "读取零级和一级谱线",
    body:
      "先让叉丝竖线对准中央零级明纹，读 α₀、β₀；再分别对准左右 k = ±1 级同一颜色谱线，读 αL、βL 和 αR、βR。",
  },
  {
    title: "计算衍射角和光栅常数",
    body:
      "φL、φR 分别由左右游标与零级读数的差求平均，φ1 = (φL+φR)/2。代入 d = λ/sinφ1 求 d。",
  },
  {
    title: "重复测量",
    body:
      "重复测量 5 次，求出 d 的平均值、标准差和扩展不确定度，并与光栅标称刻线密度比较。",
  },
];

export default function GratingPage() {
  const initialPayload: GratingPayload = createDefaultGratingPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>光栅常数的测定</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 2-29 · Diffraction Grating</div>
              <h1>光栅常数的测定</h1>
              <p className="lede">
                一束单色光穿过光栅，会在中央明纹两侧形成对称的衍射谱线。
                测出左右一级谱线的衍射角，就能从 d sinφ = λ 里求出光栅常数。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">基础性实验</span>
                <span className="hero-tag">光学</span>
                <span className="hero-tag">光栅衍射</span>
                <span className="hero-tag">分光计</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>2-29</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>5 组左右一级谱线</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>分光计测衍射角</strong>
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
                光栅是多缝衍射元件，能把复色光按波长展开；光栅常数 d 是它的核心参数。
              </p>
            </div>

            <div className="prose">
              <p>
                光通过障碍物边缘时会偏离直线传播，这就是<strong>衍射</strong>。光栅是在
                光学玻璃上刻出大量相互平行、等宽、等间距的刻痕制成的多缝元件；相邻
                两缝的间距 d = a + b 称为<strong>光栅常数</strong>，其中 a 为缝宽、
                b 为刻痕宽度。
              </p>
              <p>
                平行单色光垂直照射光栅时，各缝发出的衍射光在特定方向相互加强，形成
                一系列分立的亮条纹。相邻缝的光程差为 d sinφ，满足 d sinφ = kλ 时
                出现主极大。k = 0 是中央零级明纹，k = ±1 是左右一级谱线；级次越高，
                衍射角越大。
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
                  相邻两缝对应点出射光的光程差为 Δ = d sinφ。当它等于波长的整数倍时，
                  该方向的衍射光加强，形成主极大：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-29-2) 光栅方程</div>
                  <Formula tex={"d\\sin\\varphi = k\\lambda,\\qquad k = 0, \\pm1, \\pm2, \\ldots"} display />
                </div>
                <p>
                  本实验用已知波长 λ 的谱线（如钠黄光 589.3 nm）测一级衍射角 φ1。
                  先测中央零级明纹的读数 α₀、β₀，再测左右一级谱线的读数，得到左右
                  衍射角：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">左右衍射角</div>
                  <Formula tex={"\\varphi_L = \\dfrac{|\\alpha_L-\\alpha_0|+|\\beta_L-\\beta_0|}{2},\\quad \\varphi_R = \\dfrac{|\\alpha_R-\\alpha_0|+|\\beta_R-\\beta_0|}{2}"} display />
                </div>
                <p>
                  取左右平均 φ1 = (φL+φR)/2，代入 k = 1 的光栅方程，得到
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-29-1) 光栅常数</div>
                  <Formula tex={"d = \\dfrac{\\lambda}{\\sin\\varphi_1}"} display />
                </div>
                <p>
                  重复测量 5 次，求 d 的平均值和不确定度。光栅常数越小，角色散率越大；
                  总缝数越多，分辨本领越高。
                </p>
              </div>
              <GratingDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                测量时左右两侧必须使用同一个零级基准。光栅表面非常娇贵，不能用手触摸、
                哈气或擦拭；若中途碰动光栅或载物台，应重新对零后再测。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">光栅方程</div>
                <Formula tex={"d\\sin\\varphi = k\\lambda"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">一级衍射角</div>
                <Formula tex={"\\varphi_1 = \\dfrac{\\varphi_L+\\varphi_R}{2}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">光栅常数</div>
                <Formula tex={"d = \\dfrac{\\lambda}{\\sin\\varphi_1}"} />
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
                先对零，再分别测左右一级谱线；左右必须共用同一个零级基准。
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
                <strong>操作提示：</strong>望远镜叉丝竖线要与谱线中心重合；左右谱线
                应对称。谱线较宽时统一按中心读数，避免人为偏向一侧。测量前确认
                所用谱线的波长与级次。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                5 组左右一级谱线，共 10 个角度读数。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                左右衍射角取平均后再求 d。
              </span>
            </div>
          </section>

          <GratingWorkbench initialPayload={initialPayload} />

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
                  实验 2-29「光栅的特性及光栅常数的测定」，教材第 154–158 页；本页聚焦光栅常数测定，未知波长与角色散率可继续扩展。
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
