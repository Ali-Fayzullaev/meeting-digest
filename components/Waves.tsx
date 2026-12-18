// Переплетённые линии по краям формы. Рисуются на сервере.
export function Waves() {
  return (
    <div className="waves" aria-hidden="true">
      <svg viewBox="0 0 1440 440" preserveAspectRatio="none" fill="none" stroke="currentColor">
        {Array.from({ length: 38 }, (_, i) => (
          <path key={i} strokeWidth=".95" d={`
            M-10 ${174 + i * 5}
            C138 ${-59 + i * 13} 160 ${382 - i * 10} 410 ${270 - i * 2}
            M1030 ${230 + i * 3}
            C1280 ${445 - i * 9} 1260 ${-70 + i * 9} 1450 ${115 + i * 6}
          `} />
        ))}
        <g strokeDasharray="1 6" strokeLinecap="round" opacity=".65">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`
              M-10 ${85 + i * 10}
              C208 ${50 + i * 8} 142 ${440 - i * 5} 415 345
              M1010 260 C1240 ${300 + i * 6} 1340 ${40 + i * 7} 1450 ${42 + i * 10}
            `} />
          ))}
        </g>
      </svg>
    </div>
  );
}
