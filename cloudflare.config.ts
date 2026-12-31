import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'panther-store',
    compatibilityDate: '2026-12-31',
    workersDev: true,
    assets: {
      notFoundHandling: 'single-page-application',
    },
  },
});
