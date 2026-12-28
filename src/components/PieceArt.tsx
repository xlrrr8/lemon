import type { PieceColor, PieceType } from '@/lib/chess';

// Club pieces share the same viewBox, including the margin inside each square.
const shade = { fill: '#572900', fillOpacity: 0.12, stroke: 'none' };
const artwork = {
  pawn: (
    <>
      <path d="M66 85 Q63 105 41 127 H119 Q97 105 94 85Z" />
      <path {...shade} d="M86 87 H92 Q96 107 115 125 H101 Q88 106 86 87Z" />
      <circle cx="80" cy="52" r="23" />
      <rect x="55" y="72" width="50" height="14" rx="7" />
      <rect x="34" y="125" width="92" height="14" rx="7" />
    </>
  ),
  rook: (
    <>
      <path d="M51 65 Q52 96 38 125 H122 Q108 96 109 65Z" />
      <path {...shade} d="M96 68 H107 Q107 96 119 122 H105 Q93 95 96 68Z" />
      <path d="M34 30 H58 V44 H68 V30 H92 V44 H102 V30 H126 V55 Q126 66 115 66 H45 Q34 66 34 55Z" />
    </>
  ),
  knight: (
    <>
      <path d="M72 25 C117 24 148 70 118 118 L105 100Z" />
      <path d="M43 126 C46 93 76 90 81 62 C73 79 58 70 50 82
        C43 94 26 84 28 72 Q28 68 33 62 L51 36 Q55 31 60 29
        C53 8 62 9 68 23 C65 9 76 8 80 29
        C132 50 110 104 119 126Z" />
      <path {...shade} d="M81 32 C128 52 110 103 116 123 H99 C109 89 111 55 81 32Z" />
      <path fill="#0b0d12" stroke="none" d="M53 50 Q55 44 63 44 Q60 50 53 50Z M36 86 L41 80 L39 87Z" />
    </>
  ),
  bishop: (
    <>
      <path d="M46 126 C23 88 50 63 73 34 A13 13 0 1 1 87 34
        L101 51 L75 86 Q73 91 79 90 L106 57 Q140 99 114 126Z" />
      <path {...shade} d="M113 71 Q134 99 111 124 H97 Q119 98 113 71Z" />
    </>
  ),
  queen: (
    <>
      <path d="M39 125 L22 52 L49 73 L46 37 L68 67 L80 27 L92 67 L114 37 L111 73 L138 52 L121 125Z" />
      <path {...shade} d="M133 61 L119 122 H99Z" />
      {[[22, 51], [47, 36], [80, 27], [113, 36], [138, 51]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="10.5" />
      ))}
    </>
  ),
  king: (
    <>
      <path fillRule="evenodd" d="M39 126 C-10 77 21 39 57 55 Q59 43 73 39
        V33 H61 V20 H73 V10 H87 V20 H99 V33 H87 V39 Q101 43 103 55
        C139 39 170 77 121 126Z
        M69 108 C69 84 46 69 40 77 C33 85 55 103 69 108Z
        M91 108 C91 84 114 69 120 77 C127 85 105 103 91 108Z" />
      <path {...shade} d="M130 58 Q157 78 119 123 H108 Q143 84 130 58Z" />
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
      fill={color === 'white' ? '#ffefcf' : '#ff900b'}
      stroke="#09090b" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      {artwork[type]}
      {type !== 'pawn' && (
        <path d="M31 145 Q24 145 27 135 C31 112 129 112 133 135 Q136 145 129 145Z" />
      )}
    </svg>
  );
}
