import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { pad, slotById, slotLabel, slots } from '../../data/vesselSlots';
import { slotStatus, useBooking } from '../../hooks/useBooking';
import { REDUCED, useInView, useMedia } from '../../hooks/useMedia';
import type { SlotStatus, VesselSlot } from '../../types';
import { P, face, pts } from '../../utils/iso';
import { Cargo, type Tone } from '../ui/Iso';
import { Spreader } from './Rig';
import { DeckFittings, Foam, Foreground, Hull, Superstructure, Water, layout, type Layout } from './VesselArt';

const statusText: Record<SlotStatus, string> = { available: 'available', booked: 'booked', inactive: 'not available' };
const tone: Record<SlotStatus, Tone> = { available: 'mustard', booked: 'navy', inactive: 'grey' };

/** Roof glyph so state never depends on colour alone. The iso tilt turns "x" into "+", hence the swap. */
function Mark({ status, l, w, selected }: { status: SlotStatus; l: number; w: number; selected?: boolean }) {
  const cx = l / 2, cy = w / 2;
  if (selected) return <path d={`M${cx - 5} ${cy - 5}l-1.5 8.5l18 -4`} fill="none" stroke="#06182d" strokeWidth="3.5" />;
  if (status === 'available') return <path d={`M${cx - 6} ${cy - 6}l12 12M${cx + 6} ${cy - 6}l-12 12`} stroke="#06182d" strokeWidth="2.4" strokeOpacity="1" fill="none" />;
  if (status === 'booked') return <path d={`M${cx - 9} ${cy}h18M${cx} ${cy - 9}v18`} stroke="#f5efe3" strokeOpacity=".85" strokeWidth="2" fill="none" />;
  return <rect x="7" y="5" width={l - 14} height={w - 10} fill="none" stroke="#56616b" strokeOpacity=".8" strokeDasharray="4 3" />;
}

const zTop = (L: Layout) => 3 + L.tier; // underside of the selectable tier

function SlotBox({ s, L, status, selected }: { s: VesselSlot; L: Layout; status: SlotStatus; selected?: boolean }) {
  return <Cargo {...L.at(s)} z={zTop(L)} l={L.l} w={L.w} h={L.tier} tone={tone[status]}
    top={<Mark status={status} l={L.l} w={L.w} selected={selected} />} />;
}

const footprint = (L: Layout, s: VesselSlot, z: number) => {
  const { x, y } = L.at(s);
  return pts([x, y, z], [x + L.l, y, z], [x + L.l, y + L.w, z], [x, y + L.w, z]);
};

/** A container riding on the spreader. `sway` pivots far above, like a pendulum on long falls. */
function Load({ s, L, status, selected, className, onClick }: {
  s: VesselSlot; L: Layout; status: SlotStatus; selected?: boolean; className: string; onClick?: () => void;
}) {
  const { x, y } = L.at(s);
  const z = zTop(L);
  return (
    <g className={className}>
      <polygon className="shade" points={footprint(L, s, z)} fill="#06182d" opacity="0" />
      <g className="trolley">
        <g className="sway">
          <g className="hoist" onClick={onClick} style={onClick && { cursor: 'pointer' }}>
            <g className="load">
              <SlotBox s={s} L={L} status={status} selected={selected} />
              {selected && <polygon points={footprint(L, s, z + L.tier)} fill="none" stroke="#fffcf6" strokeWidth="3" style={{ filter: 'drop-shadow(0 0 5px #d9a45b)' }} />}
            </g>
            <g className="spreader"><Spreader x={x} y={y} z={z + L.tier} l={L.l} w={L.w} /></g>
          </g>
        </g>
      </g>
    </g>
  );
}

const pivot = (L: Layout, s: VesselSlot) => {
  const p = P(L.at(s).x + L.l / 2, L.at(s).y + L.w / 2, zTop(L) + L.tier);
  return `${p[0]} ${p[1] - 520}`;
};

