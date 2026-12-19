const WAVE_POINTS = Array.from({ length: 161 }, (_, index) => {
  const x = 100 + (360 * index) / 160;
  const y = 176 - 58 * Math.sin((index / 160) * Math.PI * 4);
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}).join(" ");

export function OscilloscopeDiagram() {
  return (
    <figure className="diagram-card">
      <svg
        viewBox="0 0 560 350"
        role="img"
        aria-label="示波器荧光屏示意图：网格上显示稳定的正弦波形，纵轴每格代表电压，横轴每格代表时间，可用格数乘以灵敏度得到峰峰值和周期。"
      >
        <defs>
          <pattern
            id="oscilloscope-grid"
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

        <rect width="560" height="350" fill="transparent" />
        <rect width="560" height="350" fill="url(#oscilloscope-grid)" />

        {/* screen */}
        <rect
          x="78"
          y="46"
          width="404"
          height="244"
          rx="28"
          fill="#081f1e"
          stroke="#8fc6b9"
          strokeWidth="1.6"
        />
        <rect x="98" y="66" width="364" height="204" rx="8" fill="#0a2826" />

        {/* graticule */}
        {Array.from({ length: 10 }, (_, index) => (
          <line
            key={`v-${index}`}
            x1={98 + index * 40.44}
            y1="66"
            x2={98 + index * 40.44}
            y2="270"
            stroke="rgba(143,198,185,.18)"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: 9 }, (_, index) => (
          <line
            key={`h-${index}`}
            x1="98"
            y1={66 + index * 25.5}
            x2="462"
            y2={66 + index * 25.5}
            stroke="rgba(143,198,185,.18)"
            strokeWidth="1"
          />
        ))}

        {/* waveform */}
        <polyline
          points={WAVE_POINTS}
          fill="none"
          stroke="#e2a54a"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* peak-to-peak */}
        <line x1="112" y1="118" x2="112" y2="234" stroke="#f4efe2" strokeWidth="1" markerStart="url(#oscilloscope-arrow)" markerEnd="url(#oscilloscope-arrow)" />
        <text x="118" y="180" fill="rgba(247,242,231,.7)" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          U
          <tspan fontSize="8" dy="2">pp</tspan>
        </text>

        {/* period */}
        <line x1="145" y1="282" x2="235" y2="282" stroke="#e2a54a" strokeWidth="1" markerStart="url(#oscilloscope-amber)" markerEnd="url(#oscilloscope-amber)" />
        <text x="190" y="298" fill="#e2a54a" fontSize="11" textAnchor="middle" fontFamily="Cascadia Code, Consolas, monospace">
          T
        </text>

        {/* panel labels */}
        <text x="78" y="30" fill="rgba(247,242,231,.65)" fontSize="11" fontFamily="Cascadia Code, Consolas, monospace">
          CH1 1 V / DIV
        </text>
        <text x="482" y="30" fill="rgba(247,242,231,.45)" fontSize="10" textAnchor="end">
          TRIGGER · CH1
        </text>
        <text x="78" y="316" fill="rgba(247,242,231,.55)" fontSize="10.5">
          VOLTS/DIV = 1 V/div
        </text>
        <text x="482" y="316" fill="rgba(247,242,231,.55)" fontSize="10.5" textAnchor="end">
          TIME/DIV = 0.5 ms/div
        </text>
        <text x="280" y="340" fill="rgba(247,242,231,.4)" fontSize="10" textAnchor="middle">
          稳定触发后，波形在屏幕上不再左右移动
        </text>

        <defs>
          <marker
            id="oscilloscope-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f4efe2" />
          </marker>
          <marker
            id="oscilloscope-amber"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#e2a54a" />
          </marker>
        </defs>
      </svg>
      <figcaption>图 1 · 示波器屏幕上的正弦波形与电压、周期测量（依据教材图 2-20-4 重绘）</figcaption>
    </figure>
  );
}
