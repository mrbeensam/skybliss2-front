import { motion } from 'framer-motion';
import { Anchor } from 'lucide-react';
import { useRef } from 'react';
import { MaskImage, Reveal, Screen, SplitText, useScrub } from '../lib/motion';

export default function About() {
  const rule = useRef<HTMLDivElement>(null);
  const grow = useScrub(rule);
  return (
    <Screen id="about" className="surface mt-3 bg-white py-20 lg:py-32">
      <div className="wrap grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        <div className="relative">
          <MaskImage src="/img/port-evening.jpg" alt="Container ships berthed beneath port cranes at sunset" className="aspect-[4/5] max-h-[680px] w-full rounded-3xl" />
          <Reveal className="absolute -bottom-8 right-3 max-w-xs sm:right-[-1.5rem]">
            <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-2xl">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange text-white"><Anchor aria-hidden="true" /></span>
            <p className="text-sm leading-snug text-slate"><strong className="block font-display text-lg text-navy">NVOCC</strong>Gulf, Far East and Indian Subcontinent</p>
            </div>
          </Reveal>
        </div>
        <div>
          <p className="eyebrow">About Sky Bliss</p>
          <h2 className="h2 mt-5"><SplitText text="Moving Global Trade Forward." /></h2>
          <motion.div ref={rule} aria-hidden="true" className="my-8 h-1 w-24 origin-left bg-orange" style={{ scaleX: grow }} />
          <div className="space-y-5 text-base leading-relaxed text-slate sm:text-lg">
            <Reveal><p className="text-navy">SKY BLISS is one of the leading NVOCCs in the Gulf, Far East and Indian Subcontinent, with an active presence in Southeast Asia and Upper Gulf.</p></Reveal>
            <Reveal delay={0.1}><p>With a young, energetic and professionally trained team, we are committed to supporting customers throughout their cargo movement requirements.</p></Reveal>
            <Reveal delay={0.2}><p>We specialise in full container loads, special equipment and project cargo, supported by an extensive network across Asia.</p></Reveal>
          </div>
        </div>
      </div>
    </Screen>
  );
}
