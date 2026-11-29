import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    // vite dev listen on all ip's (useful when working in container)
    host: '0.0.0.0',
    // exit if port is already in use
    strictPort: true,
  },
});
