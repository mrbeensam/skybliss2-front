import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Story } from '../sections/Story';
import { Network } from '../sections/Network';
import { FinalCta, Services, Specialists, Why } from '../sections/Sections';

export default function BelowFold() {
  useEffect(() => { ScrollTrigger.refresh(); }, []);
  return (
    <>
      <Story />
      <Specialists />
      <Services />
      <Network />
      <Why />
      <FinalCta />
    </>
  );
}
