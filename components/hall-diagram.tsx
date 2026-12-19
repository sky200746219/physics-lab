export function HallDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 500 330"
        role="img"
        aria-label="霍尔元件原理示意图：磁场 B 垂直穿过半导体薄片，工作电流 I_S 沿薄片方向流动，在两侧产生霍尔电压 V_H。"
      >
        <defs>
          <marker
            id="arrow-amber"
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
            id="arrow-paper"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f4efe2" />
          </marker>
          <pattern
            id="diagram-grid"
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
        </defs>

        <rect width="500" height="330" fill="transparent" />
        <rect width="500" height="330" fill="url(#diagram-grid)" />

        {[170, 250, 330].map((x) => (
          <line
            key={x}
            x1={x}
            y1="282"
            x2={x}
            y2="74"
            stroke="#e2a54a"
            strokeWidth="1.6"
            strokeDasharray="7 5"
            markerEnd="url(#arrow-amber)"
            opacity="0.9"
          />
        ))}

        <rect
          x="120"
          y="112"
          width="270"
          height="126"
          rx="7"
          fill="#194b47"
          stroke="#8fc6b9"
          strokeWidth="1.4"
        />
        <rect
          x="120"
          y="112"
          width="270"
          height="126"
          rx="7"
          fill="none"
          stroke="rgba(255,255,255,.1)"
          strokeWidth="5"
        />

        <rect x="246" y="102" width="18" height="10" rx="2" fill="#f4efe2" />
        <rect x="246" y="238" width="18" height="10" rx="2" fill="#f4efe2" />
        <line x1="255" y1="92" x2="255" y2="104" stroke="#f4efe2" strokeWidth="1.4" />
        <line x1="255" y1="248" x2="255" y2="260" stroke="#f4efe2" strokeWidth="1.4" />
        <circle cx="255" cy="82" r="11" fill="none" stroke="#f4efe2" strokeWidth="1.3" />
        <text x="255" y="87" textAnchor="middle" fill="#f4efe2" fontSize="14">
          V
        </text>
        <line x1="255" y1="260" x2="255" y2="269" stroke="#f4efe2" strokeWidth="1.3" />
        <circle cx="255" cy="276" r="4" fill="none" stroke="#f4efe2" strokeWidth="1.2" />

        <line
          x1="78"
          y1="175"
          x2="432"
          y2="175"
          stroke="#f4efe2"
          strokeWidth="1.7"
          markerEnd="url(#arrow-paper)"
        />
        <text
          x="76"
          y="163"
          fill="#f4efe2"
          fontSize="18"
          fontFamily="Cascadia Code, Consolas, monospace"
        >
          I
          <tspan fontSize="11" dy="2">S</tspan>
        </text>

        {[150, 190, 350, 390].map((x) => (
          <g key={`plus-${x}`}>
            <text x={x} y="141" fill="#f1c987" fontSize="20" textAnchor="middle">
              +
            </text>
            <text x={x} y="222" fill="#9dd3c7" fontSize="22" textAnchor="middle">
              −
            </text>
          </g>
        ))}

        <text
          x="338"
          y="64"
          fill="#e2a54a"
          fontSize="20"
          fontFamily="Cascadia Code, Consolas, monospace"
        >
          B
        </text>
        <text
          x="92"
          y="309"
          fill="rgba(247,242,231,.55)"
          fontSize="10.5"
          fontFamily="PingFang SC, Microsoft YaHei, sans-serif"
        >
          B 垂直穿过薄片 · 载流子受洛伦兹力偏转
        </text>
        <text
          x="410"
          y="309"
          fill="rgba(247,242,231,.55)"
          fontSize="10.5"
          textAnchor="end"
          fontFamily="PingFang SC, Microsoft YaHei, sans-serif"
        >
          厚度 d · 宽度 b
        </text>

        <line x1="120" y1="256" x2="390" y2="256" stroke="rgba(247,242,231,.3)" strokeWidth="1" />
        <line x1="120" y1="252" x2="120" y2="260" stroke="rgba(247,242,231,.3)" strokeWidth="1" />
        <line x1="390" y1="252" x2="390" y2="260" stroke="rgba(247,242,231,.3)" strokeWidth="1" />
        <text x="255" y="272" fill="rgba(247,242,231,.45)" fontSize="11" textAnchor="middle">
          b
        </text>

        <text
          x="255"
          y="164"
          fill="rgba(247,242,231,.72)"
          fontSize="13"
          textAnchor="middle"
          fontFamily="PingFang SC, Microsoft YaHei, sans-serif"
        >
          霍尔元件
        </text>
        <text
          x="278"
          y="86"
          fill="#f4efe2"
          fontSize="14"
          fontFamily="Cascadia Code, Consolas, monospace"
        >
          V
          <tspan fontSize="9" dy="2">H</tspan>
        </text>
      </svg>
      <figcaption>图 1 · 霍尔效应原理示意图（依据教材图 2-22-2 重绘）</figcaption>
    </figure>
  );
}
