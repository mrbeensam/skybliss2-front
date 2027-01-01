import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// During `dev` and `preview`, /api goes to the backend (run `npm run dev` in ../backend).
const proxy = { '/api': 'http://localhost:3001' };

export default defineConfig({ plugins: [react(), tailwindcss()], server: { proxy }, preview: { proxy } });
