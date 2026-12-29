import { X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { company } from '../../data/company';
import { useBooking } from '../../hooks/useBooking';
import type { ReferenceType } from '../../types';

const types: Record<ReferenceType, { label: string; example: string; pattern: RegExp; error: string }> = {
  container: { label: 'Container Number', example: 'ABCU1234567', pattern: /^[A-Z]{4}\d{7}$/, error: 'A container number is 4 letters followed by 7 digits.' },
  bl: { label: 'Bill of Lading Number', example: 'Your B/L number', pattern: /^[A-Z0-9/-]{6,24}$/, error: 'Enter 6 to 24 letters, digits, “/” or “-”.' },
  booking: { label: 'Booking Reference Number', example: 'Your booking reference', pattern: /^[A-Z0-9/-]{6,24}$/, error: 'Enter 6 to 24 letters, digits, “/” or “-”.' },
};

export function TrackDialog() {
  const { trackOpen, setTrackOpen } = useBooking();
  const ref = useRef<HTMLDialogElement>(null);
  const [type, setType] = useState<ReferenceType>('container');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<{ ok: boolean; ref: string } | null>(null);

  useEffect(() => { if (trackOpen) ref.current!.showModal(); else ref.current!.close(); }, [trackOpen]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = value.replace(/\s+/g, '').toUpperCase();
    setResult({ ok: types[type].pattern.test(clean), ref: clean });
  };

  return (
    <dialog ref={ref} className="track" aria-labelledby="track-title" onClose={() => setTrackOpen(false)}>
      <button type="button" className="icon-btn close" onClick={() => setTrackOpen(false)} aria-label="Close tracking"><X /></button>
      <p className="eyebrow">Track Shipment</p>
      <h2 id="track-title">Where is your cargo?</h2>
      <p className="config-note">Live tracking integration is pending. This form checks the reference format only and shows no shipment data.</p>
      <form noValidate onSubmit={submit}>
        <fieldset>
          <legend>Reference type</legend>
          {(Object.keys(types) as ReferenceType[]).map((k) => (
            <label key={k} className="radio">
              <input type="radio" name="ref-type" checked={type === k} onChange={() => { setType(k); setResult(null); }} />{types[k].label}
            </label>
          ))}
        </fieldset>
        <div className="field">
          <label htmlFor="track-ref">{types[type].label}</label>
          <input id="track-ref" value={value} maxLength={30} placeholder={types[type].example} autoComplete="off"
            aria-invalid={result ? !result.ok : false} onChange={(e) => { setValue(e.target.value); setResult(null); }} />
        </div>
        <button type="submit" className="btn primary">Check reference</button>
        <div role="status">
          {result && !result.ok && <p className="error">{types[type].error}</p>}
          {result?.ok && (
            <p className="status">The format looks right, but online tracking is not connected yet. Ask the team about{' '}
              <a href={`mailto:${company.email}?subject=${encodeURIComponent(`Shipment status — ${types[type].label} ${result.ref}`)}`}>{result.ref} by email</a>{' '}
              or call {company.phones[1]}.</p>
          )}
        </div>
      </form>
    </dialog>
  );
}
