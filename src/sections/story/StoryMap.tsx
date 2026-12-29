/** Scene 7: the voyage drawn on the chart, for whichever route the visitor has selected. */
import { coastline } from '../../data/coastline';
import { port } from '../../data/ports';
import { seaPaths } from '../../data/seaPaths';
import { useBooking } from '../../hooks/useBooking';
import { MOBILE, useMedia } from '../../hooks/useMedia';

// same equirectangular projection as the coastline: 2 units per degree
const xy = (lon: number, lat: number): [number, number] => [(lon + 180) * 2, (90 - lat) * 2];

export function StoryMap() {
  const { route } = useBooking();
  const mobile = useMedia(MOBILE);
  const origin = port(route.origin), destination = port(route.destination);
  const path = [xy(origin.lon, origin.lat), ...seaPaths[route.id].map(([a, b]) => xy(a, b)), xy(destination.lon, destination.lat)];
  const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]);
  const w = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 1.95) + (mobile ? 14 : 26);
  const h = w / 1.4;
  // desktop leaves room on the left for the caption; on phones the chart sits below it
  const view = [(Math.max(...xs) + Math.min(...xs)) / 2 - w * (mobile ? 0.5 : 0.6), (Math.max(...ys) + Math.min(...ys)) / 2 - h / 2, w * (mobile ? 1 : 1.15), h];
  const d = 'M' + path.map((p) => p.join(' ')).join('L');
  const unit = w / (mobile ? 70 : 110);
  return (
    <svg className="story-map" viewBox={view.join(' ')} aria-hidden="true">
      <path d={coastline} className="map-land" />
      <path d={d} className="map-planned" />
      <path d={d} className="map-sailed" pathLength={1} strokeWidth={unit * 0.55} />
      {[route.origin, route.destination].map((name, i) => {
        const p = port(name);
        const [x, y] = xy(p.lon, p.lat);
        return (
          <g key={name} className={i ? 'map-port destination' : 'map-port'}>
            {i === 1 && <circle cx={x} cy={y} r={unit * 3} className="map-ping" />}
            <circle cx={x} cy={y} r={unit * 0.9} />
            <text x={x} y={y - unit * 2.4} fontSize={unit * 2.8} strokeWidth={unit * 0.8}>{name}</text>
          </g>
        );
      })}
      <g className="map-ship" data-scale={unit}><path d="M2.6 0L1 1.1H-2.4V-1.1H1Z" /></g>
    </svg>
  );
}
