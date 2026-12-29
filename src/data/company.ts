// Sources: skybliss.fiveminfotech.com, skyblissindia.com and the company brochure.
export const company = {
  name: 'Sky Bliss Shipping Agency Pvt. Ltd.',
  logo: '/images/sky-bliss-logo.png',
  email: 'info@skyblissindia.com',
  phones: ['+91 22 4006 5116', '+91 81045 55437'],
  /** No WhatsApp number is published by the company; set VITE_WHATSAPP_NUMBER once approved. */
  whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, ''),
  address: '204 & 205, B Wing, Mahaavir Icon, Sector 15, CBD Belapur, Navi Mumbai, Maharashtra 400614',
  branches: ['Mundra', 'Chennai', 'Hazira', 'Ludhiana'],
  website: 'https://skyblissindia.com/',
  stats: { countries: 22, ports: 65 },
  socials: [
    { label: 'LinkedIn', href: 'https://in.linkedin.com/company/sky-bliss-india' },
    { label: 'Instagram', href: 'https://www.instagram.com/skyblissindia/' },
  ],
  intro:
    'Sky Bliss is a non-vessel operating common carrier serving exporters, importers and logistics partners across Asia. The team specialises in full container loads, special equipment and project cargo, with customised arrangements for each movement.',
  mission:
    'Help Indian exporters and importers reach new markets and sources through a global network and professional services. Sustain growth through value-added services, innovative business practices and professional conduct.',
  vision:
    'Give India’s export and import community access to comprehensive transport services, delivered competently at competitive rates.',
} as const;
