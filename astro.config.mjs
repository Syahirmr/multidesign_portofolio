// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: {
    build: {
      rolldownOptions: {
        output: {
          // Keep the math and geometry core cacheable apart from the WebGL renderer.
          codeSplitting: { groups: [{ name: 'three-core', test: /three\.core\.js$/ }] },
        },
      },
    },
  },
});
