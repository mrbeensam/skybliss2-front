import { memo } from 'react';
import { useBooking } from '../../hooks/useBooking';
import { Box, Cargo } from '../../components/ui/Iso';
import { Truck } from '../../components/ui/Scenes';
import { Foam, ShipModel, WATER } from '../../components/vessel/VesselArt';
import { face, P, pts } from '../../utils/iso';
import { Barrier, Factory, Forklift, Office, Piece, DeliveryTruck, Stacks, Warehouse, crane, type Extent } from './art';
import { SHIP_SCALE, SHIP_Y, box, camera, chart, deck, doorAngle, ease, deliveredPallet, openSea, packagePallet, pickupX, pickupDoor, warehouseLift, truckLane, laneHeading, shipX, spreader, truckX } from './timeline';

const roads = [...Array.from({ length: 11 }, (_, i) => -400 + i * 400), ...Array.from({ length: 5 }, (_, i) => 5500 + i * 400)];
const quays = [3000, 3400, 3800, 4200, 5300, 5700, 6100];
const gantries = [
  { id: 'origin', x: 3506, ...{ far: -20, near: 128, reach: 390, h: 250 } },
  { id: 'dest', x: 5906, ...{ far: -20, near: 128, reach: 390, h: 250 } },
] as const;

/** Paper trail that follows the cargo. All wording is a sample, not a real document. */
const paperwork = (route: string, equipment: string) => [
  { x: 0, from: 0, to: 0.42, title: 'Rate enquiry', rows: [route, equipment, 'Vessel slot requested'], step: 0.08 },
  { x: 0, from: 0.42, to: 1, title: 'Booking confirmation', rows: ['Carrier space arranged', 'Container allocated', 'Cut-off shared'], step: 0.08 },
  { x: 2250, from: 1.32, to: 2.49, title: 'Warehouse manifest', rows: ['Packages received', 'Pallet consolidated', 'Ready for loading'], step: 0.21 },
  { x: 2960, from: 3.15, to: 3.9, title: 'Export customs', rows: ['Commercial invoice', 'Packing list', 'Customs entry'], step: 0.11 },
  { x: 3700, from: 4.72, to: 5.15, title: 'Bill of lading', rows: ['Container on board', 'B/L issued'], step: 0.1 },
  { x: 6180, y: -170, from: 7.15, to: 8, title: 'Import clearance', rows: ['Documents checked', 'Assessment', 'Released'], step: 0.14 },
  { x: 6850, from: 8.66, to: 9.1, title: 'Proof of delivery', rows: ['Cargo received', 'Empty to be returned'], step: 0.06 },
];