/** Spreader arrives, locks on, lifts and settles with a damped swing; reverses on deselect. */
function Crane({ L, onToggle }: { L: Layout; onToggle: (id: string) => void }) {
  const { slotId } = useBooking();
  const reduced = useMedia(REDUCED);
  const simple = reduced || L.bays.length < 6;
  const [shown, setShown] = useState(slotId);
  const root = useRef<SVGGElement>(null);
  const s = shown && L.visible.some((v) => v.id === shown) ? slotById(shown) : null;

  useEffect(() => {
    const g = root.current?.querySelector('.selected-load');
    if (!g || !s) { if (slotId !== shown) setShown(slotId); return; }
    const q = (c: string) => g.querySelector(c);
    const d = (n: number) => (reduced ? 0 : n);
    const tl = gsap.timeline();
    if (slotId === shown) {
      tl.fromTo(q('.spreader'), { y: -180, opacity: 0 }, { y: 0, opacity: 1, duration: d(0.45), ease: 'power2.out' })
        .to(q('.shade'), { opacity: 0.45, duration: d(0.1) })
        .to(q('.hoist'), { y: -36, duration: d(0.75), ease: 'power2.inOut' }, '+=.05')
        .to(q('.shade'), { opacity: 0.22, duration: d(0.75) }, '<');
      if (!simple) tl.to(q('.sway'), { keyframes: { rotation: [0, 0.65, -0.42, 0.22, -0.1, 0] }, svgOrigin: pivot(L, s), duration: 2.2, ease: 'sine.inOut' }, '-=.55');
    } else {
      tl.to(q('.sway'), { rotation: 0, duration: d(0.15) })
        .to(q('.hoist'), { y: 0, duration: d(0.45), ease: 'power2.inOut' })
        .to(q('.spreader'), { y: -180, opacity: 0, duration: d(0.3), ease: 'power2.in', onComplete: () => setShown(slotId) });
    }
    return () => { tl.kill(); };
  }, [slotId, shown, reduced, L]);

  if (!s) return <g ref={root} />;
  return (
    <g ref={root} key={s.id}>
      <Load s={s} L={L} status="available" selected className="selected-load" onClick={() => onToggle(s.id)} />
    </g>
  );
}

/** Opening sequence: the last few containers are craned aboard. Any interaction finishes it instantly. */
function useLoading(scope: React.RefObject<HTMLElement | null>, L: Layout, reduced: boolean) {
  const { slotId, routeId, equipmentId } = useBooking();
  const nearRow = L.rows[L.rows.length - 1];
  // nearest row only, so nothing needs to be drawn in front of a landed box
  const queue = useMemo(() => [L.bays[1], L.bays[L.bays.length - 1], L.bays[2]].map((bay) => slots.find((s) => s.bay === bay && s.row === nearRow)!), [L, nearRow]);
  const [active, setActive] = useState(() => !reduced && scrollY < 80 && L.bays.length === 6);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const first = useRef(`${slotId}${routeId}${equipmentId}`);

  useEffect(() => {
    if (!active) return;
    const ctx = gsap.context(() => {
      const t = gsap.timeline({ delay: 0.9, onComplete: () => setActive(false) });
      queue.forEach((s, i) => {
        const g = `.intro-${i}`, slot = `[data-slot="${s.id}"]`;
        const at = i * 1.45;
        gsap.set(slot, { opacity: 0 });
        gsap.set(g, { opacity: 0 });
        t.set(g, { opacity: 1 }, at)
          .fromTo(`${g} .trolley`, { x: -150, y: -87 }, { x: 0, y: 0, duration: 1.15, ease: 'power2.inOut' }, at)
          .fromTo(`${g} .hoist`, { y: -95 }, { y: -62, duration: 1.15, ease: 'sine.inOut' }, at)
          .to(`${g} .sway`, { keyframes: { rotation: [0, -0.9, 0.6, -0.3, 0.12, 0] }, svgOrigin: pivot(L, s), duration: 2.3, ease: 'sine.inOut' }, at + 0.15)
          .to(`${g} .hoist`, { y: 0, duration: 1.05, ease: 'power3.out' }, at + 1.15)
          .fromTo(`${g} .shade`, { opacity: 0.08 }, { opacity: 0.5, duration: 1.05, ease: 'power3.in' }, at + 1.15)
          .set(slot, { clearProps: 'opacity' }, at + 2.3)
          .set([`${g} .load`, `${g} .shade`], { opacity: 0 }, at + 2.3)
          .to(`${g} .spreader`, { y: -220, opacity: 0, duration: 0.7, ease: 'power2.in' }, at + 2.4);
      });
      tl.current = t;
    }, scope);
    return () => ctx.revert();
  }, [active, queue, L, scope]);

  useEffect(() => {
    if (`${slotId}${routeId}${equipmentId}` !== first.current) tl.current?.progress(1);
  }, [slotId, routeId, equipmentId]);

  return active ? queue : [];
}

/** Gentle virtual camera: leans in on the chosen slot, eases back out otherwise. Desktop only. */
function cameraStyle(slotId: string | null, L: Layout, enabled: boolean) {
  if (!enabled || !slotId) return undefined;
  const s = slotById(slotId), [x, y, w, h] = L.view;
  const c = P(L.at(s).x + L.l / 2, L.at(s).y + L.w / 2, L.tier * 2);
  const at = (v: number) => (Math.min(1, Math.max(0, v)) * 100).toFixed(1);
  return { transform: 'scale(1.06)', transformOrigin: `${at((c[0] - x) / w)}% ${at((c[1] - y) / h)}%` };
}

