// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';
// import tailwindcss from '@tailwindcss/vite';
// import { defineConfig as defineVitestConfig } from 'vitest/config';

// export default defineVitestConfig(
//   defineConfig({
//     plugins: [
//       react(),
//       tailwindcss(), 
//     ],
//     test: {
//       globals: true,
//       environment: 'jsdom',
//       setupFiles: './src/test/setup.ts', 
//       css: true,
//       reporters: ['html'],
//       outputFile: 'reports/index.html',
//     },
//   })
// );

// vite.config.ts - CLEAN & WORKING
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    // ✅ BUILT-IN HTML (no extra packages)
    reporters: ['default', 'html']
  }
})
