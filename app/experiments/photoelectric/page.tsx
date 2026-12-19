import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { PhotoelectricDiagram } from "@/components/photoelectric-diagram";
import { PhotoelectricWorkbench } from "@/components/photoelectric-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import {
  createDefaultPhotoelectricPayload,
  type PhotoelectricPayload,
} from "@/lib/photoelectric";

export const metadata: Metadata = {
  title: "光电效应测普朗克常量",
  description:
    "光电效应实验：爱因斯坦方程、减速电位法测截止电压、U0–ν 线性拟合求普朗克常量与逸出功。",
};

const OBJECTIVES = [
  "了解光电效应的基本规律，加深对光的量子性的理解。",
  "验证爱因斯坦方程，测定普朗克常量。",
];

const APPARATUS = [
  "普朗克常量测定仪",
  "低压汞灯",
  "干涉滤光片",
  "光电管",
  "微电流放大器",
  "精密直流电源",
];

const STEPS = [
  {
    title: "预热与校准",
    body:
      "给微电流测试仪和汞灯预热。将测量范围旋钮置于“短路”位置，功能选择开关置于“A”，先校准零点，再在“满度”位置校准满度。",
  },
  {
    title: "调整光路",
    body:
      "除去遮光罩，调整光源和物镜位置，使汞灯清晰地成像在光电管阴极面上，避免光直接照到阳极。调好后罩好遮光罩。",
  },
  {
    title: "观察暗电流",
    body:
      "遮挡光源，在 −2～0 V 之间改变电压，记录暗电流随电压的变化。暗电流应较小，且随反向电压变化。",
  },
  {
    title: "测各谱线的截止电压",
    body:
      "依次装上 404.7、435.8、546.1、577.0 nm 的滤光片，从 −2 V 开始改变电压，记录光电流；在电流趋于零附近放慢取点，找出 U0。",
  },
  {
    title: "线性拟合求 h",
    body:
      "把四条谱线的频率 ν 与截止电压 U0 作 U0–ν 图，拟合直线。斜率 k = h/e，截距 b = −W/e。",
  },
  {
    title: "计算与比较",
    body:
      "由 h = e k 求普朗克常量，由 W = −e b 求逸出功，与公认值比较并分析误差。",
  },
];

export default function PhotoelectricPage() {
  const initialPayload: PhotoelectricPayload =
    createDefaultPhotoelectricPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>光电效应测普朗克常量</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 3-8 · Photoelectric Effect</div>
              <h1>光电效应测普朗克常量</h1>
              <p className="lede">
                用单色光照射光电管，测出不同频率下的截止电压。U₀ 对 ν 的直线斜率里，
                藏着普朗克常量 h；纵轴截距则给出阴极材料的逸出功。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">综合性实验</span>
                <span className="hero-tag">近代物理</span>
                <span className="hero-tag">光电效应</span>
                <span className="hero-tag">线性拟合</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>3-8</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>4 条汞灯谱线</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>减速电位法 + 线性拟合</strong>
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
                光电子最大初动能只与入射光频率有关；U₀–ν 直线是光的量子性的直接证据。
              </p>
            </div>

            <div className="prose">
              <p>
                光照射金属表面时，金属中的电子吸收光子能量后逸出，形成
                <strong>光电子</strong>；这一现象称为光电效应。按照爱因斯坦光子假说，
                一个频率为 ν 的光子能量为 hν，其中一部分用于克服金属表面的逸出功 W，
                其余成为电子的最大初动能。
              </p>
              <p>
                本实验用“减速电位法”测量截止电压 U₀：在光电管阳极 A 与阴极 K 之间
                加反向电压，使逸出的光电子减速。反向电压增大到 U₀ 时，光电流恰好为零，
                此时 eU₀ 等于光电子最大初动能。改变入射光频率 ν，测出对应的 U₀，
                若 U₀–ν 为直线，就验证了爱因斯坦方程。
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
                  设光电子最大初速度为 v<sub>m</sub>，逸出功为 W。由能量守恒，爱因斯坦
                  方程为
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(3-8-1) 爱因斯坦方程</div>
                  <Formula tex={"h\\nu = \\dfrac{1}{2}mv_m^2 + W"} display />
                </div>
                <p>
                  加反向电压 U₀ 使光电流为零时，电子克服电场力做功
                  eU₀ = ½mv<sub>m</sub>²。把它代入上式：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(3-8-3) 截止电压与频率</div>
                  <Formula tex={"U_0 = \\dfrac{h}{e}\\nu - \\dfrac{W}{e}"} display />
                </div>
                <p>
                  因此 U₀ 与 ν 成线性关系。设拟合直线为 U₀ = kν + b，则
                </p>
                <div className="formula-block">
                  <div className="formula-caption">(3-8-4) 斜率和截距</div>
                  <Formula tex={"k = \\dfrac{\\Delta U_0}{\\Delta\\nu} = \\dfrac{h}{e},\\qquad b = -\\dfrac{W}{e}"} display />
                </div>
                <p>
                  由斜率 k 得 h = e k，由纵轴截距 b 得 W = −e b。直线与横轴交点
                  ν₀ = −b/k 是截止频率，对应截止波长 λ₀ = c/ν₀。
                </p>
              </div>
              <PhotoelectricDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                本实验使用 404.7、435.8、546.1、577.0 nm 四条汞灯谱线。实测光电管
                还存在暗电流、本底光和阳极反向电流，因此 U₀ 可用零电流法或补偿法
                确定；测前要预热汞灯和微电流放大器，并完成零点、满度校准。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">爱因斯坦方程</div>
                <Formula tex={"h\\nu = E_{k,\\max} + W"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">截止电压</div>
                <Formula tex={"eU_0 = E_{k,\\max}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">普朗克常量</div>
                <Formula tex={"h = e\\dfrac{\\Delta U_0}{\\Delta\\nu}"} />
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
                先预热、校准，再调光路；每条谱线都要等电流稳定后读 U₀。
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
                <strong>操作提示：</strong>汞灯点亮后预热约 20 分钟，不要频繁开关；
                调光路时避免光直接照到阳极。测 U₀ 时，在电流接近零的区域放慢电压
                调节速度，并可用补偿法扣除暗电流和本底电流。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                4 条谱线各测一个截止电压，用于拟合直线。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                由斜率求 h，由截距求 W。
              </span>
            </div>
          </section>

          <PhotoelectricWorkbench initialPayload={initialPayload} />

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
                  实验 3-8「光电效应及普朗克常量的测定」，教材第 220–224 页；本页聚焦 U₀–ν 拟合求 h 与 W，暗电流和 I–U 曲线可继续扩展。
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
