export function NewtonDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 540 340"
        role="img"
        aria-label="牛顿环原理示意图：平凸透镜放在平面玻璃板上，透镜凸面与玻璃板之间形成空气薄膜，单色光垂直入射后形成同心等厚干涉环。"
      >
        <defs>
          <pattern
            id="newton-grid"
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
            id="newton-arrow"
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
            id="newton-paper"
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

        <rect width="540" height="340" fill="transparent" />
        <rect width="540" height="340" fill="url(#newton-grid)" />

        {/* incident light */}
        {[86, 126, 166, 206].map((x) => (
          <line
            key={x}
            x1={x}
            y1="34"
            x2={x}
            y2="62"
            stroke="#e2a54a"
            strokeWidth="1.4"
            strokeDasharray="5 4"
            markerEnd="url(#newton-arrow)"
            opacity="0.85"
          />
        ))}
        <text x="228" y="38" fill="#e2a54a" fontSize="12" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
          单色光
        </text>

        {/* plano-convex lens */}
        <path
          d="M 58 70 L 226 70 L 226 118 Q 142 206 58 118 Z"
          fill="#194b47"
          stroke="#8fc6b9"
          strokeWidth="1.4"
        />
        <line x1="58" y1="70" x2="226" y2="70" stroke="rgba(255,255,255,.35)" strokeWidth="1" />
        <text x="86" y="94" fill="rgba(247,242,231,.72)" fontSize="13" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
          平凸透镜 A
        </text>

        {/* glass plate */}
        <rect
          x="42"
          y="204"
          width="202"
          height="19"
          rx="2"
          fill="#0b3d39"
          stroke="#8fc6b9"
          strokeWidth="1.3"
        />
        <text x="88" y="218" fill="rgba(247,242,231,.68)" fontSize="12" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
          平面玻璃板 B
        </text>

        {/* air film labels */}
        <line x1="142" y1="174" x2="142" y2="204" stroke="rgba(247,242,231,.35)" strokeWidth="1" />
        <text x="152" y="193" fill="rgba(247,242,231,.55)" fontSize="10.5">
          空气膜
        </text>

        {/* radius and thickness */}
        <line x1="142" y1="160" x2="200" y2="160" stroke="#f4efe2" strokeWidth="1.1" markerEnd="url(#newton-paper)" />
        <text x="170" y="152" fill="#f4efe2" fontSize="11" textAnchor="middle" fontFamily="Cascadia Code, Consolas, monospace">
          r
          <tspan fontSize="8" dy="2">m</tspan>
        </text>
        <line x1="230" y1="164" x2="230" y2="204" stroke="#e2a54a" strokeWidth="1.1" />
        <text x="238" y="191" fill="#e2a54a" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          d
          <tspan fontSize="8" dy="2">m</tspan>
        </text>
        <text x="238" y="114" fill="rgba(247,242,231,.7)" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          R
        </text>
        <path
          d="M 226 76 Q 246 132 226 190"
          fill="none"
          stroke="rgba(247,242,231,.35)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* rings top view */}
        <line x1="310" y1="44" x2="310" y2="268" stroke="rgba(255,255,255,.14)" strokeWidth="1" />
        <circle cx="432" cy="166" r="16" fill="#0b3d39" stroke="#e2a54a" strokeWidth="1.2" />
        {[28, 40, 52, 64, 76].map((radius, index) => (
          <circle
            key={radius}
            cx="432"
            cy="166"
            r={radius}
            fill="none"
            stroke={index % 2 === 0 ? "#e2a54a" : "rgba(143,198,185,.7)"}
            strokeWidth="1"
            opacity={0.9 - index * 0.08}
          />
        ))}
        <circle cx="432" cy="166" r="4" fill="#f4efe2" />
        <text x="432" y="290" fill="rgba(247,242,231,.55)" fontSize="10.5" textAnchor="middle" fontFamily="PingFang SC, Microsoft YaHei, sans-serif">
          俯视：同心等厚干涉环
        </text>
        <text x="432" y="306" fill="rgba(247,242,231,.38)" fontSize="9.5" textAnchor="middle">
          中央为第零级暗纹
        </text>
        <text x="310" y="44" fill="rgba(247,242,231,.42)" fontSize="9">
          俯视图
        </text>
      </svg>
      <figcaption>图 1 · 牛顿环空气膜与等厚干涉条纹（依据教材图 2-31-2、2-31-3 重绘）</figcaption>
    </figure>
  );
}
