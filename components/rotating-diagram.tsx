export function RotatingDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 560 350"
        role="img"
        aria-label="旋转液体测重力加速度示意图：圆桶内液面形成抛物面，激光束经过水平屏幕照到 x0 = R/√2 的液面，反射到屏幕上的 C 点，用屏幕高度 H、静止液面高度 h 和光点距离 d 求重力加速度。"
      >
        <defs>
          <pattern
            id="rotating-grid"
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
            id="rotating-arrow"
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
            id="rotating-paper"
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
        <rect width="560" height="350" fill="url(#rotating-grid)" />

        {/* container */}
        <line x1="80" y1="120" x2="80" y2="312" stroke="rgba(247,242,231,.55)" strokeWidth="1.5" />
        <line x1="420" y1="120" x2="420" y2="312" stroke="rgba(247,242,231,.55)" strokeWidth="1.5" />
        <line x1="80" y1="312" x2="420" y2="312" stroke="rgba(247,242,231,.55)" strokeWidth="1.5" />

        {/* liquid */}
        <path
          d="M 80 128 Q 250 238 420 128 L 420 312 L 80 312 Z"
          fill="rgba(13,92,84,.55)"
          stroke="#8fc6b9"
          strokeWidth="1.6"
        />

        {/* axis */}
        <line
          x1="250"
          y1="26"
          x2="250"
          y2="312"
          stroke="rgba(247,242,231,.35)"
          strokeWidth="1"
          strokeDasharray="6 5"
        />
        <text x="258" y="38" fill="rgba(247,242,231,.55)" fontSize="10">
          转轴 ω
        </text>

        {/* static level h */}
        <line
          x1="64"
          y1="150"
          x2="436"
          y2="150"
          stroke="rgba(247,242,231,.32)"
          strokeWidth="1"
          strokeDasharray="4 5"
        />
        <text x="444" y="154" fill="rgba(247,242,231,.55)" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          h
        </text>

        {/* screen and laser points */}
        <line x1="300" y1="40" x2="448" y2="40" stroke="#f4efe2" strokeWidth="2.4" />
        <text x="454" y="44" fill="rgba(247,242,231,.68)" fontSize="11">
          屏幕
        </text>
        <line
          x1="370"
          y1="40"
          x2="370"
          y2="151"
          stroke="#e2a54a"
          strokeWidth="1.4"
          strokeDasharray="5 4"
          markerEnd="url(#rotating-arrow)"
        />
        <line
          x1="370"
          y1="151"
          x2="330"
          y2="40"
          stroke="#e2a54a"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle cx="370" cy="40" r="3.2" fill="#e2a54a" />
        <circle cx="330" cy="40" r="3.2" fill="#f4efe2" />
        <text x="374" y="31" fill="#e2a54a" fontSize="10">
          B
        </text>
        <text x="320" y="31" fill="#f4efe2" fontSize="10">
          C
        </text>
        <line
          x1="330"
          y1="22"
          x2="370"
          y2="22"
          stroke="rgba(247,242,231,.55)"
          strokeWidth="1"
          markerStart="url(#rotating-paper)"
          markerEnd="url(#rotating-paper)"
        />
        <text x="350" y="15" fill="rgba(247,242,231,.7)" fontSize="10" textAnchor="middle" fontFamily="Cascadia Code, Consolas, monospace">
          d
        </text>

        {/* dimensions */}
        <line x1="250" y1="330" x2="420" y2="330" stroke="rgba(247,242,231,.4)" strokeWidth="1" />
        <line x1="250" y1="326" x2="250" y2="334" stroke="rgba(247,242,231,.4)" strokeWidth="1" />
        <line x1="420" y1="326" x2="420" y2="334" stroke="rgba(247,242,231,.4)" strokeWidth="1" />
        <text x="335" y="344" fill="rgba(247,242,231,.6)" fontSize="10.5" textAnchor="middle">
          R
        </text>

        <line x1="60" y1="150" x2="60" y2="312" stroke="rgba(247,242,231,.35)" strokeWidth="1" markerStart="url(#rotating-paper)" markerEnd="url(#rotating-paper)" />
        <text x="48" y="234" fill="rgba(247,242,231,.55)" fontSize="10.5" textAnchor="middle">
          h
        </text>
        <line x1="476" y1="40" x2="476" y2="312" stroke="rgba(247,242,231,.35)" strokeWidth="1" markerStart="url(#rotating-paper)" markerEnd="url(#rotating-paper)" />
        <text x="488" y="180" fill="rgba(247,242,231,.55)" fontSize="10.5" textAnchor="middle">
          H
        </text>

        {/* delta h */}
        <line x1="92" y1="128" x2="92" y2="185" stroke="#e2a54a" strokeWidth="1.1" markerStart="url(#rotating-arrow)" markerEnd="url(#rotating-arrow)" />
        <text x="100" y="164" fill="#e2a54a" fontSize="10.5" fontFamily="Cascadia Code, Consolas, monospace">
          Δh
        </text>

        {/* x0 marker */}
        <line x1="250" y1="306" x2="370" y2="306" stroke="rgba(247,242,231,.32)" strokeWidth="1" strokeDasharray="4 4" />
        <text x="310" y="321" fill="rgba(247,242,231,.55)" fontSize="10" textAnchor="middle" fontFamily="Cascadia Code, Consolas, monospace">
          x₀ = R/√2
        </text>

        <text x="280" y="22" fill="rgba(247,242,231,.42)" fontSize="9.5" textAnchor="middle">
          水平屏幕
        </text>
        <text x="78" y="340" fill="rgba(247,242,231,.38)" fontSize="9.5">
          y = y₀ + ω²x² / (2g)
        </text>
      </svg>
      <figcaption>图 1 · 旋转液面抛物面与斜率法测重力加速度示意图（依据教材图 3-14-3 重绘）</figcaption>
    </figure>
  );
}
