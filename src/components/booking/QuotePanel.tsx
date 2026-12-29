import { Copy, Mail, MessageCircle, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { company } from '../../data/company';
import { pad, slotLabel } from '../../data/vesselSlots';
import { useBooking } from '../../hooks/useBooking';
import { MOBILE, useMedia } from '../../hooks/useMedia';
import type { QuoteForm, QuoteRequest } from '../../types';
import { emailSubject, mailtoUrl, quoteMessage, validateQuote, whatsappUrl, type FormErrors } from '../../utils/quote';

const fields: { key: keyof QuoteForm; label: string; autoComplete?: string; type?: string; max: number; hint?: string }[] = [
  { key: 'name', label: 'Full name', autoComplete: 'name', max: 80 },
  { key: 'company', label: 'Company name', autoComplete: 'organization', max: 100 },
  { key: 'whatsapp', label: 'WhatsApp number', autoComplete: 'tel', type: 'tel', max: 22, hint: '+91 …' },
  { key: 'cargo', label: 'Cargo type', max: 100, hint: 'e.g. textiles, frozen food, machinery' },
];

export function QuotePanel() {
  const { panelOpen, setPanel, route, equipment, slot, form, setForm } = useBooking();
  const mobile = useMedia(MOBILE);
  const ref = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState('');

  useEffect(() => {
    const d = ref.current!;
    if (!panelOpen) { d.close(); return; }
    const opener = document.activeElement as HTMLElement | SVGElement | null;
    d.close();
    if (mobile) d.showModal(); else d.show();
    d.focus({ preventScroll: true });
    document.documentElement.classList.toggle('sheet-open', mobile);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setPanel(false);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('keydown', esc);
      document.documentElement.classList.remove('sheet-open');
      d.close();
      opener?.focus({ preventScroll: true });
    };
  }, [panelOpen, mobile, setPanel]);

  useEffect(() => setStatus(''), [route, equipment, slot, form]);

  const request: QuoteRequest | null = slot && { ...form, route, equipment, slot };

  /** Returns the request only when the form is complete; otherwise focuses the first problem. */
  const checked = () => {
    const found = validateQuote(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { document.getElementById(`q-${first}`)?.focus(); return null; }
    return request;
  };

  const whatsapp = (e: FormEvent) => {
    e.preventDefault();
    const q = checked();
    if (!q || !company.whatsapp) return;
    window.open(whatsappUrl(q), '_blank', 'noopener,noreferrer');
    setStatus('WhatsApp is opening with your request. Review it and press send there; nothing has been sent or booked yet.');
  };
  const email = () => {
    const q = checked();
    if (!q) return;
    window.location.href = mailtoUrl(q);
    setStatus('Your email app should open with a draft. Nothing is sent until you send it. No email app? Copy the details below.');
  };
  const copy = async () => {
    const q = checked();
    if (!q) return;
    try {
      await navigator.clipboard.writeText(`To: ${company.email}\nSubject: ${emailSubject(q)}\n\n${quoteMessage(q)}`);
      setStatus('Request details copied.');
    } catch {
      setStatus(`Copying is blocked in this browser. Please email ${company.email} or call ${company.phones[1]}.`);
    }
  };

  return (
    <dialog ref={ref} className="quote-panel" aria-labelledby="quote-title" tabIndex={-1} onCancel={(e) => { e.preventDefault(); setPanel(false); }}>
      <div className="grab" aria-hidden="true" />
      <button type="button" className="icon-btn close" onClick={() => setPanel(false)} aria-label="Close quotation panel"><X /></button>
      <p className="eyebrow">Quotation request</p>
      <h2 id="quote-title">Your cargo. Your next move.</h2>
      {slot && (
        <dl className="manifest">
          <div className="wide"><dt>Route</dt><dd>{route.origin} → {route.destination}</dd></div>
          <div><dt>Origin port</dt><dd>{route.origin}</dd></div>
          <div><dt>Destination port</dt><dd>{route.destination}</dd></div>
          <div><dt>Equipment</dt><dd>{equipment.name}</dd></div>
          <div><dt>Vessel slot</dt><dd>{slotLabel(slot)}</dd></div>
          <div><dt>Bay</dt><dd>{pad(slot.bay)}</dd></div>
          <div><dt>Row</dt><dd>{pad(slot.row)}</dd></div>
          <div className="wide"><dt>Illustrative transit</dt><dd>{route.transitTime} · {route.frequency} · Cut-off {route.nextCutoff}</dd></div>
        </dl>
      )}
      <form noValidate onSubmit={whatsapp}>
        {fields.map((f) => (
          <div className="field" key={f.key}>
            <label htmlFor={`q-${f.key}`}>{f.label} <span aria-hidden="true">*</span></label>
            <input id={`q-${f.key}`} type={f.type ?? 'text'} autoComplete={f.autoComplete} maxLength={f.max} placeholder={f.hint} required
              value={form[f.key]} aria-invalid={!!errors[f.key]} aria-describedby={errors[f.key] ? `e-${f.key}` : undefined}
              onChange={(e) => { setForm({ ...form, [f.key]: e.target.value }); setErrors({ ...errors, [f.key]: undefined }); }} />
            {errors[f.key] && <p className="error" id={`e-${f.key}`} role="alert">{errors[f.key]}</p>}
          </div>
        ))}
        <p className="required-note">* Required</p>
        <button type="submit" className="btn primary" disabled={!company.whatsapp}><MessageCircle size={18} />Get Rate on WhatsApp</button>
        {!company.whatsapp && <p className="config-note">WhatsApp is switched off: no approved Sky Bliss WhatsApp number has been configured yet. Please use email.</p>}
        <button type="button" className="btn outline" onClick={email}><Mail size={18} />Request Quote by Email</button>
        <button type="button" className="btn text" onClick={copy}><Copy size={16} />Copy request details</button>
        <p className="status" role="status">{status}</p>
      </form>
      <p className="disclaimer">Slot selection is illustrative and subject to actual vessel availability and confirmation by Sky Bliss.</p>
    </dialog>
  );
}
