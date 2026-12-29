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
    return () => document.removeEventListener('visibilitychange', vis);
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
