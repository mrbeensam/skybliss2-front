import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { company } from '../../data/company';
import { navigation } from '../../data/navigation';
import { useBooking } from '../../hooks/useBooking';
import { goTo } from '../../utils/scroll';

export function Header() {
  const { setTrackOpen } = useBooking();
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState('home');
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setCompact(scrollY > 30);
      const line = innerHeight * 0.35;
      const current = navigation.filter((n) => (document.getElementById(n.id)?.getBoundingClientRect().top ?? Infinity) <= line).pop();
      setActive(current?.id ?? 'home');
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); menu.current?.close(); goTo(id); };
  const links = navigation.map((n) => (
    <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} aria-current={active === n.id ? 'true' : undefined}>{n.label}</a>
  ));
  const track = () => { menu.current?.close(); setTrackOpen(true); };

  return (
    <header className={`header${compact ? ' compact' : ''}`}>
      <a href="#home" onClick={go('home')} className="brand"><img src={company.logo} alt={company.name} width="720" height="187" /></a>
      <nav aria-label="Primary">{links}</nav>
      <div className="head-actions">
        <button type="button" className="link-btn" onClick={track}>Track Shipment</button>
        <a href="#vessel" className="btn primary small" onClick={go('vessel')}>Book a Slot</a>
        <button type="button" className="icon-btn menu-btn" aria-label="Open menu" onClick={() => menu.current?.showModal()}><Menu /></button>
      </div>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <button type="button" className="icon-btn close" aria-label="Close menu" onClick={() => menu.current?.close()}><X /></button>
        <nav aria-label="Mobile">{links}</nav>
        <button type="button" className="btn outline" onClick={track}>Track Shipment</button>
        <a href="#vessel" className="btn primary" onClick={go('vessel')}>Book a Slot</a>
      </dialog>
    </header>
  );
}
