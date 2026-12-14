import type { PieceColor, PieceType } from '@/lib/chess';

// Coordinates include the padding around each piece within a 160-unit square.
const artwork = {
  pawn: (
    <g transform="translate(80 80) scale(.31) translate(-295 -320)" strokeWidth="8">
      <path d="M247 300 C242 390 187 403 178 468 Q174 496 198 496 H392 Q417 496 412 468 C403 403 348 390 343 300Z" />
      <path d="M244 246 C217 250 210 289 240 302 C268 316 321 317 350 302 C380 289 373 250 346 246Z" />
      <ellipse cx="294" cy="206" rx="64" ry="63" />
    </g>
  ),
  rook: (
    <>
      <path d="M52 48 H108 V100 Q108 106 115 111 V122 H45 V111 Q52 106 52 100Z" />
      <path d="M40 26 Q40 20 46 20 H54 Q60 20 60 26 V32 H70 V25 Q70 20 76 20 H84 Q90 20 90 25 V32 H100 V26 Q100 20 106 20 H114 Q120 20 120 26 V41 Q120 52 108 52 H52 Q40 52 40 41Z" />
      <rect x="34" y="117" width="92" height="23" rx="11" />
      <path fill="#502500" fillOpacity=".14" stroke="none" d="M96 54 H106 V101 Q106 108 113 112 V115 H103 Q96 110 96 101Z M99 119 H115 A9 9 0 0 1 115 138 H99 Q109 129 99 119Z" />
    </>
  ),
  knight: (
    <>
      <path d="M63 42 Q57 18 71 31 Q75 11 87 36 C128 54 143 108 128 135 Q125 141 118 141 H56 C32 141 45 105 62 94 Q76 84 77 76 C61 84 57 78 47 87 C36 97 16 81 29 68Z" />
      <path fill="#502500" fillOpacity=".14" stroke="none" d="M89 44 C125 64 141 116 124 137 H92 C121 112 116 68 89 44Z" />
      <path fill="none" strokeWidth="2.5" d="M88 45 Q132 87 113 132 M40 89 L47 81" />
      <path fill="#101116" stroke="none" d="M59 53 Q66 44 70 52 Q66 61 59 53Z" />
      <circle cx="36" cy="76" r="2.4" stroke="none" fill="#101116" />
    </>
  ),
  bishop: (
    <>
      <path d="M62 98 C39 66 56 48 72 35 A10 10 0 1 1 88 35 C104 48 121 66 98 98Z" />
      <path fill="#502500" fillOpacity=".14" stroke="none" d="M89 39 Q119 69 96 94 L84 92 Q106 68 89 39Z" />
      <path d="M69 79 L92 48" strokeWidth="3" />
      <path d="M60 108 Q48 93 80 93 Q112 93 100 108Z" />
      <path d="M80 107 C53 107 32 115 40 133 C48 149 75 133 59 122 Q72 121 80 115 Q88 121 101 122 C85 133 112 149 120 133 C128 115 107 107 80 107Z" />
    </>
  ),
  queen: (
    <>
      <path d="M44 112 L30 60 L58 88 L52 45 L71 84 L80 36 L89 84 L108 45 L102 88 L130 60 L116 112Z" />
      {[30, 52, 80, 108, 130].map((x, i) => (
        <circle key={x} cx={x} cy={[57, 43, 35, 43, 57][i]} r="9.5" />
      ))}
      <path fill="#502500" fillOpacity=".14" stroke="none" d="M125 71 L115 106 L103 102Z" />
    </>
  ),
  king: (
    <>
      <path fillRule="evenodd" d="M44 112 L42 105 C-1 80 37 29 73 65 V52 L76 46 V34 H68 V25 H76 V14 H84 V25 H92 V34 H84 V46 L87 52 V65 C123 29 161 80 118 105 L116 112Z
        M68 94 C74 60 30 71 55 97Z M92 94 C86 60 130 71 105 97Z" />
      <path fill="#502500" fillOpacity=".14" stroke="none" d="M116 59 Q146 80 114 105 L106 102 Q132 86 116 59Z" />
    </>
  ),
};

interface PieceArtProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
}

export function PieceArt({ type, color, className = 'w-full h-full' }: PieceArtProps) {
  return (
    <svg viewBox="0 0 160 160" role="img" aria-label={`${color} ${type}`}
      className={`pointer-events-none ${className}`}
      fill={color === 'white' ? '#f9e8cf' : '#ff900b'}
      stroke="#0b0d12" strokeWidth="3.8" strokeLinejoin="round" strokeLinecap="round">
      {artwork[type]}
      {(type === 'queen' || type === 'king') && (
        <g transform={type === 'king' ? 'translate(0 5)' : undefined}>
          <path d="M40 120 C21 93 139 93 120 120Z" />
          <path d="M46 138 C29 136 32 118 47 116 Q80 110 113 116 C128 118 131 136 114 138 Q80 142 46 138Z" />
          <path fill="#502500" fillOpacity=".14" stroke="none" d="M103 117 Q135 122 113 136 L97 137 Q113 128 103 117Z" />
        </g>
      )}
    </svg>
  );
}
