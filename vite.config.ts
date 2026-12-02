import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { moleculeHashesPlugin } from './scripts/molecule-hashes-plugin.ts';
import { seoStaticRoutesPlugin } from './scripts/seo-vite-plugin.ts';

export default defineConfig({
  plugins: [react(), tailwindcss(), moleculeHashesPlugin(), seoStaticRoutesPlugin()],
  build: {
    target: 'esnext',
    sourcemap: true,
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|scheduler|zustand|use-sync-external-store)[\\/]/,
              priority: 40,
            },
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
              name: 'molecules-data',
              test: /src[\\/]data[\\/](molecules|precomputedHashes)/,
              priority: 20,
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
