import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, FlaskConical, Info, Sigma, Table2 } from "lucide-react";
import { Formula } from "@/components/formula";
import { OscilloscopeDiagram } from "@/components/oscilloscope-diagram";
import { OscilloscopeWorkbench } from "@/components/oscilloscope-workbench";
import { LocalStorageNote } from "@/app/components/local-storage-note";
import { createDefaultOscPayload, type OscPayload } from "@/lib/oscilloscope";

export const metadata: Metadata = {
  title: "示波器的基础测量",
  description:
    "模拟示波器实验：示波管、扫描与触发、电压峰峰值、时基法测频率和李萨如图形测频率。",
};

const OBJECTIVES = [
  "了解模拟示波器的组成和工作原理。",
  "熟悉模拟示波器的使用。",
  "学习利用示波器显示信号波形，测量幅度、频率等。",
  "了解函数信号发生器的使用方法。",
];

const APPARATUS = [
  "双踪模拟示波器",
  "低频信号发生器",
  "专用信号线",
  "探头",
  "待测正弦信号源",
];

const STEPS = [
  {
    title: "连接并调节示波器",
    body:
      "把低频信号发生器接到示波器 CH1，垂直方式选择 CH1，触发方式选择 CH1 内触发。打开电源，调节亮度、聚焦、水平位移和垂直位移，使屏幕上出现清晰的光点或扫描线。",
  },
  {
    title: "观察正弦波形",
    body:
      "让信号发生器输出正弦波，调节 TIME/DIV、VOLTS/DIV 和触发电平，使屏幕上出现稳定、大小合适的正弦波形。改变输入幅度和频率，观察波形幅度和宽度的变化。",
  },
  {
    title: "测电压峰峰值",
    body:
      "把 Y 灵敏度和时基的 VARIABLE 旋钮旋到 CAL。信号源频率设为 1 kHz，输出电压分别设为 1～6 V，读出一个完整波形在竖直方向的格数，乘以 V/DIV 得到 U_pp。",
  },
  {
    title: "用时基测频率",
    body:
      "改变信号发生器频率，读出一个完整波形在水平方向的格数。用 T = 格数 × TIME/DIV 求周期，再用 f = 1/T 求频率。",
  },
  {
    title: "李萨如图测频率",
    body:
      "示波器切到 X-Y 模式，两路信号分别接 CH1、CH2。固定一路频率 f_x，调节另一路，使屏幕上出现稳定闭合的李萨如图形，数出 n_x、n_y。",
  },
  {
    title: "计算并比较",
    body:
      "分别计算电压、时基法频率和李萨如频率，与信号源设定值比较，分析三类测量的相对误差和主要误差来源。",
  },
];

