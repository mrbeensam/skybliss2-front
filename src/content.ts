export const COMPANY = {
  name: 'SKY BLISS – CONTAINER LINE',
  legal: 'Sky Bliss Shipping Agency Pvt. Ltd.',
  email: 'info@skyblissindia.com',
  phones: ['+91 2240065116', '+91 8104555437'],
  address: ['Office No. 41B, Neco Chambers,', 'Sector – 11, CBD Belapur – 400614, India.'],
  linkedin: 'https://in.linkedin.com/company/sky-bliss-india',
  instagram: 'https://www.instagram.com/skyblissindia/',
};

/**
 * The opening: short muted clips in the order they are cut together while the visitor scrolls.
 * `focus` is what stays in view on narrow screens, as fractions of the picture.
 */
export const OPENING_SHOTS = [
  { video: '/video/shot-sea.mp4', poster: '/img/shot-sea.jpg', focus: [0.5, 0.6] },
  { video: '/video/shot-cranes.mp4', poster: '/img/shot-cranes.jpg', focus: [0.45, 0.5] },
  { video: '/video/shot-stacker.mp4', poster: '/img/shot-stacker.jpg', focus: [0.7, 0.6] },
];

export const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;

export const NAV = [
  ['home', 'Home'], ['about', 'About Us'], ['services', 'Services'],
  ['network', 'Our Network'], ['gallery', 'Gallery'], ['contact', 'Contact Us'],
] as const;

export const SERVICE_CARDS = [
  { name: 'NVOCC', tags: ['Flexible routing', 'Competitive freight', 'Reliable sailings'], image: 'nvocc', summary: 'Flexible container solutions supported by strong global principals, competitive freight structures and reliable sailing schedules.', detail: 'As a non-vessel operating common carrier, Sky Bliss arranges capacity through international principals and coordinates equipment, documentation and transit for exporters, importers and logistics partners.' },
  { name: 'Global Container Trading', tags: ['Dry', 'Reefer', 'Open Top', 'Flat Rack'], image: 'container-trading', summary: 'Worldwide trading of Dry, Reefer, Open Top and Flat Rack containers.', detail: 'Sky Bliss coordinates sourcing and positioning with shipping lines, logistics providers and traders. Equipment selection reflects cargo dimensions, loading needs and the port where the container is required.' },
  { name: 'Sea Freight', tags: ['FCL', 'LCL', 'Optimised routing'], image: 'sea-freight', summary: 'End-to-end ocean freight solutions for FCL and LCL cargo with optimised routing and reliable transit.', detail: 'The team selects carrier routes, arranges documentation and tracks the shipment. Planning considers sailing schedules, freight cost and the coordination needed at destination.' },
  { name: 'Air Freight', tags: ['Time-critical', 'High-value', 'Secure handling'], image: 'air-freight', summary: 'Time-critical and high-value air freight solutions for urgent international cargo movements.', detail: 'Sky Bliss works with airlines and international partners to coordinate express shipments and specialised air cargo, including documentation, secure handling and transit monitoring.' },
  { name: 'Project and Special Cargo', tags: ['ODC', 'Heavy lift', 'Technical coordination'], image: 'project-cargo', summary: 'Specialised handling of ODC, heavy lift and project cargo through detailed planning and technical coordination.', detail: 'Each movement starts with a technical assessment of the cargo and route. The team selects lifting and transport equipment, coordinates with authorities and oversees the work on the ground.' },
  { name: 'Customs Clearance', tags: ['Import', 'Export', 'Documentation'], image: 'customs', summary: 'Professional customs clearance, regulatory compliance and accurate documentation.', detail: 'Sky Bliss manages the paperwork and regulatory requirements that apply to cargo crossing borders, and coordinates with customs authorities to support timely release.' },
  { name: 'Reefer Cargo', tags: ['Pharmaceuticals', 'Food', 'Perishables'], image: 'reefer', summary: 'Temperature-controlled logistics for pharmaceuticals, food and perishable goods.', detail: 'The team matches refrigerated equipment to the cargo, coordinates handling procedures and monitors transit conditions to preserve product integrity from collection through delivery.' },
  { name: 'Multimodal Transportation', tags: ['Sea', 'Air', 'Road', 'Rail'], image: 'multimodal', summary: 'Integrated transportation combining sea, air, road and rail.', detail: 'Sky Bliss plans the combination of transport modes around the cargo, destination, cost and delivery priorities. Coordinated handovers help customers retain visibility between legs.' },
];

export const GALLERY = [
  { file: 'vessel-coast', cat: 'Container vessels', alt: 'Loaded container ship under way near a hilly coastline' },
  { file: 'warehouse', cat: 'Warehouse operations', alt: 'Forklift moving wrapped pallets inside a warehouse' },
  { file: 'terminal', cat: 'Cargo terminals', alt: 'Container terminal with cranes along both quays' },
  { file: 'gallery-2', cat: 'Special cargo', alt: 'Oversized industrial vessel secured on a heavy-haul trailer' },
  { file: 'vessel-bridge', cat: 'Container vessels', alt: "Aerial view of a container ship's bridge and wake" },
  { file: 'port-dusk', cat: 'Port operations', alt: 'Harbour cranes silhouetted at dusk' },
  { file: 'reefer', cat: 'Shipping containers', alt: 'Technician inspecting refrigerated containers' },
  { file: 'gallery-1', cat: 'Cargo terminals', alt: 'Cranes handling industrial pipe at a terminal' },
  { file: 'warehouse-forklift', cat: 'Warehouse operations', alt: 'Forklift loading timber beside a warehouse' },
  { file: 'project-cargo', cat: 'Special cargo', alt: 'Heavy offshore equipment being lifted by crane' },
  { file: 'sea-freight', cat: 'Shipping containers', alt: 'Stern view of a ship stacked high with shipping containers' },
  { file: 'port-evening', cat: 'Port operations', alt: 'Container port at sunset with ships alongside' },
];