export const World = memo(function World({ k }: { k: number }) {
  const s = SHIP_SCALE;
  const { route, equipment } = useBooking();
  const cards = paperwork(`${route.origin} → ${route.destination}`, `${equipment.name} container`);
  const shipExtent: Extent = [0, deck.nose * s, 0, deck.beam * s, WATER * s - 10, 190];
  const documents = cards.map((c, i) => (
    <div key={c.title} data-card={i} className={c.from < 1 ? 'doc booking' : 'doc'}
      style={c.from < 1 ? undefined : { left: P(c.x, c.y ?? -40, 150)[0] * k, top: P(c.x, c.y ?? -40, 150)[1] * k }} aria-hidden="true">
      <p>{c.title} <span>sample</span></p>
      <ul>{c.rows.map(r => <li key={r}>{r}</li>)}</ul>
    </div>
  ));
  return (<>
    <div className="world">
      {/* ground: road and quay, in short lengths so only nearby ones are drawn */}
      {roads.map((x) => (
        <Piece key={x} at={x + 200} k={k} layer={1} extent={[x, x + 401, 30, 122, -4, 0]}>
          <polygon points={pts([x, 36, 0], [x + 401, 36, 0], [x + 401, 112, 0], [x, 112, 0])} fill="url(#asphalt)" />
          {/* tyre tracks in both lanes */}
          <path d={[52, 62, 84, 94].map((y) => `M${P(x, y)}L${P(x + 401, y)}`).join('')} stroke="#0d1115" strokeOpacity=".28" strokeWidth="4" />
          <path d={`M${P(x, 42)}L${P(x + 401, 42)}M${P(x, 106)}L${P(x + 401, 106)}`} stroke="#e9edf0" strokeWidth="1.6" />
          <path d={`M${P(x, 72)}L${P(x + 400, 72)}`} stroke="#f5efe3" strokeWidth="2.4" strokeDasharray="22 18" />
        </Piece>
      ))}
      {quays.map((x) => (
        <Piece key={x} at={x + 200} k={k} layer={2} extent={[x, x + 401, 126, 144, -56, 4]}>
          <polygon points={pts([x, 140, 0], [x + 401, 140, 0], [x + 401, 140, -54], [x, 140, -54])} fill="url(#concrete)" />
          <polygon points={pts([x, 140, 0], [x + 401, 140, 0], [x + 401, 140, -54], [x, 140, -54])} fill="url(#occlusion)" />
          <path className="quay-wash" d={`M${P(x,141,WATER * s)}L${P(x+399,141,WATER * s)}`} stroke="#dbeced" strokeWidth="2.5" strokeDasharray="20 11 6 15" opacity=".6"/>
          {/* tidal staining, expansion joints and mooring bollards */}
          <polygon points={pts([x, 140, -36], [x + 401, 140, -36], [x + 401, 140, -54], [x, 140, -54])} fill="#2f3b2e" opacity=".42" />
          <path d={[100, 220, 340].map((d) => `M${P(x + d, 140, 0)}L${P(x + d, 140, -54)}`).join('')} stroke="#3f4952" strokeOpacity=".55" />
          <polygon points={pts([x, 130, 0], [x + 401, 130, 0], [x + 401, 140, 0], [x, 140, 0])} fill="#d9a45b" />
          {[40, 160, 280].map((d) => <ellipse key={d} cx={P(x + d, 140, -20)[0]} cy={P(x + d, 140, -20)[1]} rx="10" ry="14" fill="#17212b" stroke="#3f4952" strokeWidth="3" />)}
          {[100, 220, 340].map((d) => <Box key={d} x={x + d - 4} y={131} l={8} w={7} h={7} tone="weathered" />)}
        </Piece>
      ))}

      <Piece at={1630} k={k} layer={3} extent={[1540, 1690, -110, 20, 0, 130]}><Office x={1550} tone="cream" sign="SHIPPER" /></Piece>
      <Piece at={1850} k={k} layer={3} extent={[1760, 1910, -110, 20, 0, 130]}><Office x={1770} tone="slate" sign="SKY BLISS" /></Piece>
      <Piece at={1895} k={k} layer={3} extent={[1790, 1980, -122, 48, 0, 90]}>
        <Box x={1790} y={-120} l={190} w={8} h={74} tone="cream" ribs={1}
          side={<text x="95" y="20" textAnchor="middle" fontSize="12" fontWeight="bold">RECEIVING WAREHOUSE</text>}/>
        <Box x={1790} y={-112} l={190} w={155} h={2} tone="weathered"/>
        <Box x={1790} y={-120} z={74} l={190} w={47} h={5} tone="slate"/>
        {[1792,1972].map(x => <Box key={x} x={x} y={-78} l={5} w={5} h={75} tone="steel"/>)}
        {[0,22,44].map(z => <Box key={z} x={1800} y={-98} z={z+3} l={82} w={22} h={3} tone="steel"/>)}
        {[1803,1840,1874].map(x => <Box key={x} x={x} y={-94} z={28} l={5} w={5} h={20} tone="weathered"/>)}
        <path d={`M${P(1840,-36,3)}L${P(1945,-36,3)}L${P(1945,8,3)}L${P(1840,8,3)}Z`} fill="none" stroke="#edc471" strokeWidth="2"/>
      </Piece>
      {[{ x: 1474, width: 62 }].map(dock => (
        <Piece key={dock.x} at={dock.x} k={k} layer={4} extent={[dock.x, dock.x + 88, -10, 86, 0, 18]}>
          {[dock.x + 3, dock.x + 80].map(x => <g key={x}>
            <Box x={x} y={-8} l={4} w={4} h={15} tone="steel"/>
            <Box x={x} y={dock.width - 16} l={4} w={4} h={15} tone="steel"/>
          </g>)}
          <Box x={dock.x} y={-10} z={15} l={88} w={dock.width} h={3} tone="weathered"/>
          <path d={Array.from({ length: 11 }, (_, i) => {
            const x = dock.x + 4 + i * 8;
            return `M${P(x, -8, 18)}L${P(x, dock.width - 12, 18)}`;
          }).join('')} stroke="#bbc2c5" strokeWidth="2" />
        </Piece>
      ))}
      {[2380, 2540, 2700, 3090, 3260, 5480, 5660, 6200, 6400].map(x => (
        <Piece key={x} at={x} k={k} layer={3} extent={[x, x + 154, 5, 38, 0, 82]}>
          <path d={`M${P(x, 22)}L${P(x, 22, 66)}L${P(x, 38, 74)}`} fill="none" stroke="#56616b" strokeWidth="3"/>
          <Box x={x - 3} y={34} z={72} l={8} w={10} h={3} tone="steel" />
          <path d={`M${P(x + 12, 18, 12)}L${P(x + 148, 18, 12)}`} stroke="#98a2a8" strokeWidth="4"/>
          {[20, 78, 140].map(d => <path key={d} d={`M${P(x + d, 18)}v-14`} stroke="#56616b" strokeWidth="2"/>)}
        </Piece>
      ))}
      <Piece at={2100} k={k} layer={3} extent={[1945, 2250, -170, -10, 0, 230]}><Factory x={1960} /></Piece>
      <Piece at={3200} k={k} layer={3} extent={[3060, 3420, -115, 10, 0, 140]}><Stacks x={3200} /></Piece>
      {[2420, 2490, 2640, 2740].map((x,i) => <Piece key={x} at={x} k={k} layer={3} extent={[x-20,x+30,-72,-8,0,64]}>
        <ellipse cx={P(x+8,-24)[0]} cy={P(x+8,-24)[1]} rx="18" ry="6" fill="#253526" opacity=".18"/>
        <path d={`M${P(x,-40)}v-38`} stroke="#746655" strokeWidth="4"/>
        {[[-7,-34,13],[4,-43,15],[11,-35,10]].map(([dx,z,r]) => <ellipse key={dx} cx={P(x,-40)[0]+dx} cy={P(x,-40)[1]+z} rx={r} ry={r*1.25} fill={i%2?'#657763':'#748468'}/>)}
      </Piece>)}
      <Piece at={2900} k={k} layer={3} extent={[2910, 2990, -12, 46, 0, 60]}><Barrier x={2975} /></Piece>
      <Piece at={2900} k={k} layer={3} id="arm" extent={[2965, 2990, 30, 120, 0, 110]}>
        <g transform={face.end(2972,33,52)}><rect width="8" height="18" rx="2" fill="#24333c"/>
          <circle data-id="gate-red" cx="4" cy="5" r="2.5" fill="#ed624c"/><circle data-id="gate-green" cx="4" cy="13" r="2.5" fill="#71c792"/></g>
        <line data-id="armline" x1={P(2975, 38, 24)[0]} y1={P(2975, 38, 24)[1]} x2={P(2975, 108, 24)[0]} y2={P(2975, 108, 24)[1]} stroke="#d9a45b" strokeWidth="6" />
      </Piece>
      <Piece at={6730} k={k} layer={3} extent={[6580, 6860, -140, 10, 0, 100]}><Warehouse x={6590} /></Piece>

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
        <g transform={`scale(${s})`}>
          <polygon points={pts([18,deck.beam-9,WATER],[deck.len-36,deck.beam-9,WATER],[deck.nose-25,deck.beam/2,WATER],[deck.len-25,deck.beam+2,WATER-25],[25,deck.beam+3,WATER-17])} fill="url(#reflection)"/>
          <ShipModel /><g data-id="bow-foam"><Foam L={deck} /></g></g>
      </Piece>

      <Piece id="truck" k={k} layer={5} extent={[-4, 172, 44, 112, 0, 70]}><Truck load={false} /></Piece>
      <Piece id="delivery-truck" k={k} layer={4} extent={[-6, 144, 12, 66, 0, 60]}><DeliveryTruck /></Piece>
      <Piece id="packages" k={k} layer={6} extent={[0, 76, 0, 29, 0, 39]}>
        <Box x={0} y={0} l={76} w={28} h={4} tone="weathered" />
        {[0, 1, 2].map(i => (
          <Box key={i} x={2 + i * 25} y={2} z={4} l={22} w={24} h={i === 1 ? 25 : 22} tone="cream"
            top={<rect x="9" width="4" height="24" fill="#bc925f" />}
            side={<g><rect x="9" width="4" height="6" fill="#bc925f"/><rect x="3" y="9" width="8" height="6" fill="#fffdf6"/></g>} />
        ))}
        <g data-id="bands" fill="none" stroke="#637366" strokeWidth="1.6">
          {[0,1,2].map(i => { const x = 14+i*25, z = i === 1 ? 29 : 26; return <polyline key={i} points={pts([x,2,z],[x,26,z],[x,26,4])}/>; })}
        </g>
      </Piece>
      <Piece id="warehouse-lift" k={k} layer={8} extent={[-6, 96, -2, 32, 0, 52]}><Forklift tines="lift-tines" /></Piece>
      <Piece id="fork" k={k} layer={6} extent={[-6, 96, -2, 32, 0, 52]}><Forklift tines="delivery-tines" /></Piece>

      <Piece id="box" k={k} layer={7} extent={[-30, 112, -26, 58, 0, 40]}>
        <Cargo x={0} y={0} l={98} w={30} h={34} tone="mustard" />
        <g transform={face.side(4, 30.2, 27)}><rect width="56" height="12" fill="#173356"/><text x="3" y="8.7" fill="white" fontFamily="monospace" fontSize="7.8">SBXU 876062</text></g>
        <g data-id="doors">
          <polygon points={pts([0, 2, 2], [0, 28, 2], [0, 28, 32], [0, 2, 32])} fill="#17212b" />
          <polygon points={pts([0, 2, 2], [0, 28, 2], [18, 28, 2], [18, 2, 2])} fill="#8a6a45" />
          <polygon data-id="leafA" fill="#c8964f" stroke="#17212b" />
          <polygon data-id="leafB" fill="#b98743" stroke="#17212b" />
        </g>
        <polygon className="your-box" points={pts([-6, -6, 35], [104, -6, 35], [104, 36, 35], [-6, 36, 35])} />
        <g data-id="seal"><circle cx={P(-1, 16, 14)[0]} cy={P(-1, 16, 14)[1]} r="2.6" fill="#c0392b" stroke="#fffcf6" /></g>
      </Piece>

      {/* spreader and its cables: redrawn as the hoist moves */}
      {gantries.map((g) => (
        <Piece key={g.id} id={`spread-${g.id}`} at={g.x} k={k} layer={12} extent={[-20, 120, -20, 50, -10, 280]}>
          <g data-trolley><Box x={24} y={3} l={50} w={24} h={8} tone="steel"/></g>
          <g stroke="#17212b" strokeWidth="1.2">{[[30, 8], [68, 8], [30, 24], [68, 24]].map(([a, b], i) => <line key={i} data-cable x1={P(a, b)[0]} x2={P(a, b)[0]} y1={P(a, b)[1]} y2={P(a, b)[1]} />)}</g>
          <polygon points={pts([0, 0, 2], [98, 0, 2], [98, 30, 2], [0, 30, 2])} fill="none" stroke="#3f4952" strokeWidth="4" />
          <path d={`M${P(0, 0, 4)}L${P(98, 30, 4)}M${P(98, 0, 4)}L${P(0, 30, 4)}`} stroke="#56616b" strokeWidth="2.4" />
          {[[0, 0], [93, 0], [0, 25], [93, 25]].map(([a, b]) => <Box key={`${a}${b}`} x={a} y={b} l={5} w={5} h={7} tone="mustard" />)}
          <Box x={37} y={7} z={6} l={24} w={16} h={10} tone="steel" />
        </Piece>
      ))}

      {/* follows the one container from booking to delivery */}
      <p className="box-tag" aria-hidden="true">Your container <span>SBXU 876062</span></p>

      {documents.slice(2)}
    </div>
    {documents.slice(0, 2)}
  </>);
});

