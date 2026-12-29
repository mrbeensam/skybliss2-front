/** Container spreader: steel frame locked into the four top corner castings, hung on four cables. */
import { P, pts } from '../../utils/iso';
import { Box } from '../ui/Iso';

export function Spreader({ x, y, z, l, w }: { x: number; y: number; z: number; l: number; w: number }) {
  const hx = x + l / 2, hy = y + w / 2;
  const corners: [number, number][] = [[x, y], [x + l, y], [x, y + w], [x + l, y + w]];
  const heads: [number, number][] = [[hx - 9, hy - 6], [hx + 9, hy - 6], [hx - 9, hy + 6], [hx + 9, hy + 6]];
  return (
    <g pointerEvents="none">
      {/* cables run far above the frame so they always reach the top of the view */}
      <g stroke="#17212b" strokeWidth="1.1">
        {heads.map(([a, b], i) => {
          const p = P(a, b, z + 24);
          return <line key={i} x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] - 800} />;
        })}
      </g>
      <polygon points={pts([x, y, z + 3], [x + l, y, z + 3], [x + l, y + w, z + 3], [x, y + w, z + 3])} fill="none" stroke="#3f4952" strokeWidth="4" />
      <polyline points={pts([x, y, z + 5], [x + l, y + w, z + 5])} stroke="#56616b" strokeWidth="2" />
      <polyline points={pts([x + l, y, z + 5], [x, y + w, z + 5])} stroke="#56616b" strokeWidth="2" />
      {corners.map(([a, b], i) => <Box key={i} x={a - 2.5} y={b - 2.5} z={z} l={5} w={5} h={8} tone="mustard" />)}
      {heads.map(([a, b], i) => <polyline key={i} points={pts([a, b, z + 24], corners[i] ? [corners[i][0], corners[i][1], z + 7] : [a, b, z])} stroke="#3f4952" strokeWidth="1.4" />)}
      <Box x={hx - 12} y={hy - 8} z={z + 18} l={24} w={16} h={8} tone="steel" />
    </g>
  );
}
