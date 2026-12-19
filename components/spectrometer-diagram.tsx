export function SpectrometerDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 560 340"
        role="img"
        aria-label="三棱镜最小偏向角光路示意图：单色光入射到三棱镜，经两次折射后出射，出射光与入射光延长线之间的夹角为最小偏向角。"
      >
        <defs>
          <pattern
            id="spectrometer-grid"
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
            id="spectrometer-arrow"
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
            id="spectrometer-amber"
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

        <rect width="560" height="340" fill="transparent" />
        <rect width="560" height="340" fill="url(#spectrometer-grid)" />

        {/* prism */}
        <path
          d="M 280 64 L 170 274 L 394 274 Z"
          fill="#194b47"
          stroke="#8fc6b9"
          strokeWidth="1.6"
        />
        <text x="280" y="56" fill="#f4efe2" fontSize="17" textAnchor="middle">
          A
        </text>
        <text x="150" y="294" fill="#f4efe2" fontSize="17" textAnchor="middle">
          B
        </text>
        <text x="414" y="294" fill="#f4efe2" fontSize="17" textAnchor="middle">
          C
        </text>
        <text
          x="280"
          y="214"
          fill="rgba(247,242,231,.62)"
          fontSize="13"
          textAnchor="middle"
          fontFamily="PingFang SC, Microsoft YaHei, sans-serif"
        >
          三棱镜
        </text>

        {/* incident ray */}
        <line
          x1="54"
          y1="154"
          x2="236"
          y2="154"
          stroke="#f4efe2"
          strokeWidth="1.7"
          markerEnd="url(#spectrometer-arrow)"
        />
        <text x="54" y="140" fill="rgba(247,242,231,.72)" fontSize="12">
          入射光
        </text>

        {/* inside ray */}
        <line x1="236" y1="154" x2="340" y2="188" stroke="#f4efe2" strokeWidth="1.5" />
        <line x1="340" y1="188" x2="506" y2="146" stroke="#e2a54a" strokeWidth="1.6" markerEnd="url(#spectrometer-amber)" />
        <text x="470" y="132" fill="#e2a54a" fontSize="12">
          出射光
        </text>

        {/* normals */}
        <line
          x1="208"
          y1="112"
          x2="264"
          y2="196"
          stroke="rgba(247,242,231,.45)"
          strokeWidth="1"
          strokeDasharray="5 4"
        />
        <line
          x1="312"
          y1="146"
          x2="368"
          y2="230"
          stroke="rgba(247,242,231,.45)"
          strokeWidth="1"
          strokeDasharray="5 4"
        />
        <text x="252" y="132" fill="rgba(247,242,231,.45)" fontSize="10">
          法线
        </text>
        <text x="360" y="220" fill="rgba(247,242,231,.45)" fontSize="10">
          法线
        </text>

        {/* ray angle labels */}
        <text x="212" y="148" fill="#f4efe2" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          i
        </text>
        <text x="266" y="170" fill="#f4efe2" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          r
        </text>
        <text x="326" y="176" fill="#f4efe2" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          r′
        </text>

        {/* incident extension and deviation */}
        <line
          x1="236"
          y1="154"
          x2="506"
          y2="154"
          stroke="rgba(247,242,231,.28)"
          strokeWidth="1"
          strokeDasharray="4 5"
        />
        <path
          d="M 448 154 A 70 70 0 0 0 448 151"
          fill="none"
          stroke="#e2a54a"
          strokeWidth="1"
        />
        <text x="520" y="176" fill="#e2a54a" fontSize="14">
          δ
          <tspan fontSize="9" dy="2">m</tspan>
        </text>
        <text x="280" y="324" fill="rgba(247,242,231,.45)" fontSize="10.5" textAnchor="middle">
          最小偏向角时：出射光相对入射光的偏折角最小
        </text>
      </svg>
      <figcaption>图 1 · 三棱镜最小偏向角光路（依据教材图 2-28-1 重绘）</figcaption>
    </figure>
  );
}
