import { useEffect, useState } from 'react';
import { slotLabel } from '../../data/vesselSlots';
import { useBooking } from '../../hooks/useBooking';
import { goTo } from '../../utils/scroll';

/** Mobile-only bottom bar. It steps aside once the contact section or footer is reached. */
export function StickyCta() {
  const { route, equipment, slot, setPanel } = useBooking();
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    // Looked up on each scroll because the contact section is lazy-loaded.
    const check = () => setHidden((document.getElementById('contact')?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.75);
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  return (
    <div className="sticky-cta" hidden={hidden}>
      <p><b>{route.origin} → {route.destination}</b><span>{equipment.name}{slot ? ` · ${slotLabel(slot)}` : ''}</span></p>
      <button type="button" className="btn primary" onClick={() => (slot ? setPanel(true) : goTo('vessel'))}>
        {slot ? 'Book This Slot' : 'Select a Slot'}
      </button>
      <small>Starts a quote request, not a reservation.</small>
    </div>
  );
}
