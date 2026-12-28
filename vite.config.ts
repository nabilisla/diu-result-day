import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths allow this Vite app to work at a GitHub Pages
// project URL (https://USERNAME.github.io/REPOSITORY/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
