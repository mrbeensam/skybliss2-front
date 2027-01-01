import { MaskImage, Reveal, SplitText } from '../lib/motion';

const PANELS = [
  { title: 'We Make the Difference', text: 'We take the time to understand your business needs.', image: 'vessel-bridge', alt: 'Container ship bridge and wake seen from above' },
  { title: 'End-to-End Solutions', text: 'Our simple, effective and people-focused approach supports your logistics requirements.', image: 'warehouse', alt: 'Forklift operator moving pallets in a warehouse' },
  { title: 'Helping Your Business Grow', text: 'Our expertise helps move your cargo across international markets.', image: 'vessel-coast', alt: 'Laden container ship heading out to open sea' },
];

export default function Approach() {
  return (
    <section aria-labelledby="approach-title" className="py-20 lg:py-32">
      <div className="wrap">
        <p className="eyebrow">Our Approach</p>
        <h2 id="approach-title" className="h2 mt-5 max-w-3xl"><SplitText text="Why Our Approach Makes a Difference." /></h2>
        <div className="mt-14 space-y-6">
          {PANELS.map((p, i) => (
            <article key={p.title} className="grid overflow-hidden rounded-[2rem] bg-white lg:grid-cols-5">
              <MaskImage src={`/img/${p.image}.jpg`} alt={p.alt} className={`aspect-[4/3] lg:col-span-3 lg:aspect-auto lg:h-[460px] ${i % 2 ? 'lg:order-2' : ''}`} />
              <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-2">
                <Reveal>
                  <span aria-hidden="true" className="font-display text-6xl font-extrabold text-orange">0{i + 1}</span>
                  <h3 className="mt-6 text-2xl font-extrabold uppercase leading-tight sm:text-3xl">{p.title}</h3>
                  <p className="mt-5 text-lg leading-relaxed text-slate">“{p.text}”</p>
                </Reveal>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
