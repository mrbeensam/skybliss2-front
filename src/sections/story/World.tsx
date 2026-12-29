import { memo } from 'react';
import { Box, Cargo } from '../../components/ui/Iso';
import { Truck } from '../../components/ui/Scenes';
import { ShipModel, WATER } from '../../components/vessel/VesselArt';
import { P, pts } from '../../utils/iso';
import { Barrier, Forklift, Office, Piece, Stacks, Warehouse, crane, type Extent } from './art';
import { SHIP_SCALE, SHIP_Y, box, camera, deck, doorAngle, ease, forklift, openSea, shipX, spreader, truckX } from './timeline';

const roads = [...Array.from({ length: 11 }, (_, i) => -400 + i * 400), ...Array.from({ length: 5 }, (_, i) => 5500 + i * 400)];
const quays = [3000, 3400, 3800, 4200, 5300, 5700, 6100];
const gantries = [
  { id: 'depot', x: 1406, ...{ far: -140, near: 130, reach: 150, h: 185 } },
  { id: 'origin', x: 3506, ...{ far: -20, near: 128, reach: 390, h: 250 } },
  { id: 'dest', x: 5906, ...{ far: -20, near: 128, reach: 390, h: 250 } },
] as const;

/** Paper trail that follows the cargo. All wording is a sample, not a real document. */
const cards = [
  { at: 0, x: 140, from: 0.15, to: 1, title: 'Rate enquiry', rows: ['Nhava Sheva → Jebel Ali', '20’ Dry container', 'Vessel slot chosen'], step: 0.17 },
  { at: 1, x: 850, from: 1.1, to: 2, title: 'Booking confirmation', rows: ['Carrier space arranged', 'Container allocated', 'Cut-off shared'], step: 0.17 },
  { at: 2, x: 2960, from: 4.15, to: 4.85, title: 'Export customs', rows: ['Commercial invoice', 'Packing list', 'Customs entry'], step: 0.13 },
  { at: 3, x: 3700, from: 5.72, to: 6.15, title: 'Bill of lading', rows: ['Container on board', 'B/L issued'], step: 0.1 },
  { at: 4, x: 6180, y: -170, from: 7.15, to: 8, title: 'Import clearance', rows: ['Documents checked', 'Assessment', 'Released'], step: 0.14 },
  { at: 5, x: 6850, from: 8.4, to: 9.1, title: 'Proof of delivery', rows: ['Cargo received', 'Empty to be returned'], step: 0.06 },
];

