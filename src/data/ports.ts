// Port list as printed in the Sky Bliss brochure ("Ports We Serve"). Coordinates are approximate, for drawing only.
export interface Port { name: string; lon: number; lat: number }
export interface Region { id: string; name: string; ports: Port[] }
const p = (name: string, lon: number, lat: number): Port => ({ name, lon, lat });

export const regions: Region[] = [
  { id: 'isc', name: 'Indian Subcontinent', ports: [
    p('Nhava Sheva', 72.95, 18.95), p('Mundra', 69.7, 22.8), p('Chennai', 80.3, 13.1), p('Vizag', 83.3, 17.7),
    p('Tuticorin', 78.2, 8.75), p('Kolkata', 88.3, 22.5), p('Cochin', 76.25, 9.95), p('Colombo', 79.85, 6.95),
    p('Chittagong', 91.8, 22.3), p('Karachi', 67, 24.85)] },
  { id: 'gulf', name: 'Gulf & Red Sea', ports: [
    p('Jebel Ali', 55.05, 25), p('Sohar', 56.7, 24.4), p('Salalah', 54, 17), p('Hamad', 51.6, 25),
    p('Umm Qasr', 47.95, 30.05), p('Kuwait', 47.95, 29.35), p('Bahrain', 50.6, 26.2), p('Dammam', 50.1, 26.45),
    p('Jeddah', 39.15, 21.5), p('Aqaba', 35, 29.5), p('Djibouti', 43.15, 11.6), p('Sokhna', 32.35, 29.65),
    p('Port Sudan', 37.2, 19.6), p('Aden', 45, 12.8), p('Hodeida', 42.95, 14.8)] },
  { id: 'sea', name: 'South East Asia', ports: [
    p('Port Klang', 101.4, 3), p('Singapore', 103.8, 1.3), p('Belawan', 98.7, 3.8), p('Jakarta', 106.85, -6.1),
    p('Surabaya', 112.75, -7.2), p('Haiphong', 106.7, 20.85), p('Ho Chi Minh', 106.75, 10.75), p('Bangkok', 100.6, 13.7)] },
  { id: 'fe', name: 'Far East', ports: [p('Shanghai', 121.5, 31.2), p('Ningbo', 121.85, 29.9), p('Qingdao', 120.3, 36.05)] },
];

export const allPorts = regions.flatMap((r) => r.ports);
export const port = (name: string) => allPorts.find((x) => x.name === name)!;
