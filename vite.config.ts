import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    // The complete renderer ships offline. Don't split it into network requests.
    modulePreload: false,
    chunkSizeWarningLimit: 600,
  },
})
