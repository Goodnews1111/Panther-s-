import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'shop',
    compatibilityDate: '2026-12-31',
    workersDev: true,
    assets: {
      notFoundHandling: 'single-page-application',
    },
  },
});