export function Vessel({ compact }: { compact: boolean }) {
  const { routeId, equipmentId, slotId, toggleSlot, route } = useBooking();
  const reduced = useMedia(REDUCED);
  const L = useMemo(() => layout(compact), [compact]);
  const [wrap, inView] = useInView<HTMLDivElement>(0.05);
  const [hover, setHover] = useState<string | null>(null);
  const loading = useLoading(wrap, L, reduced);

  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSlot(id); }
  };
  const tip = hover && hover !== slotId && L.visible.some((s) => s.id === hover) ? slotById(hover) : null;
  const tipAt = tip && P(L.at(tip).x + L.l / 2, L.at(tip).y + L.w / 2, L.tier * 2 + 24);

  return (
    <div ref={wrap} className={inView ? 'live' : 'idle'}>
      <div className="vessel-layers" style={cameraStyle(slotId, L, !reduced && !compact)}>
      <svg className={`vessel${slotId ? ' has-selection' : ''}`} viewBox={L.view.join(' ')} role="group"
        aria-label={`Illustrative vessel bay plan, ${route.origin} to ${route.destination}. Choose an available slot.`}>
        <g className="ship">
          <g data-anim="hull">
            <Water L={L} lite={compact} />
            <Hull L={L} />
            <Foam L={L} />
          </g>
          {/* bay and row markings */}
          <g className="deck-labels" aria-hidden="true">
            {L.bays.map((bay, i) => (
              <g key={bay} transform={face.top(L.x0 + i * (L.l + L.gx), L.beam + 14, -44)}>
                <text x={L.l / 2} y="14" textAnchor="middle">BAY {pad(bay)}</text>
              </g>
            ))}
          </g>
          <g data-anim="base">
            <DeckFittings L={L} />
            {L.visible.map((s, i) => (
              <Cargo key={s.id} {...L.at(s)} z={3} l={L.l} w={L.w} h={L.tier} tone={(['slate', 'weathered', 'steel', 'ocean'] as Tone[])[(i * 7) % 4]} lite={compact} />
            ))}
          </g>
          <g data-anim="slots">
            {L.visible.map((s) => {
              const status = slotStatus(s, routeId, equipmentId);
              const open = status === 'available';
              const selected = s.id === slotId;
              return (
                <g key={s.id} data-slot={s.id} className={`slot ${status}${selected ? ' selected' : ''}`}
                  role="button" tabIndex={open ? 0 : -1} aria-disabled={!open} aria-pressed={selected}
                  aria-label={`${slotLabel(s)}, ${selected ? 'selected' : statusText[status]}`}
                  onClick={() => toggleSlot(s.id)} onKeyDown={(e) => onKey(e, s.id)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(s.id)} onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}>
                  <SlotBox s={s} L={L} status={status} />
                </g>
              );
            })}
          </g>
          <g data-anim="hull">
            <Foreground L={L} />
          </g>
          <g data-anim="bridge"><Superstructure L={L} /></g>
          {/* row labels sit on the forecastle, clear of the cargo */}
          <g className="deck-labels" aria-hidden="true">
            {L.rows.map((row, i) => (
              <g key={row} transform={face.top(L.cargoEnd + 58, 14 + i * (L.w + L.gy), 1)}>
                <text x="2" y={L.w / 2 + 5}>R{pad(row)}</text>
              </g>
            ))}
          </g>
        </g>
      </svg>
      {/* crane work is drawn on a second layer, so moving it never repaints the ship */}
      <svg className="vessel vessel-over" viewBox={L.view.join(' ')} aria-hidden="true">
          <Crane L={L} onToggle={toggleSlot} />
          {loading.map((s, i) => <Load key={s.id} s={s} L={L} status={slotStatus(s, routeId, equipmentId)} className={`intro-${i}`} />)}
          {tip && tipAt && (
            <g className="tip" transform={`translate(${tipAt[0]} ${tipAt[1]})`} pointerEvents="none" aria-hidden="true">
              <path d="M-84 -40h168v34h-77l-7 8l-7 -8h-77z" />
              <text y="-25" textAnchor="middle">{slotLabel(tip)}</text>
              <text y="-12" textAnchor="middle" className="sub">{statusText[slotStatus(tip, routeId, equipmentId)]}</text>
            </g>
          )}
      </svg>
      </div>
    </div>
  );
}

export function SlotList() {
  const { routeId, equipmentId, slotId, toggleSlot } = useBooking();
  const open = slots.filter((s) => slotStatus(s, routeId, equipmentId) === 'available')
    .sort((a, b) => a.bay - b.bay || a.row - b.row);
  return (
    <details className="slot-list">
      <summary>Choose from a list ({open.length} available)</summary>
      <ul>
        {open.map((s) => (
          <li key={s.id}>
            <button type="button" aria-pressed={s.id === slotId} onClick={() => toggleSlot(s.id)}>{slotLabel(s)}</button>
          </li>
        ))}
      </ul>
      {open.length === 0 && <p>No demo slots match this route and equipment. Try another combination.</p>}
    </details>
  );
}
