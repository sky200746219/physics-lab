export function YoungDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 520 340"
        role="img"
        aria-label="光杠杆测量微小伸长量示意图：金属丝伸长带动平面镜转动，望远镜中读取标尺读数变化，从而放大微小位移。"
      >
        <defs>
          <pattern
            id="young-grid"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 22 0 L 0 0 0 22"
              fill="none"
              stroke="rgba(255,255,255,.04)"
              strokeWidth="1"
            />
          </pattern>
          <marker
            id="young-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#e2a54a" />
          </marker>
          <marker
            id="young-paper"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f4efe2" />
          </marker>
        </defs>

        <rect width="520" height="340" fill="transparent" />
        <rect width="520" height="340" fill="url(#young-grid)" />

        {/* support */}
        <line x1="55" y1="42" x2="180" y2="42" stroke="rgba(247,242,231,.55)" strokeWidth="7" />
        <line x1="55" y1="42" x2="55" y2="70" stroke="rgba(247,242,231,.35)" strokeWidth="1.4" />

        {/* wire */}
        <line x1="100" y1="45" x2="100" y2="255" stroke="#f4efe2" strokeWidth="1.6" />
        <text
          x="112"
          y="122"
          fill="rgba(247,242,231,.72)"
          fontSize="13"
          fontFamily="PingFang SC, Microsoft YaHei, sans-serif"
        >
          金属丝
        </text>
        <text
          x="112"
          y="140"
          fill="rgba(247,242,231,.5)"
          fontSize="11"
          fontFamily="Cascadia Code, Consolas, monospace"
        >
          L
        </text>

        {/* load */}
        <rect x="83" y="255" width="34" height="27" rx="3" fill="#194b47" stroke="#8fc6b9" strokeWidth="1.3" />
        <line x1="100" y1="282" x2="100" y2="302" stroke="#e2a54a" strokeWidth="1.5" markerEnd="url(#young-arrow)" />
        <text x="112" y="301" fill="#e2a54a" fontSize="13" fontFamily="Cascadia Code, Consolas, monospace">
          F
        </text>

        {/* platform and mirror */}
        <line x1="72" y1="214" x2="170" y2="214" stroke="rgba(247,242,231,.48)" strokeWidth="2" />
        <g transform="rotate(-18 142 174)">
          <rect x="132" y="158" width="20" height="34" rx="2" fill="#e2a54a" opacity="0.9" />
          <line x1="142" y1="158" x2="142" y2="192" stroke="#f4efe2" strokeWidth="1" opacity="0.7" />
        </g>
        <text x="152" y="150" fill="#f4efe2" fontSize="12" fontFamily="Cascadia Code, Consolas, monospace">
          M
        </text>

        {/* lever arm b */}
        <line x1="100" y1="270" x2="142" y2="270" stroke="rgba(247,242,231,.4)" strokeWidth="1" />
        <line x1="100" y1="266" x2="100" y2="274" stroke="rgba(247,242,231,.4)" strokeWidth="1" />
        <line x1="142" y1="266" x2="142" y2="274" stroke="rgba(247,242,231,.4)" strokeWidth="1" />
        <text x="116" y="285" fill="rgba(247,242,231,.6)" fontSize="11" textAnchor="middle">
          b
        </text>

        {/* ray paths */}
        <line x1="145" y1="162" x2="430" y2="92" stroke="#e2a54a" strokeWidth="1.2" strokeDasharray="6 5" opacity="0.75" />
        <line x1="145" y1="162" x2="430" y2="232" stroke="#e2a54a" strokeWidth="1.2" strokeDasharray="6 5" opacity="0.75" />
        <line x1="145" y1="162" x2="390" y2="162" stroke="#f4efe2" strokeWidth="1.2" opacity="0.65" />

        {/* telescope */}
        <rect x="300" y="146" width="88" height="30" rx="6" fill="#0b3d39" stroke="#8fc6b9" strokeWidth="1.2" />
        <rect x="388" y="151" width="24" height="20" rx="3" fill="#e2a54a" opacity="0.85" />
        <text x="344" y="165" textAnchor="middle" fill="rgba(247,242,231,.75)" fontSize="11">
          望远镜
        </text>

        {/* scale */}
        <line x1="430" y1="58" x2="430" y2="282" stroke="#f4efe2" strokeWidth="1.4" />
        {Array.from({ length: 12 }, (_, index) => (
          <line
            key={index}
            x1="430"
            y1={70 + index * 18}
            x2={index % 2 === 0 ? 442 : 438}
            y2={70 + index * 18}
            stroke="rgba(247,242,231,.55)"
            strokeWidth="1"
          />
        ))}
        <text x="452" y="52" fill="rgba(247,242,231,.65)" fontSize="11">
          标尺
        </text>
        <text x="452" y="88" fill="#f4efe2" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          n₁
        </text>
        <text x="452" y="238" fill="#f4efe2" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          n₂
        </text>

        {/* distance x */}
        <line x1="148" y1="318" x2="430" y2="318" stroke="rgba(247,242,231,.35)" strokeWidth="1" />
        <line x1="148" y1="314" x2="148" y2="322" stroke="rgba(247,242,231,.35)" strokeWidth="1" />
        <line x1="430" y1="314" x2="430" y2="322" stroke="rgba(247,242,231,.35)" strokeWidth="1" />
        <text x="289" y="333" fill="rgba(247,242,231,.58)" fontSize="11" textAnchor="middle">
          x（镜尺距离）
        </text>

        <text x="36" y="325" fill="rgba(247,242,231,.45)" fontSize="10">
          ΔL = b·Δn / (2x)
        </text>
      </svg>
      <figcaption>图 1 · 光杠杆放大微小伸长量的原理示意（依据教材图 2-2-3 重绘）</figcaption>
    </figure>
  );
}
