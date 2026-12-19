import Link from "next/link";
import { Atom, HardDrive } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="brand" aria-label="格物物理实验首页">
          <span className="brand-mark">
            <Atom size={22} strokeWidth={1.7} />
          </span>
          <span>
            <strong>格物</strong>
            <small>PHYSICS LAB</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="主导航">
          <Link href="/">首页</Link>
          <Link href="/#experiments">实验库</Link>
          <Link href="/experiments/hall-effect">霍尔效应</Link>
          <Link href="/experiments/youngs-modulus">杨氏模量</Link>
          <Link href="/experiments/newtons-rings">牛顿环</Link>
          <Link href="/experiments/spectrometer">分光计</Link>
          <Link href="/experiments/rotating-liquid">旋转液体</Link>
          <Link href="/experiments/oscilloscope">示波器</Link>
          <Link href="/experiments/grating">光栅</Link>
          <Link href="/experiments/photoelectric">光电效应</Link>
        </nav>

        <div className="header-account">
          <span className="static-note">
            <HardDrive size={14} />
            纯静态 · 数据存本机
          </span>
        </div>
      </div>
    </header>
  );
}
