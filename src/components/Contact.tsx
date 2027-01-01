import { AlertCircle, CheckCircle2, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FIELDS, SERVICES, validate } from '../../shared/enquiry.js';
import { COMPANY, tel } from '../content';
import { motion, useTransform } from 'framer-motion';
import { Reveal, SplitText, useMedia, useScrub } from '../lib/motion';

type Status = { state: 'idle' | 'sending' | 'sent' } | { state: 'failed'; message: string; mailto: string };
const empty = () => Object.fromEntries(FIELDS.map((f) => [f.name, ''])) as Record<string, string>;

export default function Contact({ service }: { service: string }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const form = useRef<HTMLFormElement>(null);
  // The form arrives as a tilted sheet and is flat before it can be used; phones only get the slide.
  const slot = useRef<HTMLDivElement>(null);
  const arrive = useScrub(slot, ['start 100%', 'start 55%']);
  const roomy = useMedia('(min-width: 768px)');
  const rotateX = useTransform(arrive, [0, 1], [roomy ? 12 : 0, 0]);
  const rotateY = useTransform(arrive, [0, 1], [roomy ? -10 : 0, 0]);
  const lift = useTransform(arrive, [0, 1], [90, 0]);

  useEffect(() => { if (service) setValues((v) => ({ ...v, service })); }, [service]);

  const focusFirst = (errs: Record<string, string>) => {
    const first = FIELDS.find((f) => errs[f.name]);
    if (first) (form.current?.elements.namedItem(first.name) as HTMLElement | null)?.focus();
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const check = validate(values);
    setErrors(check.errors);
    if (!check.ok) { focusFirst(check.errors); return; }
    setStatus({ state: 'sending' });
    // If sending fails, the visitor keeps their text and can send it from their own mail app.
    const body = FIELDS.map((f) => `${f.label}: ${check.values[f.name] || '-'}`).join('\n');
    const mailto = `mailto:${COMPANY.email}?subject=${encodeURIComponent(`Enquiry: ${check.values.service}`)}&body=${encodeURIComponent(body)}`;
    try {
      const website = (form.current?.elements.namedItem('website') as HTMLInputElement).value;
      const res = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/contact`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...check.values, website }), signal: AbortSignal.timeout(20_000),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok === true) { setStatus({ state: 'sent' }); setValues(empty()); return; }
      if (data?.fields) { setErrors(data.fields); focusFirst(data.fields); }
      setStatus({ state: 'failed', message: data?.error ?? 'We could not send your enquiry.', mailto });
    } catch {
      setStatus({ state: 'failed', message: 'We could not reach the server.', mailto });
    }
  }

  const rows = [
    { icon: MapPin, label: 'Office', body: <address className="not-italic">{COMPANY.address[0]}<br />{COMPANY.address[1]}</address> },
    { icon: Phone, label: 'Telephone', body: COMPANY.phones.map((p) => <a key={p} href={tel(p)} className="block hover:text-orange-deep">{p}</a>) },
    { icon: Mail, label: 'Email', body: <a href={`mailto:${COMPANY.email}`} className="break-all hover:text-orange-deep">{COMPANY.email}</a> },
  ];

  return (
    <section id="contact" className="py-20 lg:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <p className="eyebrow">Contact and Enquiry</p>
          <h2 className="h2 mt-5"><SplitText text="Let's Move Your Business Forward." /></h2>
          <Reveal><p className="mt-6 text-lg leading-relaxed text-slate">Have a shipping requirement? Connect with our team and discover the right logistics solution for your business.</p></Reveal>
          <Reveal delay={0.1}>
            <p className="mt-10 font-display text-xl font-extrabold">{COMPANY.name}</p>
            <ul className="mt-5 space-y-5">
              {rows.map(({ icon: Icon, label, body }) => (
                <li key={label} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-orange shadow-sm"><Icon size={20} aria-hidden="true" /></span>
                  <div><p className="text-xs font-bold uppercase tracking-widest text-slate">{label}</p><div className="mt-1 font-semibold leading-relaxed">{body}</div></div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div ref={slot}>
        <motion.form ref={form} noValidate onSubmit={submit} style={{ rotateX, rotateY, y: lift, transformPerspective: 1300, transformOrigin: '50% 0%' }} className="relative rounded-[2rem] bg-white p-6 shadow-xl sm:p-10">
          <div className="grid gap-5 sm:grid-cols-2">
            {FIELDS.map((f) => {
              const id = `f-${f.name}`;
              const props = {
                id, name: f.name, value: values[f.name], required: f.required, maxLength: f.max, autoComplete: f.autoComplete,
                'aria-invalid': !!errors[f.name], 'aria-describedby': errors[f.name] ? `${id}-error` : undefined, className: 'field',
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
                  setValues((v) => ({ ...v, [f.name]: e.target.value }));
                  setErrors(({ [f.name]: _, ...rest }) => rest);
                  setStatus((s) => (s.state === 'sending' ? s : { state: 'idle' }));
                },
              };
              return (
                <Reveal key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
                    {f.label} {f.required ? <span className="text-orange-deep" aria-hidden="true">*</span> : <span className="font-medium text-slate">(optional)</span>}
                  </label>
                  {f.type === 'select' ? (
                    <select {...props}><option value="">Select a service</option>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select>
                  ) : f.type === 'textarea' ? (
                    <textarea {...props} rows={f.name === 'cargo' ? 2 : 4} />
                  ) : (
                    <input {...props} type={f.type ?? 'text'} />
                  )}
                  {errors[f.name] && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-red-700">{errors[f.name]}</p>}
                </Reveal>
              );
            })}
          </div>
          <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <button type="submit" disabled={status.state === 'sending'} className="btn btn-orange mt-7 w-full disabled:cursor-wait disabled:opacity-70 sm:w-auto">
            {status.state === 'sending' && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
            {status.state === 'sending' ? 'Sending…' : 'Submit Enquiry'}
          </button>
          <div aria-live="polite">
            {status.state === 'sent' && (
              <p className="mt-5 flex gap-3 rounded-2xl bg-green-50 p-4 font-medium text-green-800"><CheckCircle2 className="shrink-0" aria-hidden="true" />Thank you. Your enquiry has been sent to our team.</p>
            )}
            {status.state === 'failed' && (
              <div className="mt-5 flex gap-3 rounded-2xl bg-red-50 p-4 text-red-800">
                <AlertCircle className="shrink-0" aria-hidden="true" />
                <p className="font-medium">{status.message} Your details are still in the form. <a className="font-bold underline" href={status.mailto}>Send them by email instead</a> or call <a className="font-bold underline" href={tel(COMPANY.phones[0])}>{COMPANY.phones[0]}</a>.</p>
              </div>
            )}
          </div>
        </motion.form>
        </div>
      </div>
    </section>
  );
}
