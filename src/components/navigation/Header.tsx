import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { company } from '../../data/company';
import { navigation } from '../../data/navigation';
import { useBooking } from '../../hooks/useBooking';
import { goTo } from '../../utils/scroll';
import './header.css';

const desktop = '(min-width: 1200px)';

function moveArrow(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== 'mouse') return;
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  link.style.setProperty('--arrow-x', `${(event.clientX - rect.left) / rect.width * 5 - 2}px`);
  link.style.setProperty('--arrow-y', `${(event.clientY - rect.top) / rect.height * 4 - 2}px`);
}

export function Header() {
  const { setTrackOpen } = useBooking();
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState('home');
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = document.getElementById('main')!;
    const update = () => {
      const edge = header.current!.offsetHeight;
      let section = '';
      let onNavy = false;
      for (const el of main.querySelectorAll<HTMLElement>(':scope > section[id]')) {
        const top = el.getBoundingClientRect().top;
        if (top <= edge + Math.max(40, innerHeight * .12)) section = el.id;
        if (top <= edge / 2) onNavy = el.id === 'services' || el.id === 'contact';
      }
      setCompact(scrollY > 24);
      setActive(section);
      setDark(onNavy);
    };
    const observer = new ResizeObserver(update);
    observer.observe(main);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const wide = matchMedia(desktop);
    const dismissOnResize = () => { if (wide.matches) menu.current?.close(); };
    wide.addEventListener('change', dismissOnResize);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      wide.removeEventListener('change', dismissOnResize);
    };
  }, []);

  const dismiss = async (after?: () => void) => {
    const dialog = menu.current!;
    if (dialog.open) {
      if (closing.current) return;
      closing.current = true;
      dialog.dataset.closing = '';
      await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
      if (!dialog.open) return;
      dialog.close();
    }
    after?.();
  };
  const go = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void dismiss(() => {
      goTo(id);
      const target = document.getElementById(id);
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    });
  };
  const links = navigation.map(({ id, label }) => (
    <a key={id} href={`#${id}`} onClick={go(id)} aria-current={active === id ? 'location' : undefined}>{label}</a>
  ));
  const track = () => void dismiss(() => setTrackOpen(true));
  const booking = (
    <a href="#vessel" className="btn primary small nav-book" onClick={go('vessel')} onPointerMove={moveArrow}
      onPointerLeave={e => { e.currentTarget.style.removeProperty('--arrow-x'); e.currentTarget.style.removeProperty('--arrow-y'); }}>
      Book a Slot <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
  const logo = <img src={company.logo} alt={company.name} width="720" height="187" />;

  return (
    <header ref={header} className={`header${compact ? ' compact' : ''}${dark ? ' on-navy' : ''}`}>
      <a href="#home" onClick={go('home')} className="brand">{logo}</a>
      <nav aria-label="Primary">{links}</nav>
      <div className="head-actions">
        <button type="button" className="link-btn" onClick={track}>Track Shipment</button>
        {booking}
        <button type="button" className="icon-btn menu-btn" aria-label="Open menu" aria-controls="site-menu" aria-expanded={open}
          onClick={() => { menu.current!.showModal(); closeButton.current!.focus({ preventScroll: true }); setOpen(true); }}><Menu /></button>
      </div>
      <dialog id="site-menu" ref={menu} className="menu" aria-label="Menu"
        onCancel={e => { e.preventDefault(); void dismiss(); }}
        onClose={() => { closing.current = false; delete menu.current!.dataset.closing; setOpen(false); }}
        onClick={e => { if (e.target === menu.current && e.clientX < menu.current!.getBoundingClientRect().left) void dismiss(); }}>
        <div className="menu-head">
          <a className="brand" href="#home" onClick={go('home')}>{logo}</a>
          <button type="button" ref={closeButton} className="icon-btn" aria-label="Close menu" onClick={() => void dismiss()}><X /></button>
        </div>
        <nav aria-label="Mobile">{links}</nav>
        <div className="menu-actions">
          <button type="button" className="btn outline" onClick={track}>Track Shipment</button>
          {booking}
        </div>
      </dialog>
    </header>
  );
}