export const World = memo(function World({ k }: { k: number }) {
  const s = SHIP_SCALE;
  const shipExtent: Extent = [0, deck.nose * s, 0, deck.beam * s, WATER * s - 10, 190];
  return (
    <div className="world">
      {/* ground: road and quay, in short lengths so only nearby ones are drawn */}
      {roads.map((x) => (
        <Piece key={x} at={x + 200} k={k} layer={1} extent={[x, x + 401, 30, 122, -4, 0]}>
          <polygon points={pts([x, 36, 0], [x + 401, 36, 0], [x + 401, 112, 0], [x, 112, 0])} fill="#4a545d" />
          <path d={`M${P(x, 42)}L${P(x + 401, 42)}M${P(x, 106)}L${P(x + 401, 106)}`} stroke="#e9edf0" strokeWidth="1.6" />
          <path d={`M${P(x, 72)}L${P(x + 400, 72)}`} stroke="#f5efe3" strokeWidth="2.4" strokeDasharray="22 18" />
        </Piece>
      ))}
      {quays.map((x) => (
        <Piece key={x} at={x + 200} k={k} layer={2} extent={[x, x + 401, 126, 144, -56, 4]}>
          <polygon points={pts([x, 140, 0], [x + 401, 140, 0], [x + 401, 140, -54], [x, 140, -54])} fill="#8d8678" />
          <polygon points={pts([x, 130, 0], [x + 401, 130, 0], [x + 401, 140, 0], [x, 140, 0])} fill="#d9a45b" />
          {[40, 160, 280].map((d) => <ellipse key={d} cx={P(x + d, 140, -20)[0]} cy={P(x + d, 140, -20)[1]} rx="10" ry="14" fill="#17212b" />)}
        </Piece>
      ))}

      <Piece at={40} k={k} layer={3} extent={[-80, 130, -110, 20, 0, 130]}><Office x={-60} tone="cream" /></Piece>
      <Piece at={740} k={k} layer={3} extent={[620, 830, -110, 20, 0, 130]}><Office x={640} tone="slate" sign="SKY BLISS" /></Piece>
      <Piece at={1440} k={k} layer={3} extent={[1260, 1620, -115, 10, 0, 140]}><Stacks x={1400} /></Piece>
      <Piece at={2130} k={k} layer={3} extent={[1980, 2240, -140, 10, 0, 100]}><Warehouse x={1990} /></Piece>
      <Piece at={2900} k={k} layer={3} extent={[2910, 2990, -12, 46, 0, 60]}><Barrier x={2975} /></Piece>
      <Piece at={2900} k={k} layer={3} id="arm" extent={[2965, 2990, 30, 120, 0, 110]}>
        <line data-id="armline" x1={P(2975, 38, 24)[0]} y1={P(2975, 38, 24)[1]} x2={P(2975, 108, 24)[0]} y2={P(2975, 108, 24)[1]} stroke="#d9a45b" strokeWidth="6" />
      </Piece>
      <Piece at={6730} k={k} layer={3} extent={[6580, 6860, -140, 10, 0, 100]}><Warehouse x={6590} /></Piece>

      {/* yard ramps behind the trailer at both doors */}
      {[2100, 6700].map((x) => (
        <Piece key={x} at={x} k={k} layer={4} id={`ramp${x}`} extent={[x - 160, x + 6, 48, 90, 0, 20]}>
          <polygon points={pts([x - 76, 54, 0], [x + 4, 54, 18], [x + 4, 86, 18], [x - 76, 86, 0])} fill="#8d959c" stroke="#3f4952" />
          <polygon points={pts([x - 76, 86, 0], [x + 4, 86, 18], [x + 4, 86, 0])} fill="#56616b" />
        </Piece>
      ))}

      {gantries.map((g) => {
        const part = crane(g.x, g.far, g.near, g.reach, g.h);
        const x0 = g.x - 50, x1 = g.x + 150;
        return [
          <Piece key={`${g.id}b`} at={g.x} k={k} layer={4} extent={[x0, x1, g.far - 8, g.far + 8, 0, g.h + 8]}>{part.back}</Piece>,
          <Piece key={`${g.id}f`} at={g.x} k={k} layer={8} extent={[x0, x1, g.near - 10, g.near + 10, 0, g.h + 8]}>{part.front}</Piece>,
          <Piece key={`${g.id}t`} at={g.x} k={k} layer={13} extent={[g.x, g.x + 100, g.far - 26, g.reach + 4, g.h, g.h + 40]}>{part.top}</Piece>,
        ];
      })}

      <Piece id="wake" k={k} layer={6} extent={[-640, 60, -40, deck.beam * s + 40, WATER * s - 4, WATER * s + 4]}>
        <g fill="none" stroke="#eef5f6" strokeLinecap="round">
          <polygon points={pts([0, 40, WATER * s], [0, deck.beam * s - 40, WATER * s], [-600, deck.beam * s + 20, WATER * s], [-600, -20, WATER * s])} fill="url(#foam-fade)" opacity=".4" stroke="none" />
          <path d={`M${P(0, 10, WATER * s)}L${P(-560, -30, WATER * s)}M${P(0, deck.beam * s - 10, WATER * s)}L${P(-560, deck.beam * s + 30, WATER * s)}`} strokeWidth="5" strokeDasharray="38 16 9 14" />
        </g>
      </Piece>
      <Piece id="ship" k={k} layer={9} extent={shipExtent}>
        <g transform={`scale(${s})`}><ShipModel /></g>
      </Piece>

      <Piece id="truck" k={k} layer={5} extent={[-4, 172, 44, 112, 0, 70]}><Truck load={false} /></Piece>
      <Piece id="fork" k={k} layer={6} extent={[-6, 56, -2, 32, 0, 52]}><Forklift /></Piece>

      <Piece id="box" k={k} layer={7} extent={[-30, 112, -26, 58, 0, 40]}>
        <Cargo x={0} y={0} l={98} w={30} h={34} tone="mustard" />
        <g data-id="doors">
          <polygon points={pts([0, 2, 2], [0, 28, 2], [0, 28, 32], [0, 2, 32])} fill="#17212b" />
          <polygon points={pts([0, 2, 2], [0, 28, 2], [18, 28, 2], [18, 2, 2])} fill="#8a6a45" />
          {[0, 1, 2].map((i) => <g key={i} data-id={`load${i}`}><Box x={2} y={3 + i * 8.4} z={3} l={8} w={7.6} h={16 + (i % 2) * 5} tone="cream" /></g>)}
          <polygon data-id="leafA" fill="#c8964f" stroke="#17212b" />
          <polygon data-id="leafB" fill="#b98743" stroke="#17212b" />
        </g>
        <g data-id="seal"><circle cx={P(-1, 16, 14)[0]} cy={P(-1, 16, 14)[1]} r="2.6" fill="#c0392b" stroke="#fffcf6" /></g>
      </Piece>

      {/* spreader and its cables: redrawn as the hoist moves */}
      {gantries.map((g) => (
        <Piece key={g.id} id={`spread-${g.id}`} at={g.x} k={k} layer={12} extent={[-20, 120, -20, 50, -10, 280]}>
          <g stroke="#17212b" strokeWidth="1.2">{[[30, 8], [68, 8], [30, 24], [68, 24]].map(([a, b], i) => <line key={i} data-cable x1={P(a, b)[0]} x2={P(a, b)[0]} y1={P(a, b)[1]} y2={P(a, b)[1]} />)}</g>
          <polygon points={pts([0, 0, 2], [98, 0, 2], [98, 30, 2], [0, 30, 2])} fill="none" stroke="#3f4952" strokeWidth="4" />
          <path d={`M${P(0, 0, 4)}L${P(98, 30, 4)}M${P(98, 0, 4)}L${P(0, 30, 4)}`} stroke="#56616b" strokeWidth="2.4" />
          {[[0, 0], [93, 0], [0, 25], [93, 25]].map(([a, b]) => <Box key={`${a}${b}`} x={a} y={b} l={5} w={5} h={7} tone="mustard" />)}
          <Box x={37} y={7} z={6} l={24} w={16} h={10} tone="steel" />
        </Piece>
      ))}

      {cards.map((c) => (
        <div key={c.title} className="doc" data-card={c.at} style={{ left: P(c.x, c.y ?? -40, 150)[0] * k, top: P(c.x, c.y ?? -40, 150)[1] * k }} aria-hidden="true">
          <p>{c.title} <span>sample</span></p>
          <ul>{c.rows.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      ))}
    </div>
  );
});

/** Draws moment `t` into a stage. Only transforms, opacity and a few attributes change. */
export function createPainter(stage: HTMLElement, k: number, anchor: [number, number]) {
  const q = <T extends Element = HTMLElement>(sel: string) => stage.querySelector<T & HTMLElement>(sel)!;
  const world = q('.world'), sea = q('.story-sea'), ripples = q('.story-ripples');
  const scenery = [...stage.querySelectorAll<SVGElement>('[data-at]')];
  const el = (id: string) => q<SVGElement>(`[data-id="${id}"]`);
  const truck = el('truck'), ship = el('ship'), wake = el('wake'), cargo = el('box'), fork = el('fork'), doors = el('doors'), seal = el('seal');
  const land = scenery.filter((n) => !n.dataset.id?.startsWith('spread'));
  const docs = [...stage.querySelectorAll<HTMLElement>('.doc')];
  const move = (node: HTMLElement | SVGElement, x: number, y: number, z = 0) => {
    const [sx, sy] = P(x, y, z);
    node.style.transform = `translate(${(sx * k).toFixed(2)}px,${(sy * k).toFixed(2)}px)`;
  };
  const show = (node: HTMLElement | SVGElement, on: boolean) => { node.style.visibility = on ? '' : 'hidden'; };
  let lastTruck = NaN;

  return (t: number) => {
    const W = stage.clientWidth, H = stage.clientHeight, cam = camera(t);
    const [fx, fy] = P(cam.x, cam.y, 50);
    const ox = W * anchor[0] - fx * k * cam.zoom, oy = H * anchor[1] - fy * k * cam.zoom;
    world.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${cam.zoom.toFixed(4)})`;
    scenery.forEach((n) => { n.style.display = Math.abs(Number(n.dataset.at) - cam.x) < 1500 ? '' : 'none'; });

    // the sea: everything beyond the quay edge, between the two ports
    const screen = (x: number, y: number, z = WATER * SHIP_SCALE) => { const [a, b] = P(x, y, z); return `${(ox + a * k * cam.zoom).toFixed(0)}px ${(oy + b * k * cam.zoom).toFixed(0)}px`; };
    // mid-voyage the shore falls away until there is only water
    const open = openSea(t), shore = 140 - 2600 * open;
    sea.style.clipPath = `polygon(${screen(3000 - 2600 * open, shore)}, ${screen(6500 + 2600 * open, shore)}, ${screen(6500 + 2600 * open, 2800)}, ${screen(3000 - 2600 * open, 2800)})`;
    sea.style.zIndex = '0';
    land.forEach((n) => { n.style.opacity = String(1 - open); });
    truck.style.opacity = String(1 - open);
    show(sea, cam.x > 2300 && cam.x < 7300);
    ripples.style.transform = `translate(${(ox % 240).toFixed(1)}px,${(oy % 140).toFixed(1)}px)`;

    const tx = truckX(t), moving = Number.isFinite(lastTruck) && Math.abs(tx - lastTruck) > 0.4 && Math.abs(tx - lastTruck) < 300;
    lastTruck = tx;
    move(truck, tx, 0);
    truck.classList.toggle('rolling', moving);
    show(truck, t > 1.6);

    const sx = shipX(t), sailing = ease(t, 5.92, 6.1) - ease(t, 6.8, 6.97);
    move(ship, sx, SHIP_Y);
    move(wake, sx, SHIP_Y);
    wake.style.opacity = String(sailing);
    show(ship, t > 4.4 && t < 8.1);
    show(wake, sailing > 0);

    const b = box(t);
    move(cargo, b.x, b.y, b.z);
    cargo.style.zIndex = b.y > 128 ? '11' : '7';
    show(cargo, t > 1.6);

    const angle = doorAngle(t), f = forklift(t);
    show(doors, angle > 0.01);
    ([['leafA', 1, 1], ['leafB', 29, -1]] as const).forEach(([id, hinge, dir]) => {
      const x = -14 * Math.sin(angle), y = hinge + dir * 14 * Math.cos(angle);
      el(id).setAttribute('points', pts([0, hinge, 2], [x, y, 2], [x, y, 32], [0, hinge, 32]));
    });
    [0, 1, 2].forEach((i) => show(el(`load${i}`), angle > 0.01 && f.inside > i));
    show(seal, t > 3.76 && t < 8.16);
    move(fork, f.x, 56, f.z);
    show(fork, f.show);
    show(el('pallet'), f.show && f.carrying);
    [2100, 6700].forEach((x) => show(el(`ramp${x}`), x === 2100 ? t > 3.12 && t < 3.82 : t > 8.12 && t < 8.78));

    gantries.forEach((g) => {
      const node = el(`spread-${g.id}`), p = spreader(t, g.id);
      move(node, p.x, p.y, p.z);
      node.querySelectorAll('[data-cable]').forEach((line, i) => {
        const [a, c] = [[30, 8], [68, 8], [30, 24], [68, 24]][i];
        line.setAttribute('y2', String(P(a, c, Math.max(14, g.h - p.z))[1]));
      });
    });

    const up = ease(t, 4.46, 4.6) - ease(t, 4.95, 5.1), a = up * 1.45;
    const end = P(2975, 38 + Math.cos(a) * 70, 24 + Math.sin(a) * 70);
    const arm = el('armline');
    arm.setAttribute('x2', String(end[0]));
    arm.setAttribute('y2', String(end[1]));

    docs.forEach((d, i) => {
      const c = cards[i];
      d.classList.toggle('on', t >= c.from && t < c.to);
      d.querySelectorAll('li').forEach((li, n) => li.classList.toggle('done', t > c.from + 0.12 + n * c.step));
    });
  };
}