/** Draws moment `t` into a stage. Only transforms, opacity and a few attributes change. */
export function createPainter(stage: HTMLElement, k: number, anchor: [number, number], berth: { x: number; y: number }) {
  const q = <T extends Element = HTMLElement>(sel: string) => stage.querySelector<T & HTMLElement>(sel)!;
  const world = q('.world'), sea = q('.story-sea'), ripples = q('.story-ripples');
  const scenery = [...stage.querySelectorAll<SVGElement>('[data-at]')];
  const pieces = new Map([...stage.querySelectorAll<SVGElement>('[data-id]')].map(node => [node.dataset.id!, node]));
  const el = (id: string) => pieces.get(id)!;
  const truck = el('truck'), ship = el('ship'), wake = el('wake'), cargo = el('box'), fork = el('fork'), doors = el('doors'), seal = el('seal');
  const land = scenery.filter((n) => !n.dataset.id?.startsWith('spread'));
  const tag = q('.box-tag');
  const suspension = q<SVGGElement>('.suspension');
  const delivery = el('delivery-truck');
  const deliveryWheels = [...delivery.querySelectorAll('.delivery-wheel')];
  const wheels = [...truck.querySelectorAll<SVGElement>('.wheel')];
  const move = (node: HTMLElement | SVGElement, x: number, y: number, z = 0) => {
    const [sx, sy] = P(x, y, z);
    node.style.transform = `translate(${(sx * k).toFixed(2)}px,${(sy * k).toFixed(2)}px)`;
  };
  const show = (node: HTMLElement | SVGElement, on: boolean) => { node.style.visibility = on ? '' : 'hidden'; };

  const rigs = gantries.map(g => {
    const node = el(`spread-${g.id}`);
    return { g, node, trolley: node.querySelector('[data-trolley]')!, cables: node.querySelectorAll('[data-cable]') };
  });
  const W = stage.clientWidth, H = stage.clientHeight;
  const map = stage.querySelector<SVGSVGElement>('.story-map');
  const line = map?.querySelector<SVGPathElement>('.map-sailed');
  const marker = map?.querySelector<SVGGElement>('.map-ship');
  const routeLength = line?.getTotalLength() ?? 0;
  const cards = paperwork('', '');
  const documents = [...stage.querySelectorAll<HTMLElement>('.doc')].map(node => ({
    node, rows: node.querySelectorAll('li'), card: cards[Number(node.dataset.card)],
  }));
  return (t: number) => {
    const cam = camera(t, berth), open = openSea(t);
    // Widen the voyage shot enough to include the stern and its wake on narrow screens.
    cam.zoom *= 1 - open * Math.max(0, 1 - W / 720);
    cam.x -= 100 * open;
    const [fx, fy] = P(cam.x, cam.y, 50);
    const ox = W * anchor[0] - fx * k * cam.zoom, oy = H * anchor[1] - fy * k * cam.zoom;
    world.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${cam.zoom.toFixed(4)})`;
    scenery.forEach((n) => { n.style.display = Math.abs(Number(n.dataset.at) - cam.x) < 1500 ? '' : 'none'; });

    // the sea: everything beyond the quay edge, between the two ports
    const screen = (x: number, y: number, z = WATER * SHIP_SCALE) => { const [a, b] = P(x, y, z); return `${(ox + a * k * cam.zoom).toFixed(0)}px ${(oy + b * k * cam.zoom).toFixed(0)}px`; };
    // mid-voyage the shore falls away until there is only water
    const shore = 140 - 2600 * open;
    sea.style.clipPath = `polygon(${screen(3000 - 2600 * open, shore)}, ${screen(6500 + 2600 * open, shore)}, ${screen(6500 + 2600 * open, 2800)}, ${screen(3000 - 2600 * open, 2800)})`;
    sea.style.zIndex = '0';
    land.forEach((n) => { n.style.opacity = String(1 - open); });
    show(sea, cam.x > 2300 && cam.x < 7300);
    ripples.style.transform = `translate(${(ox % 480).toFixed(1)}px,${(oy % 280).toFixed(1)}px)`;

    // wheels turn with the distance covered and the body pitches with acceleration, so both reverse with the scroll
    const tx = truckX(t), speed = truckX(t + 0.02) - truckX(t - 0.02), accel = truckX(t + 0.04) - 2 * tx + truckX(t - 0.04);
    move(truck, tx, truckLane(tx));
    truck.style.opacity = String((1 - open) * ease(t, 1.46, 1.52));
    const compression = Math.min(1, Math.abs(speed) / 25) * Math.sin(tx / 14) * 1.2 + Math.max(-1, Math.min(1, accel * 0.035));
    suspension.setAttribute('transform', `translate(0 ${-compression})`);
    wheels.forEach((w) => w.setAttribute('transform', `rotate(${((tx * 5.7) % 360).toFixed(1)})`));
    const px = pickupX(t), vanSpeed = pickupX(t + .01) - pickupX(t - .01);
    const bounce = Math.min(1, Math.abs(vanSpeed) / 20) * .65 * Math.sin(px / 11);
    move(delivery, px, 0);
    el('van-body').setAttribute('transform', `translate(0 ${-bounce})`);
    const door = pickupDoor(t);
    el('shutter').setAttribute('transform', `scale(1 ${1 - door})`);
    el('van-shell').style.opacity = String(1 - .78 * door);
    deliveryWheels.forEach(w => w.setAttribute('transform', `rotate(${px * 180 / (Math.PI * 9)})`));
    show(delivery, t < 2.5);
    const outbound = t < 8.16;
    const p = outbound ? packagePallet(t) : deliveredPallet(t), packages = el('packages');
    move(packages, p.x, p.y, p.z + (t < 1.12 ? bounce : 0));
    packages.style.zIndex = t >= .60 && t < 1.12 ? '3' : '8';
    packages.style.opacity = String(outbound ? 1 : ease(t, 8.18, 8.27));
    show(packages, t < 2.48 || !outbound);
    el('bands').style.opacity = String(ease(t, 1.56, 1.76));
    const lift = warehouseLift(t);
    move(el('warehouse-lift'), lift.x, lift.y);
    el('lift-tines').setAttribute('transform', `translate(0 ${-lift.lift})`);
    el('warehouse-lift').style.opacity = String(ease(t, .97, 1.04) - ease(t, 2.40, 2.54));

    const sx = shipX(t, berth), sailing = ease(t, 4.98, 5.16) - ease(t, 6.75, 6.92);
    const swell = Math.sin((sx - 3000) / 54) * sailing * 2.2;
    move(ship, sx, SHIP_Y, swell);
    el('bow-foam').style.opacity = String(sailing);
    move(wake, sx, SHIP_Y);
    wake.style.opacity = String(sailing);
    wake.style.strokeDashoffset = String(-(sx % 80));
    stage.style.setProperty('--wash-phase', String(sx % 52));
    ship.style.opacity = String(ease(t, 3.12, 3.5) - ease(t, 8, 8.35));
    show(wake, sailing > 0);

    const b = box(t, berth);
    const onTrailer = t <= 4.2 || t >= 7.7;
    cargo.style.opacity = String(ease(t, 1.46, 1.52));
    move(cargo, b.x, b.y, b.z + (onTrailer ? compression : swell));
    // The shallow lane change rotates both vehicle and load about the same chassis point.
    if (onTrailer && truckLane(tx) > 0) {
      const turn = laneHeading(tx) * 180 / Math.PI * .85;
      const [pivotX, pivotY] = P(tx + 72, 70 + truckLane(tx), 18);
      for (const [node, pos] of [[truck, P(tx, truckLane(tx))], [cargo, P(b.x,b.y,b.z)]] as const) {
        node.style.transformOrigin = `${(pivotX - pos[0]) * k - parseFloat(node.style.left)}px ${(pivotY - pos[1]) * k - parseFloat(node.style.top)}px`;
        node.style.transform += ` rotate(${turn}deg)`;
      }
    }
    cargo.style.zIndex = b.y > 128 ? '11' : '7';
    if (t >= 2.28 && t < 2.48) {
      packages.style.zIndex = '6';
      cargo.style.opacity = String(.35 + .65 * ease(t, 2.39, 2.48));
    }

    // the label keeps its on-screen size while the camera zooms
    const [tagX, tagY] = P(b.x + 49, b.y + 15, b.z + 66);
    tag.style.transform = `translate(${(tagX * k).toFixed(1)}px,${(tagY * k).toFixed(1)}px) scale(${(1 / cam.zoom).toFixed(3)}) translate(-50%,-100%)`;

    const angle = doorAngle(t);
    show(doors, angle > 0.01);
    ([['leafA', 1, 1], ['leafB', 29, -1]] as const).forEach(([id, hinge, dir]) => {
      const x = -14 * Math.sin(angle), y = hinge + dir * 14 * Math.cos(angle);
      el(id).setAttribute('points', pts([0, hinge, 2], [x, y, 2], [x, y, 32], [0, hinge, 32]));
    });
    show(seal, t >= 2.48 && t < 8.16);
    const dest = deliveredPallet(t);
    const approach = 96 * (1 - ease(t, 8.27, 8.4));
    move(fork, dest.x - 34 - approach - 48 * ease(t,8.72,8.84), dest.y + 1);
    el('delivery-tines').setAttribute('transform', `translate(0 ${-dest.z})`);
    show(fork, t > 7.9);
    if (!outbound && t < 8.43) {
      cargo.style.opacity = String(1 - .65 * ease(t, 8.18, 8.27) + .65 * ease(t, 8.40, 8.43));
    }

    rigs.forEach(({ g, node, trolley, cables }) => {
      const p = spreader(t, g.id, berth);
      trolley.setAttribute('transform', `translate(0 ${p.z - g.h})`);
      move(node, p.x, p.y, p.z);
      cables.forEach((line, i) => {
        const [a, c] = [[30, 8], [68, 8], [30, 24], [68, 24]][i];
        line.setAttribute('y2', String(P(a, c, Math.max(14, g.h - p.z))[1]));
      });
    });

    const up = ease(t, 3.36, 3.46) - ease(t, 3.84, 3.98), a = up * 1.45;
    el('gate-green').style.opacity = up > .95 ? '1' : '.15';
    el('gate-red').style.opacity = up > .95 ? '.15' : '1';
    const end = P(2975, 38 + Math.cos(a) * 70, 24 + Math.sin(a) * 70);
    const arm = el('armline');
    arm.setAttribute('x2', String(end[0]));
    arm.setAttribute('y2', String(end[1]));

    // chart overlay (scene 7) and the hand-over to the next section
    if (map && line && marker) {
      const c = chart(t);
      map.style.opacity = String(c.show);
      map.style.visibility = c.show > 0 ? 'visible' : 'hidden';
      line.style.strokeDashoffset = String(1 - c.sailed);
      if (c.show > 0) {
        const length = routeLength, here = line.getPointAtLength(length * c.sailed);
        const ahead = line.getPointAtLength(Math.min(length, length * c.sailed + 0.4)), behind = line.getPointAtLength(Math.max(0, length * c.sailed - 0.4));
        const heading = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
        marker.setAttribute('transform', `translate(${here.x} ${here.y}) rotate(${heading}) scale(${Number(marker.dataset.scale) * 0.8})`);
      }
    }
    tag.style.opacity = cargo.style.opacity;
    tag.style.visibility = chart(t).show > 0.3 ? 'hidden' : '';
    stage.style.setProperty('--handover', ease(t, 8.84, 9).toFixed(3));

    documents.forEach(({ node, rows, card }) => {
      const active = t >= card.from && t < card.to;
      node.classList.toggle('on', active);
      if (active) rows.forEach((row, n) => row.classList.toggle('done', t > card.from + .12 + n * card.step));
    });
  };
}
