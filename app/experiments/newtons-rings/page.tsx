import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { NewtonDiagram } from "@/components/newton-diagram";
import { NewtonWorkbench } from "@/components/newton-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import { createDefaultNewtonPayload, type NewtonPayload } from "@/lib/newton";

export const metadata: Metadata = {
  title: "牛顿环实验",
  description:
    "牛顿环实验：等厚干涉原理、读数显微镜测量暗环直径、逐差法求平凸透镜曲率半径与误差分析。",
};

const OBJECTIVES = [
  "熟悉读数显微镜的使用方法。",
  "观察等厚干涉现象，认识其特点。",
  "掌握用干涉法测量透镜曲率半径的方法。",
];

const APPARATUS = [
  "读数显微镜",
  "牛顿环仪",
  "钠光灯",
  "半反半透镜",
  "待测平凸透镜",
  "平面玻璃板",
];

const STEPS = [
  {
    title: "放置牛顿环仪并调节光路",
    body:
      "把牛顿环仪放在读数显微镜镜筒下的载物台上，调节镜筒高度。将分光玻璃片调到与光源方向成 45°，使钠光经它反射后垂直入射牛顿环仪，视场应均匀充满钠黄光。",
  },
  {
    title: "调整十字叉丝",
    body:
      "先转动目镜对十字叉丝聚焦，看清叉丝像；再转动目镜筒，使其中一根叉丝与镜筒移动方向平行。",
  },
  {
    title: "对牛顿环调焦",
    body:
      "使显微镜镜筒在载物台上方左右居中，摆正牛顿环仪，再微调镜筒对牛顿环图像聚焦，并消除视差，使叉丝像与环纹像在同一平面内。",
  },
  {
    title: "从一侧开始测量",
    body:
      "视场左右应能看到 40 环以上。转动测微鼓轮使镜筒从中心向一侧移动，数出十字叉丝扫过的环数；到达 35 环后再反向移动到 30、29、28、27、26 级环的位置记录读数。",
  },
  {
    title: "测量另一侧及 n 级环",
    body:
      "继续移动到另一侧的 16、17、18、19、20 级环，再测 26、27、28、29、30 级环的两侧位置。注意全程保持测微鼓轮单向旋转，中途不能反向。",
  },
  {
    title: "记录数据并处理",
    body:
      "把左右位置填入表格，计算 D_m、D_n、D_m²、D_n² 及 D_m²−D_n²；取 m−n=10，用逐差法计算五组 R_i，再求平均值与标准差。",
  },
];

export default function NewtonsRingsPage() {
  const initialPayload: NewtonPayload = createDefaultNewtonPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>牛顿环实验</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 2-31 · Newton&apos;s Rings</div>
              <h1>牛顿环实验</h1>
              <p className="lede">
                平凸透镜与玻璃板之间夹着一层厚度连续变化的空气膜。单色光垂直入射后，
                等厚处形成同一级干涉环——从暗环直径的平方差里，读出透镜的曲率半径。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">基础性实验</span>
                <span className="hero-tag">光学</span>
                <span className="hero-tag">等厚干涉</span>
                <span className="hero-tag">逐差法</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>2-31</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>5 对暗环 × 左右位置</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>等厚干涉 + 逐差法</strong>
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
                牛顿环是等厚干涉的典型现象，可用于测量透镜曲率半径、检验光学表面质量。
              </p>
            </div>

            <div className="prose">
              <p>
                把一个曲率半径很大的平凸透镜 A 的凸面朝下，放在光学平面玻璃板 B 上，
                两者之间就形成一层厚度从中心向外逐渐增大的<strong>空气薄膜</strong>。
                单色光垂直入射时，空气膜上、下表面反射的两束光发生干涉，形成以接触点
                为圆心的一系列明暗相间的同心圆环，这就是<strong>牛顿环</strong>。
              </p>
              <p>
                牛顿环属于<strong>等厚干涉</strong>：与接触点等半径的各点空气膜厚度相同，
                对应同一干涉级次。反射光观察时，中央接触点处存在半波损失，中心是暗点，
                称为第零级暗纹。由于绝对级次容易受尘埃、接触压力影响，本实验用两个
                暗环的直径平方差来计算曲率半径，以消去绝对级次的不确定性。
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
                  设平凸透镜曲率半径为 R，第 m 级暗环半径为 r<sub>m</sub>，对应空气膜
                  厚度为 d<sub>m</sub>。由几何关系
                </p>
                <div className="formula-block">
                  <div className="formula-caption">空气膜厚度与环半径</div>
                  <Formula tex={"r_m^2 = 2Rd_m-d_m^2 \\;\\approx\\; 2Rd_m"} display />
                </div>
                <p>
                  反射光在空气膜下表面存在半波损失，光程差 δ<sub>m</sub> = 2d<sub>m</sub> +
                  λ/2。暗纹条件为 δ<sub>m</sub> = (2m+1)λ/2，联立可得
                </p>
                <div className="formula-block">
                  <div className="formula-caption">暗环条件</div>
                  <Formula tex={"r_m^2 = mR\\lambda, \\qquad D_m^2 = 4mR\\lambda"} display />
                </div>
                <p>
                  理论上只要测出第 m 级暗环的半径就能求 R。但中央接触点的尘埃、形变
                  会使绝对级次 m 难以确定，因此改用第 m 级与第 n 级暗环的平方差：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(2-31-5) 两环差法</div>
                  <Formula tex={"R = \\dfrac{r_m^2-r_n^2}{(m-n)\\lambda} = \\dfrac{D_m^2-D_n^2}{4(m-n)\\lambda}"} display />
                </div>
                <p>
                  取 m−n = 10，测量 30 与 20、29 与 19、28 与 18、27 与 17、26 与 16
                  五对暗环，就能得到五组 R<sub>i</sub>，再求平均值和标准差。用相对级次
                  （m−n）作差，正好消除绝对级次的不确定性。
                </p>
              </div>
              <NewtonDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                本实验使用钠光灯，波长 λ = 589.3 nm。读数显微镜的测微鼓轮每转一格，
                镜筒移动 0.01 mm；主尺加鼓轮读数可估读到 0.001 mm。测微鼓轮存在回程差，
                测量过程中不能中途反向旋转。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">暗环直径</div>
                <Formula tex={"D_m^2 = 4mR\\lambda"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">曲率半径</div>
                <Formula tex={"R = \\dfrac{D_m^2-D_n^2}{40\\lambda}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">平均值</div>
                <Formula tex={"\\bar R = \\dfrac{1}{5}\\sum_{i=1}^{5}R_i"} />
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
                牛顿环实验的关键是光路、对焦和单向读数：视场要均匀，叉丝要过圆心，鼓轮不能回退。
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
                <strong>操作提示：</strong>测量前先确认视场左右都能看到 40 环以上。
                十字叉丝应通过牛顿环中心；读数时先读主尺，再读测微鼓轮，注意估读到
                0.001 mm。测量过程中绝对禁止中途逆向旋转测微鼓轮。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                每个环读左右两侧位置，取差值得到直径。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                用 m−n=10 的逐差法消去绝对级次误差。
              </span>
            </div>
          </section>

          <NewtonWorkbench initialPayload={initialPayload} />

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
                  实验 2-31「牛顿环实验」，教材第 163–166 页；公式、数据表与思考题已按网页交互需要重新组织。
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
