import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron/simple'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Dev launches the Electron shell around the renderer with HMR; a plain
    // `vite build` emits the main/preload bundles into dist-electron without
    // starting anything (packaging picks them up via electron-builder).
    electron({
      main: { entry: 'electron/main.ts' },
      preload: {
        input: 'electron/preload.ts',
        vite: {
          build: {
            rollupOptions: {
              output: {
                // The plugin default names ESM-package preloads .mjs; a
                // sandboxed preload must be unambiguous CommonJS instead.
                entryFileNames: 'preload.cjs',
                chunkFileNames: '[name].cjs',
              },
            },
          },
        },
      },
    }),
  ],
})
