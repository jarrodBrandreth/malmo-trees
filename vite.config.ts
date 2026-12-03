import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: '/malmo-trees/',
  // temporary to run it on github pages without a workflow
  build: { outDir: 'docs' },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    // vite dev listen on all ip's (useful when working in container)
    host: '0.0.0.0',
    // exit if port is already in use
    strictPort: true,
  },
});
