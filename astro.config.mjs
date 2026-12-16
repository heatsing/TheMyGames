import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://themygames.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false }
})
