export function PhotoelectricDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 560 350"
        role="img"
        aria-label="光电效应实验原理示意图：单色光照射光电管阴极，逸出的光电子在反向电压作用下减速，微电流放大器测量光电流，截止电压为 U0。"
      >
        <defs>
          <pattern
            id="photoelectric-grid"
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
            id="photoelectric-amber"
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
            id="photoelectric-paper"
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

        <rect width="560" height="350" fill="transparent" />
        <rect width="560" height="350" fill="url(#photoelectric-grid)" />

        {/* light */}
        {[116, 146, 176].map((y) => (
          <line
            key={y}
            x1="34"
            y1={y}
            x2="132"
            y2={y}
            stroke="#e2a54a"
            strokeWidth="1.5"
            strokeDasharray="5 4"
            markerEnd="url(#photoelectric-amber)"
          />
        ))}
        <text x="42" y="102" fill="#e2a54a" fontSize="13">
          单色光 hν
        </text>

        {/* tube */}
        <rect
          x="112"
          y="82"
          width="266"
          height="164"
          rx="28"
          fill="#081f1e"
          stroke="#8fc6b9"
          strokeWidth="1.6"
        />
        <text x="132" y="70" fill="rgba(247,242,231,.6)" fontSize="11">
          光电管
        </text>

        {/* cathode and anode */}
        <rect x="160" y="108" width="10" height="110" rx="3" fill="#e2a54a" />
        <text x="165" y="100" fill="#e2a54a" fontSize="13" textAnchor="middle">
          K
        </text>
        <text x="165" y="238" fill="rgba(247,242,231,.5)" fontSize="10" textAnchor="middle">
          阴极
        </text>
        <rect x="310" y="108" width="10" height="110" rx="3" fill="#8fc6b9" />
        <text x="315" y="100" fill="#8fc6b9" fontSize="13" textAnchor="middle">
          A
        </text>
        <text x="315" y="238" fill="rgba(247,242,231,.5)" fontSize="10" textAnchor="middle">
          阳极
        </text>

        {/* electrons */}
        {[170, 200, 230].map((x, index) => (
          <g key={x}>
            <circle cx={x} cy={162 + index * 8} r="4" fill="#f4efe2" />
            <text
              x={x}
              y={156 + index * 8}
              fill="rgba(247,242,231,.75)"
              fontSize="10"
              textAnchor="middle"
            >
              e⁻
            </text>
          </g>
        ))}
        <line
          x1="178"
          y1="196"
          x2="300"
          y2="196"
          stroke="rgba(247,242,231,.45)"
          strokeWidth="1"
          markerEnd="url(#photoelectric-paper)"
        />
        <text x="240" y="218" fill="rgba(247,242,231,.55)" fontSize="10" textAnchor="middle">
          光电子
        </text>

        {/* wiring */}
        <line x1="165" y1="246" x2="165" y2="320" stroke="rgba(247,242,231,.55)" strokeWidth="1.2" />
        <line x1="315" y1="246" x2="315" y2="320" stroke="rgba(247,242,231,.55)" strokeWidth="1.2" />
        <line x1="165" y1="320" x2="190" y2="320" stroke="rgba(247,242,231,.55)" strokeWidth="1.2" />
        <rect x="190" y="306" width="54" height="28" rx="5" fill="#0b3d39" stroke="#8fc6b9" strokeWidth="1.2" />
        <text x="217" y="324" fill="#f4efe2" fontSize="9" textAnchor="middle">
          UAK
        </text>
        <line x1="244" y1="320" x2="260" y2="320" stroke="rgba(247,242,231,.55)" strokeWidth="1.2" />
        <rect x="260" y="306" width="54" height="28" rx="5" fill="#0b3d39" stroke="#8fc6b9" strokeWidth="1.2" />
        <text x="287" y="324" fill="#f4efe2" fontSize="10" textAnchor="middle">
          μA
        </text>
        <line x1="314" y1="320" x2="315" y2="320" stroke="rgba(247,242,231,.55)" strokeWidth="1.2" />
        <text x="220" y="344" fill="rgba(247,242,231,.45)" fontSize="10" textAnchor="middle">
          反向电压使光电子减速；电流为零时 UAK = −U0
        </text>
      </svg>
      <figcaption>图 1 · 减速电位法测截止电压的原理示意（依据教材图 3-8-2 重绘）</figcaption>
    </figure>
  );
}
