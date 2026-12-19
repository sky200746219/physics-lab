export function GratingDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 560 350"
        role="img"
        aria-label="光栅衍射示意图：平行光垂直入射到光栅上，中央为零级明纹，两侧对称出现正负一级衍射谱线，衍射角为 phi。"
      >
        <defs>
          <pattern
            id="grating-grid"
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
            id="grating-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f4efe2" />
          </marker>
          <marker
            id="grating-amber"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#e2a54a" />
          </marker>
        </defs>

        <rect width="560" height="350" fill="transparent" />
        <rect width="560" height="350" fill="url(#grating-grid)" />

        {/* grating */}
        <rect x="286" y="48" width="22" height="252" rx="3" fill="#0b3d39" stroke="#8fc6b9" strokeWidth="1.4" />
        {Array.from({ length: 13 }, (_, index) => (
          <line
            key={index}
            x1="289"
            y1={58 + index * 18}
            x2="305"
            y2={58 + index * 18}
            stroke="rgba(247,242,231,.55)"
            strokeWidth="1"
          />
        ))}
        <text x="297" y="326" fill="rgba(247,242,231,.68)" fontSize="12" textAnchor="middle">
          光栅
        </text>
        <text x="297" y="342" fill="rgba(247,242,231,.42)" fontSize="10" textAnchor="middle" fontFamily="Cascadia Code, Consolas, monospace">
          d = a + b
        </text>

        {/* incident light */}
        <line x1="34" y1="174" x2="280" y2="174" stroke="#f4efe2" strokeWidth="1.8" markerEnd="url(#grating-arrow)" />
        <text x="38" y="160" fill="rgba(247,242,231,.7)" fontSize="12">
          平行光入射
        </text>

        {/* orders */}
        <line x1="308" y1="174" x2="536" y2="174" stroke="rgba(247,242,231,.75)" strokeWidth="1.4" markerEnd="url(#grating-arrow)" />
        <line x1="308" y1="174" x2="530" y2="82" stroke="#e2a54a" strokeWidth="1.5" markerEnd="url(#grating-amber)" />
        <line x1="308" y1="174" x2="530" y2="266" stroke="#e2a54a" strokeWidth="1.5" markerEnd="url(#grating-amber)" />

        <text x="500" y="164" fill="#f4efe2" fontSize="12">
          0 级
        </text>
        <text x="494" y="76" fill="#e2a54a" fontSize="12">
          +1 级
        </text>
        <text x="494" y="286" fill="#e2a54a" fontSize="12">
          −1 级
        </text>

        {/* angle */}
        <path
          d="M 354 174 A 46 46 0 0 0 350 154"
          fill="none"
          stroke="#e2a54a"
          strokeWidth="1.2"
        />
        <text x="358" y="155" fill="#e2a54a" fontSize="14" fontFamily="Cascadia Code, Consolas, monospace">
          φ
        </text>
        <text x="416" y="144" fill="rgba(247,242,231,.5)" fontSize="10">
          d sin φ = kλ
        </text>
        <text x="60" y="305" fill="rgba(247,242,231,.4)" fontSize="10.5">
          第一级：k = ±1，左右谱线对称分布
        </text>
      </svg>
      <figcaption>图 1 · 光栅衍射与正负一级谱线（依据教材图 2-29-1 重绘）</figcaption>
    </figure>
  );
}
