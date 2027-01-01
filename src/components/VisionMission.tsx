import { Eye, Target } from 'lucide-react';
import { Reveal } from '../lib/motion';

const Mark = ({ children }: { children: string }) => <span className="text-orange">{children}</span>;

export default function VisionMission() {
  return (
    <section aria-label="Our vision and mission" className="mt-3 grid gap-3 px-2 sm:px-3 lg:grid-cols-2">
      <div className="rounded-[2rem] bg-white p-8 sm:p-14 lg:p-16">
        <Reveal>
          <Eye className="text-orange" size={40} strokeWidth={1.4} aria-hidden="true" />
          <h2 className="eyebrow mt-8">Our Vision</h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mt-6 font-display text-2xl font-bold leading-snug sm:text-4xl sm:leading-tight">
            “To enable the Indian Export Import community by providing <Mark>comprehensive transport solutions</Mark>, delivered competently at competitive rates.”
          </p>
        </Reveal>
      </div>
      <div className="rounded-[2rem] bg-navy p-8 text-white sm:p-14 lg:p-16">
        <Reveal>
          <Target className="text-orange" size={40} strokeWidth={1.4} aria-hidden="true" />
          <h2 className="eyebrow mt-8 !text-orange">Our Mission</h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mt-6 font-display text-xl font-bold leading-snug sm:text-2xl">
            “To help the Indian Export and Import community reach <Mark>newer markets and sources</Mark> through our global network and professional services.
          </p>
        </Reveal>
        <Reveal delay={0.25}>
          <p className="mt-6 text-lg leading-relaxed text-white/75">We strive for consistent and sustained growth through value-added services, innovative business practices and professional conduct.”</p>
        </Reveal>
      </div>
    </section>
  );
}
