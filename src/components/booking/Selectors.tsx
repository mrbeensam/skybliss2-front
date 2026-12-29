import { ArrowRight } from 'lucide-react';
import { equipment } from '../../data/equipment';
import { useBooking } from '../../hooks/useBooking';
import { shippingService } from '../../services/shippingService';

export function RouteSelector() {
  const { routeId, setRoute, route } = useBooking();
  return (
    <div className="routes">
      <div className="chips" role="group" aria-label="Shipping route">
        {shippingService.listRoutes().map((r) => (
          <button key={r.id} type="button" className="chip" aria-pressed={r.id === routeId} onClick={() => setRoute(r.id)}>
            <span>{r.origin}</span><ArrowRight size={14} aria-label="to" /><span>{r.destination}</span>
          </button>
        ))}
      </div>
      <svg className="route-line" viewBox="0 0 600 44" preserveAspectRatio="none" aria-hidden="true" key={routeId}>
        <path id="hero-route" d="M10 32 C160 2 300 2 420 22 S560 30 590 14" fill="none" />
        <circle cx="10" cy="32" r="5" className="pin" /><circle cx="590" cy="14" r="5" className="pin" />
        <circle r="4" className="runner"><animateMotion dur="6s" repeatCount="indefinite"><mpath href="#hero-route" /></animateMotion></circle>
      </svg>
      <dl className="route-info" key={`i-${routeId}`} aria-live="polite">
        <div><dt>From</dt><dd>{route.origin}</dd></div>
        <div><dt>Transit</dt><dd>{route.transitTime}</dd></div>
        <div><dt>Frequency</dt><dd>{route.frequency}</dd></div>
        <div><dt>Next cut-off</dt><dd>{route.nextCutoff}</dd></div>
        <div><dt>To</dt><dd>{route.destination}</dd></div>
      </dl>
      <p className="demo-note">Illustrative demo data, not a live schedule or confirmed sailing.</p>
    </div>
  );
}

export function EquipmentSelector() {
  const { equipmentId, setEquipment, route } = useBooking();
  return (
    <div className="chips equipment-chips" role="group" aria-label="Container equipment">
      {equipment.filter((e) => route.equipment.includes(e.id)).map((e) => (
        <button key={e.id} type="button" className="chip" aria-pressed={e.id === equipmentId} onClick={() => setEquipment(e.id)}>{e.name}</button>
      ))}
    </div>
  );
}

export function Legend() {
  return (
    <ul className="legend" aria-label="Slot key">
      <li><i className="k available">+</i>Available Sky Bliss slot</li>
      <li><i className="k selected">✓</i>Selected</li>
      <li><i className="k booked">×</i>Booked</li>
      <li><i className="k inactive" />Empty / inactive</li>
    </ul>
  );
}
