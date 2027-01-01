import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import { useCallback, useState } from 'react';
import About from './components/About';
import Approach from './components/Approach';
import Contact from './components/Contact';
import Footer, { ScrollTop } from './components/Footer';
import Gallery from './components/Gallery';
import Nav from './components/Nav';
import Network from './components/Network';
import Preloader from './components/Preloader';
import Services from './components/Services';
import Studio from './components/Studio';
import Story from './components/Story';
import VisionMission from './components/VisionMission';

export default function App() {
  const [ready, setReady] = useState(false);
  const [service, setService] = useState('');
  const still = useReducedMotion();
  const done = useCallback(() => setReady(true), []);

  const page = (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[110] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3">Skip to content</a>
      <AnimatePresence>{!ready && <Preloader onDone={done} />}</AnimatePresence>
      <Studio />
      <Nav />
      <div className="overflow-x-clip px-[var(--fx)]">
      <main id="main">
        <Story />
        <Services onEnquire={setService} />
        <div className="bg-mist pt-3">
        <About />
        <Network />
        <VisionMission />
        <Approach />
        <Gallery />
        <Contact service={service} />
        </div>
      </main>
      <Footer onService={setService} />
      </div>
      <ScrollTop />
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      {still ? page : <ReactLenis root options={{ anchors: true, lerp: 0.085 }}>{page}</ReactLenis>}
    </MotionConfig>
  );
}
