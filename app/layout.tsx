import type { Metadata } from "next";
import Link from "next/link";
import "katex/dist/katex.min.css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: {
    default: "格物 · 大学物理实验工作台",
    template: "%s · 格物物理实验",
  },
  description:
    "面向大学物理实验的静态学习与数据处理工作台：实验讲义、交互式计算、最小二乘拟合与不确定度分析，数据保存在浏览器本地。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="shell footer-inner">
            <div>
              <div className="footer-brand">格物 · 物理实验工作台</div>
              <p>
                把测量、计算与不确定度放在同一张实验桌上。纯静态站点，数据保存在浏览器本地。
              </p>
            </div>
            <div className="footer-links">
              <Link href="/">实验库</Link>
              <Link href="/experiments/hall-effect">霍尔效应测磁场</Link>
              <Link href="/experiments/youngs-modulus">杨氏模量</Link>
              <Link href="/experiments/newtons-rings">牛顿环</Link>
              <Link href="/experiments/spectrometer">分光计</Link>
              <Link href="/experiments/rotating-liquid">旋转液体</Link>
              <Link href="/experiments/oscilloscope">示波器</Link>
              <Link href="/experiments/grating">光栅</Link>
              <Link href="/experiments/photoelectric">光电效应</Link>
            </div>
            <div className="footer-formula" aria-hidden="true">
              V<sub>H</sub> = K<sub>H</sub> · I<sub>S</sub> · B
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
