import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist-last-ferry',
    // The complete renderer ships offline. Don't split it into network requests.
    modulePreload: false,
    chunkSizeWarningLimit: 600,
  },
})
