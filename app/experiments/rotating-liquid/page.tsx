import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { RotatingDiagram } from "@/components/rotating-diagram";
import { RotatingWorkbench } from "@/components/rotating-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import { createDefaultRotatingPayload, type RotatingPayload } from "@/lib/rotating";

export const metadata: Metadata = {
  title: "旋转液体测重力加速度",
  description:
    "旋转液体特性研究：旋转液面抛物面、液面高度差法、激光斜率法与 tanθ–n² 拟合测重力加速度。",
};

const OBJECTIVES = [
  "利用旋转液体测量重力加速度。",
  "研究旋转液面所形成的凹面镜焦距与旋转速度的关系。",
  "测量液体的黏滞系数。",
];

const APPARATUS = [
  "DH4609 旋转液体综合实验仪",
  "水平屏幕",
  "激光器",
  "游标卡尺",
  "温度计",
  "水平仪",
];

const STEPS = [
  {
    title: "调水平与激光",
    body:
      "把圆形水平仪放在载物台中心，调节仪器底部调节脚，使气泡位于中心。调激光器高度和方向，使激光束平行转轴入射，并经过透明水平屏幕。",
  },
  {
    title: "方法一：测液面高度差",
    body:
      "改变圆桶转速 n（r/min）6 次，用水平标尺测量液面最高处与最低处的高度差 Δh，记录对应转速。",
  },
  {
    title: "方法二：对准 x₀",
    body:
      "把水平屏幕放在圆桶上方，用自准直法使激光束平行转轴并对准桶底的 x₀ = R/√2 标记。测出屏幕高度 H 和静止液面高度 h。",
  },
  {
    title: "方法二：测光点距离",
    body:
      "改变转速 n，在透明水平屏幕上读出入射光点 B 与反射光点 C 的距离 d。屏幕高度 H 应取刻度尺示值加 5 mm 零位修正。",
  },
  {
    title: "计算与拟合",
    body:
      "方法一由 Δh 直接算 g；方法二由 tan2θ = d/(H−h) 求出 θ，再算 g。作 tanθ–n² 图并求斜率 k，用斜率法得到最终 g。",
  },
];

export default function RotatingLiquidPage() {
  const initialPayload: RotatingPayload = createDefaultRotatingPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>旋转液体测重力加速度</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 3-14 · Rotating Liquid</div>
              <h1>旋转液体测重力加速度</h1>
              <p className="lede">
                高速旋转的水面不会保持水平，而是形成一个开口向上的抛物面。
                测出液面高度差，或用激光读出屏幕光点距离，就能从旋转里求出 g。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">综合性实验</span>
                <span className="hero-tag">力学</span>
                <span className="hero-tag">旋转抛物面</span>
                <span className="hero-tag">斜率法</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>3-14</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>6 组高度差 + 8 组光点距离</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>高度差法 + 斜率法</strong>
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
                旋转液面是抛物面；液面形状与转速、重力加速度之间存在定量关系。
              </p>
            </div>

            <div className="prose">
              <p>
                当圆桶中的液体绕中心轴匀速转动时，液面不会保持水平，而是形成中间低、
                边缘高的<strong>旋转抛物面</strong>。在随液体一起转动的参考系中，液块
                受到重力、惯性离心力和周围液体的支持力；支持力垂直于液面，由此可以
                推出液面斜率与转速、半径的关系。
              </p>
              <p>
                旋转液体的应用很多：可用来测量重力加速度，也可把抛物面当作凹面镜研究
                焦距与转速的关系，还可以测定液体的黏滞系数。本页重点实现
                <strong>重力加速度的两种测量方法</strong>：液面高度差法和激光斜率法。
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
                  设液面上一微块液体到转轴的距离为 x、质量为 m，角速度为 ω。沿径向
                  向外的惯性离心力为 mω²x，重力为 mg，周围液体的支持力 N 垂直于
                  液面。平衡条件给出
                </p>
                <div className="formula-block">
                  <div className="formula-caption">液面斜率</div>
                  <Formula tex={"\\tan\\theta = \\dfrac{dy}{dx} = \\dfrac{\\omega^2x}{g}"} display />
                </div>
                <p>积分得到旋转液面的方程：</p>
                <div className="formula-block">
                  <div className="formula-caption">(3-14-1) 旋转抛物面</div>
                  <Formula tex={"y = \\dfrac{\\omega^2}{2g}x^2 + y_0"} display />
                </div>
                <p>
                  设静止液面高度为 h、圆桶半径为 R。旋转前后液体体积不变，可得
                  y₀ = h − ω²R²/(4g)。当 x₀ = R/√2 时，y(x₀) = h，即该处液面与
                  静止液面等高。
                </p>
                <p>
                  若液面最高处与最低处的高度差为 Δh，则
                  g = ω²R²/(2Δh)；代入 ω = 2πn/60、R = D/2，得到方法一：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(3-14-5) 高度差法</div>
                  <Formula tex={"g = \\dfrac{\\pi^2D^2n^2}{7200\\Delta h}"} display />
                </div>
                <p>
                  方法二用激光束平行转轴入射到 x₀ 处，反射光打在水平屏幕上。设屏幕
                  到桶底高度为 H、静止液面高度为 h、两光点 B、C 的距离为 d，则
                  tan2θ = d/(H−h)，由此求出 θ：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(3-14-6) 斜率法</div>
                  <Formula tex={"\\tan 2\\theta = \\dfrac{d}{H-h},\\qquad g = \\dfrac{2\\pi^2Dn^2}{3600\\sqrt2\\tan\\theta}"} display />
                </div>
                <p>
                  在 x₀ = R/√2 处，tanθ 与 n² 成正比。作 tanθ–n² 图并求过原点的
                  斜率 k，则 g = 2π²D/(3600√2 k)。
                </p>
              </div>
              <RotatingDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                方法二要求激光束平行转轴并对准桶底的 x₀ = R/√2 标记。屏幕高度 H
                是刻度尺示值加上 5 mm 零位修正后的值；h 为静止液面高度。实验中
                应等转速和液面稳定后再读数。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">高度差法</div>
                <Formula tex={"g = \\dfrac{\\omega^2R^2}{2\\Delta h}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">斜率法</div>
                <Formula tex={"\\tan\\theta = \\dfrac{\\omega^2x_0}{g}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">拟合斜率</div>
                <Formula tex={"g = \\dfrac{2\\pi^2D}{3600\\sqrt2\\,k}"} />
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
                先调水平、再调激光；两种方法都要等转速稳定、液面不再晃动后读数。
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
                <strong>操作提示：</strong>方法二的激光要对准桶底 x₀ 标记，屏幕高度
                H 不要忘记加 5 mm 零位修正。每次改变转速后，等液面稳定、光点不再
                漂移再读数；实验结束后先把转速调低再关闭电源。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                方法一测 6 组 Δh；方法二测 8 组 d。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                两种方法互相校验，最终用斜率法。
              </span>
            </div>
          </section>

          <RotatingWorkbench initialPayload={initialPayload} />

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
                  实验 3-14「旋转液体的特性研究」，教材第 249–253 页；本页实现重力加速度的两种测法，焦距与黏滞系数可继续扩展。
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
                  第 3 章 综合性实验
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
