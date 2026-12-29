import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Story } from '../sections/Story';
import { Network } from '../sections/Network';
import { FinalCta, Services, Specialists, Why } from '../sections/Sections';

export default function BelowFold() {
  useEffect(() => {
    ScrollTrigger.refresh();
    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('shown');
        io.unobserve(entry.target);
      }
    }));
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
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
