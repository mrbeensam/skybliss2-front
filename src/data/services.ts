// Descriptions are taken from the existing Sky Bliss website.
export type ServiceArtKind = 'nvocc' | 'trading' | 'sea' | 'air' | 'project' | 'customs' | 'reefer' | 'multimodal';

export const services: { id: ServiceArtKind; name: string; summary: string; detail: string }[] = [
  { id: 'nvocc', name: 'NVOCC', summary: 'Containerised shipping with flexible routing and scheduled sailings across Asia.',
    detail: 'As a non-vessel operating common carrier, Sky Bliss arranges capacity through international principals and coordinates equipment, documentation and transit for exporters, importers and logistics partners.' },
  { id: 'trading', name: 'Global Container Trading', summary: 'Dry, refrigerated, open top and flat rack containers supplied across major international ports.',
    detail: 'Sky Bliss coordinates sourcing and positioning with shipping lines, logistics providers and traders. Equipment selection reflects cargo dimensions, loading needs and the port where the container is required.' },
  { id: 'sea', name: 'Sea Freight', summary: 'Full-container and less-than-container-load ocean freight from booking through delivery.',
    detail: 'The team selects carrier routes, arranges documentation and tracks the shipment. Planning considers sailing schedules, freight cost and the coordination needed at destination.' },
  { id: 'air', name: 'Air Freight', summary: 'Air transport for urgent, high-value and time-sensitive cargo.',
    detail: 'Sky Bliss works with airlines and international partners to coordinate express shipments and specialised air cargo. The service includes documentation, secure handling and transit monitoring.' },
  { id: 'project', name: 'Project and Special Cargo', summary: 'Transport planning for heavy lifts, oversized equipment and project consignments.',
    detail: 'Each movement starts with a technical assessment of the cargo and route. The team selects lifting and transport equipment, coordinates with authorities and oversees the work on the ground.' },
  { id: 'customs', name: 'Customs Clearance', summary: 'Import and export clearance, with documentation and customs coordination.',
    detail: 'Sky Bliss manages the paperwork and regulatory requirements that apply to cargo crossing borders. Its team coordinates with customs authorities to support timely release.' },
  { id: 'reefer', name: 'Reefer Cargo', summary: 'Temperature-controlled transport for food, perishables and pharmaceuticals.',
    detail: 'The team matches refrigerated equipment to the cargo, coordinates handling procedures and monitors transit conditions to preserve product integrity from collection through delivery.' },
  { id: 'multimodal', name: 'Multimodal Transportation', summary: 'Coordinated sea, air, road and rail transport for international shipments.',
    detail: 'Sky Bliss plans the combination of transport modes around the cargo, destination, cost and delivery priorities. Coordinated handovers help customers retain visibility between legs.' },
];