export default function OscilloscopePage() {
  const initialPayload: OscPayload = createDefaultOscPayload();

  return (
    <>
      <section className="experiment-hero">
        <div className="shell experiment-hero-inner">
          <div className="breadcrumbs">
            <Link href="/">首页</Link>
            <span>/</span>
            <Link href="/#experiments">实验库</Link>
            <span>/</span>
            <span>示波器的基础测量</span>
          </div>
          <div className="experiment-hero-grid">
            <div>
              <div className="eyebrow">Experiment 2-20 · Oscilloscope</div>
              <h1>示波器的基础测量</h1>
              <p className="lede">
                把看不见的电压变成屏幕上的波形。用格数乘灵敏度读出电压，
                用格数乘时基读出周期；再把两路正弦信号合成李萨如图形，从切点里读出频率。
              </p>
              <div className="hero-tag-row">
                <span className="hero-tag">基础性实验</span>
                <span className="hero-tag">电子学</span>
                <span className="hero-tag">示波器</span>
                <span className="hero-tag">李萨如图</span>
              </div>
            </div>
            <div className="hero-meta-panel">
              <div className="meta-row">
                <span>实验编号</span>
                <strong>2-20</strong>
              </div>
              <div className="meta-row">
                <span>建议学时</span>
                <strong>约 90 分钟</strong>
              </div>
              <div className="meta-row">
                <span>数据规模</span>
                <strong>6 组电压 + 8 组频率 + 7 组李萨如</strong>
              </div>
              <div className="meta-row">
                <span>核心方法</span>
                <strong>格数 × 档位 + 李萨如</strong>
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
                示波器把电压随时间的变化画在荧光屏上，是观察瞬时波形和测量时间、电压的常用工具。
              </p>
            </div>

            <div className="prose">
              <p>
                示波器主要由示波管、扫描与同步电路、X/Y 放大电路和电源组成。被测信号
                经 Y 轴放大后加到竖直偏转板，使电子束上下偏转；扫描电路在水平偏转板
                加锯齿电压，使电子束左右匀速扫描。两者合成，荧光屏上就出现电压随时间
                变化的波形。
              </p>
              <p>
                为了让波形稳定，现代示波器采用<strong>触发扫描</strong>：每次扫描都从
                被测信号的同一相位点开始，因此每次描出的波形重合。双踪示波器还可以
                同时显示两路信号；当两路正弦信号频率成简单整数比时，X-Y 模式下会形成
                闭合的<strong>李萨如图形</strong>。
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
                  示波器屏幕上有刻度网格。竖直方向每一格代表的电压由
                  <strong>VOLTS/DIV</strong> 决定，水平方向每一格代表的时间由
                  <strong>TIME/DIV</strong> 决定。被测波形在竖直方向占 N<sub>y</sub>
                  格、水平方向一个完整周期占 N<sub>x</sub> 格时：
                </p>
                <div className="formula-block">
                  <div className="formula-caption">电压与时间</div>
                  <Formula tex={"U_{pp} = N_y \\times \\dfrac{\\text{V}}{\\text{DIV}},\\qquad T = N_x \\times \\dfrac{\\text{s}}{\\text{DIV}}"} display />
                </div>
                <p>
                  对正弦波，有效值为 U<sub>e</sub> = U<sub>pp</sub>/(2√2)，频率为
                  f = 1/T。测量前必须把 Y 灵敏度和时基的 VARIABLE 旋钮旋到 CAL，
                  档位读数才准确。
                </p>
                <p>
                  当示波器工作在 X-Y 模式，两路正弦信号的频率分别为 f<sub>x</sub>、
                  f<sub>y</sub> 时，李萨如图形在 X、Y 方向的切点数 n<sub>x</sub>、
                  n<sub>y</sub> 满足
                </p>
                <div className="formula-block">
                  <div className="formula-caption">李萨如图测频率</div>
                  <Formula tex={"\\dfrac{f_y}{f_x} = \\dfrac{n_x}{n_y}"} display />
                </div>
                <p>
                  只要已知 f<sub>x</sub>，数出切点数就能求出 f<sub>y</sub>。图形越稳定、
                  闭合越清晰，切点数越容易数准。
                </p>
              </div>
              <OscilloscopeDiagram />
            </div>

            <div className="callout teal">
              <Info size={16} />
              <div>
                示波器的“格数 × 档位”读数依赖于校准：VARIABLE 旋钮没有旋到 CAL 时，
                VOLTS/DIV 和 TIME/DIV 的标称值不再成立。李萨如图形还要求两路信号
                频率比稳定、相位差基本不变，图形才不会缓慢扭动。
              </div>
            </div>

            <div className="formula-strip">
              <div className="formula-block">
                <div className="formula-caption">峰峰值</div>
                <Formula tex={"U_{pp} = N_y\\dfrac{\\text{V}}{\\text{DIV}}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">频率</div>
                <Formula tex={"f = \\dfrac{1}{N_x\\cdot\\text{TIME/DIV}}"} />
              </div>
              <div className="formula-block">
                <div className="formula-caption">李萨如</div>
                <Formula tex={"f_y = f_x\\dfrac{n_x}{n_y}"} />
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
                先让波形稳定，再读格数；测量前别忘了把灵敏度与时基微调旋到 CAL。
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
                <strong>操作提示：</strong>调节 VOLTS/DIV 和 TIME/DIV 时，可以让波形
                在屏幕竖直方向占 4～6 格、水平方向显示 2～3 个周期，这样峰谷和周期
                最容易读准。触发不稳定时，先调触发电平，再检查触发源是否选对。
              </div>
            </div>

            <div className="table-footnote" style={{ marginTop: 18 }}>
              <span>
                <Table2 size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                电压、时间和李萨如分别记录，最后比较相对误差。
              </span>
              <span>
                <Sigma size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                读数时同时记录档位，不能只记格数。
              </span>
            </div>
          </section>

          <OscilloscopeWorkbench initialPayload={initialPayload} />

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
                  实验 2-20「模拟式示波器的原理及使用」，教材第 101–108 页；本页实现电压、时间频率和李萨如测频，相位测量可继续扩展。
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
