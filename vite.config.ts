import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { seoStaticRoutesPlugin } from './scripts/seo-vite-plugin.ts';

export default defineConfig({
  plugins: [react(), tailwindcss(), seoStaticRoutesPlugin()],
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]/,
              priority: 30,
            },
            {
              name: 'r3f-drei',
              test: /node_modules[\\/](@react-three|three-stdlib|troika|suspend-react|maath)[\\/]/,
              priority: 25,
            },
            {
              name: 'icons',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
});
