import { useId } from 'react';
import { cn } from '../lib/cn';

const BARS = [
  [0, 7, 9],
  [6, 3, 13],
  [12, 0, 16],
];

/** APV bars and contactless waves, printed on every illustration. */
function Print({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {BARS.map(([bx, by, h]) => (
        <rect key={bx} x={bx} y={by} width={4} height={h} rx={1.2} fill="#e4b34c" />
      ))}
      <g fill="none" stroke="#ccdab0" strokeWidth={1.9} strokeLinecap="round" transform="translate(26 0)">
        <path d="M0 5a4.5 4.5 0 0 1 0 6" />
        <path d="M4 2.4a8.6 8.6 0 0 1 0 11.2" />
        <path d="M8 -0.2a12.8 12.8 0 0 1 0 16.4" />
      </g>
    </g>
  );
}

const EDGE = 'rgba(234,240,245,0.2)';

const SHAPES = {
  card: (fill) => (
    <g transform="rotate(-8)">
      <rect x={-66} y={-42} width={132} height={84} rx={9} fill={fill} stroke={EDGE} />
      <Print x={-54} y={-30} />
      <rect x={34} y={12} width={20} height={15} rx={3.5} fill="#e4b34c" opacity={0.85} />
      <path d="M-54 22h46M-54 29h28" stroke="rgba(234,240,245,0.35)" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  bracelet: (fill) => (
    <g>
      <ellipse cx={0} cy={-6} rx={62} ry={34} fill="none" stroke="#0a1118" strokeWidth={19} />
      <ellipse cx={0} cy={-6} rx={62} ry={34} fill="none" stroke={EDGE} strokeWidth={20} opacity={0.5} />
      <ellipse cx={0} cy={-6} rx={62} ry={34} fill="none" stroke={fill} strokeWidth={18} />
      <rect x={-31} y={11} width={62} height={34} rx={11} fill={fill} stroke={EDGE} />
      <Print x={-19} y={20} />
    </g>
  ),
  sticker: (fill) => (
    <g>
      <circle r={46} fill={fill} stroke={EDGE} />
      <circle r={39} fill="none" stroke="rgba(180,198,143,0.35)" strokeDasharray="2 5" />
      <path d="M18 42.3A46 46 0 0 0 42.3 18L24 22Z" fill="#c5d0db" opacity={0.8} />
      <Print x={-23} y={-12} scale={1.2} />
    </g>
  ),
  keychain: (fill) => (
    <g transform="rotate(10)">
      <circle cy={-46} r={15} fill="none" stroke="#c5d0db" strokeWidth={3.6} opacity={0.75} />
      <rect x={-31} y={-37} width={62} height={82} rx={20} fill={fill} stroke={EDGE} />
      <circle cy={-25} r={5} fill="#070c12" stroke={EDGE} />
      <Print x={-19} y={0} />
    </g>
  ),
};

// Where each product goes when several are drawn together: [x, y, scale]
const LAYOUTS = {
  1: [[0, 0, 1]],
  2: [
    [-58, -2, 0.8],
    [62, 4, 0.8],
  ],
  3: [
    [-92, 0, 0.72],
    [6, -4, 0.72],
    [98, 4, 0.72],
  ],
  4: [
    [-137, 0, 0.68],
    [-38, 4, 0.6],
    [55, -2, 0.7],
    [132, 2, 0.7],
  ],
};

/** Illustration of a product (or of everything in a kit), used until APV uploads its photo. */
export function ProductArt({ contents, className }) {
  const id = `art-${useId().replace(/:/g, '')}`;
  const types = contents.map((c) => c.type).filter((type) => SHAPES[type]).slice(0, 4);
  const wide = types.length > 2;
  return (
    <svg viewBox={wide ? '-190 -78 380 156' : '-120 -80 240 160'} aria-hidden="true" className={cn('size-full', className)}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a3f54" />
          <stop offset="0.5" stopColor="#152230" />
          <stop offset="1" stopColor="#0a1118" />
        </linearGradient>
      </defs>
      {types.map((type, i) => {
        const [x, y, scale] = LAYOUTS[types.length][i];
        return (
          <g key={type} transform={`translate(${x} ${y}) scale(${scale})`}>
            {SHAPES[type](`url(#${id})`)}
          </g>
        );
      })}
    </svg>
  );
}
