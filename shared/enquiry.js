/** Enquiry rules shared by the browser form and the server, so the two never disagree. */
export const SERVICES = [
  'NVOCC', 'Global Container Trading', 'Sea Freight', 'Air Freight',
  'Project and Special Cargo', 'Customs Clearance', 'Reefer Cargo', 'Multimodal Transportation',
];

export const FIELDS = [
  { name: 'firstName', label: 'First Name', required: true, max: 80, autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last Name', required: true, max: 80, autoComplete: 'family-name' },
  { name: 'company', label: 'Company Name', required: false, max: 120, autoComplete: 'organization' },
  { name: 'email', label: 'Email', required: true, max: 160, type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone Number', required: true, max: 30, type: 'tel', autoComplete: 'tel' },
  { name: 'service', label: 'Service Required', required: true, max: 60, type: 'select' },
  { name: 'origin', label: 'Origin', required: true, max: 120 },
  { name: 'destination', label: 'Destination', required: true, max: 120 },
  { name: 'cargo', label: 'Cargo Details', required: false, max: 600, type: 'textarea' },
  { name: 'message', label: 'Message', required: false, max: 2000, type: 'textarea' },
];

/** @param {Record<string, unknown>} input */
export function validate(input) {
  /** @type {Record<string, string>} */ const values = {};
  /** @type {Record<string, string>} */ const errors = {};
  for (const f of FIELDS) {
    const raw = input?.[f.name];
    let value = typeof raw === 'string' ? raw.trim() : '';
    // Single-line fields must not carry line breaks into the email.
    if (f.type !== 'textarea') value = value.replace(/[\r\n]+/g, ' ');
    values[f.name] = value;
    if (!value) { if (f.required) errors[f.name] = `${f.label} is required.`; continue; }
    if (value.length > f.max) errors[f.name] = `${f.label} must be ${f.max} characters or fewer.`;
    else if (f.name === 'email' && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(value)) errors.email = 'Enter a valid email address.';
    else if (f.name === 'phone' && !/^\+?[\d\s().-]{7,}$/.test(value)) errors.phone = 'Enter a valid phone number.';
    else if (f.name === 'service' && !SERVICES.includes(value)) errors.service = 'Choose a service from the list.';
  }
  return { values, errors, ok: Object.keys(errors).length === 0 };
}
