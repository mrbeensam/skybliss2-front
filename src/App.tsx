import { lazy, Suspense, useEffect } from 'react';
import { QuotePanel } from './components/booking/QuotePanel';
import { StickyCta } from './components/booking/StickyCta';
import { TrackDialog } from './components/booking/TrackDialog';
import { Materials } from './components/ui/Iso';
import { Header } from './components/navigation/Header';
import { BookingProvider } from './hooks/useBooking';
import { Hero } from './sections/Hero';
import { Footer } from './sections/Footer';

const Below = lazy(() => import('./pages/BelowFold'));

export default function App() {
  useEffect(() => {
    const vis = () => document.documentElement.classList.toggle('tab-hidden', document.hidden);
    document.addEventListener('visibilitychange', vis);
    // Progressive reveal: content is visible by default; it is only hidden once observed off screen.
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); }
      else if (e.boundingClientRect.top > 0) e.target.classList.add('pending');
    }), { rootMargin: '0px 0px -8% 0px' });
    const scan = () => document.querySelectorAll('.reveal:not([data-seen])').forEach((el) => { el.setAttribute('data-seen', ''); io.observe(el); });
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('root')!, { childList: true, subtree: true });
    scan();
    return () => { document.removeEventListener('visibilitychange', vis); io.disconnect(); mo.disconnect(); };
  }, []);
  return (
    <BookingProvider>
      <Materials />
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Suspense fallback={<div className="loading">Loading…</div>}><Below /></Suspense>
      </main>
      <Footer />
      <StickyCta />
      <QuotePanel />
      <TrackDialog />
    </BookingProvider>
  );
}
