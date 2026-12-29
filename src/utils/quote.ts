import { company } from '../data/company';
import { slotLabel } from '../data/vesselSlots';
import type { QuoteForm, QuoteRequest } from '../types';

export function quoteMessage(q: QuoteRequest) {
  return [
    'Hello Sky Bliss Shipping Agency,', '',
    'I would like to request a freight quotation.', '',
    `Name: ${q.name.trim()}`,
    `Company: ${q.company.trim()}`,
    `WhatsApp Number: ${q.whatsapp.trim()}`,
    `Cargo Type: ${q.cargo.trim()}`, '',
    `Shipping Route: ${q.route.origin} to ${q.route.destination}`,
    `Equipment: ${q.equipment.name}`,
    `Preferred Slot Reference: ${slotLabel(q.slot)}`, '',
    'Please confirm the actual vessel availability, sailing schedule, freight rate, and booking requirements.', '',
    'Thank you.',
  ].join('\n');
}

export const whatsappUrl = (q: QuoteRequest) =>
  `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(quoteMessage(q))}`;

export const emailSubject = (q: QuoteRequest) =>
  `Freight Quotation Request — ${q.route.origin} to ${q.route.destination}`;

export const mailtoUrl = (q: QuoteRequest) =>
  `mailto:${company.email}?subject=${encodeURIComponent(emailSubject(q))}&body=${encodeURIComponent(quoteMessage(q).replace(/\n/g, '\r\n'))}`;

export type FormErrors = Partial<Record<keyof QuoteForm, string>>;

export function validateQuote(f: QuoteForm): FormErrors {
  const errors: FormErrors = {};
  if (f.name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!f.company.trim()) errors.company = 'Enter your company name.';
  const digits = f.whatsapp.replace(/\D/g, '');
  if (!/^\+?[\d\s()-]+$/.test(f.whatsapp.trim()) || digits.length < 8 || digits.length > 15)
    errors.whatsapp = 'Enter a valid number with country code, for example +91 98765 43210.';
  if (!f.cargo.trim()) errors.cargo = 'Tell us what you are shipping.';
  return errors;
}
