import gsap from 'gsap';
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { BAYS, MOBILE_BAYS, MOBILE_ROWS, ROWS, pad, slotById, slotLabel } from '../../data/vesselSlots';
import { slotStatus, useBooking } from '../../hooks/useBooking';
import { shippingService } from '../../services/shippingService';
import { REDUCED, useInView, useMedia } from '../../hooks/useMedia';
import type { SlotStatus, VesselSlot } from '../../types';
import { P, face, pts } from '../../utils/iso';
import { Cargo, type Tone } from '../ui/Iso';
import { Ocean } from './Ocean';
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

/** Land the selected box, then let the deck render it in its normal stacking order. */
function Placement({ s, L, finish }: { s: VesselSlot; L: Layout; finish: () => void }) {
  const load = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ onComplete: finish })
        .fromTo('.placement-load', { x: -10, y: -72 }, { x: 0, y: 0, duration: .62, ease: 'power2.out' })
        .to('.spreader', { y: -80, opacity: 0, duration: .2, ease: 'power2.in' });
    }, load);
    return () => ctx.revert();
  }, [finish, L]);
  return <g ref={load} pointerEvents="none">
    <polygon points={footprint(L, s, zTop(L))} fill="#06182d" opacity=".24" />
    <g className="placement-load">
      <SlotBox s={s} L={L} status="available" selected />
      <g className="spreader"><Spreader {...L.at(s)} z={zTop(L) + L.tier} l={L.l} w={L.w} /></g>
    </g>
  </g>;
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
  const { routeId, equipmentId, slotId, toggleSlot, route, equipment, slot } = useBooking();
  const reduced = useMedia(REDUCED);
  const outsideBay = compact && slot && !MOBILE_BAYS.includes(slot.bay) ? slot.bay : null;
  const outsideRow = compact && slot && !MOBILE_ROWS.includes(slot.row) ? slot.row : null;
  const L = useMemo(() => {
    if (!compact) return layout(false);
    let bays = MOBILE_BAYS;
    if (outsideBay !== null) bays = outsideBay < MOBILE_BAYS[0] ? BAYS.slice(0, 4) : BAYS.slice(-4);
    return layout(true, bays, outsideRow !== null ? ROWS.slice(-3) : MOBILE_ROWS);
  }, [compact, outsideBay, outsideRow]);
  const [wrap, inView] = useInView<HTMLDivElement>(0.05);
  const [hover, setHover] = useState<string | null>(null);
  const [landed, setLanded] = useState<string | null>(null);
  useLayoutEffect(() => { setLanded(null); }, [slotId]);
  const finish = useCallback(() => setLanded(slotId), [slotId]);
  const placing = slot && !reduced && landed !== slotId;
  const available = shippingService.listSlots(routeId).filter(s => slotStatus(s, routeId, equipmentId) === 'available');

  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSlot(id); }
  };
  const inspected = hover && L.visible.some(s => s.id === hover) ? slotById(hover) : slot;
  const status = inspected && (inspected.id === slotId ? 'Selected' : statusText[slotStatus(inspected, routeId, equipmentId)]);
  return (
    <div ref={wrap} className={inView ? 'live' : 'idle'}>
      <div className="vessel-wrap vessel-arrival">
        <Ocean L={L} active={inView} lite={compact} />
        <div className="vessel-float">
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
                <g className="deck-labels bay-labels" aria-hidden="true">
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
                      <g key={s.id} data-slot={s.id} className={`slot ${status}${selected ? ' selected' : ''}${selected && placing ? ' placing' : ''}`}
                        role="button" tabIndex={open ? 0 : -1} aria-disabled={!open} aria-pressed={selected}
                        aria-label={`${slotLabel(s)}, ${selected ? 'selected' : statusText[status]}`}
                        onClick={() => toggleSlot(s.id)} onKeyDown={(e) => onKey(e, s.id)}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(s.id)} onPointerLeave={() => setHover(null)}
                        onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}>
                        <SlotBox s={s} L={L} status={status} selected={selected} />
                        {selected && <polygon points={footprint(L, s, zTop(L) + L.tier)} fill="none" stroke="#fffcf6" strokeWidth="3" />}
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
              {placing && <Placement key={slot.id} s={slot} L={L} finish={finish} />}
            </svg>
          </div>
        </div>
      </div>
      <div className="deck-readout">
        <strong>{inspected ? slotLabel(inspected) : `${available.length} ${available.length === 1 ? 'slot' : 'slots'} available`}</strong>
        <span>{status && `${status} · `}{equipment.name}</span>
      </div>
    </div>
  );
}

export function SlotList() {
  const { routeId, equipmentId, slotId, toggleSlot } = useBooking();
  const open = shippingService.listSlots(routeId).filter((s) => slotStatus(s, routeId, equipmentId) === 'available')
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
