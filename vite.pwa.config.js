/**
 * إعدادات بناء خاصة باختبار PWA بس: نفس بديل Firebase الوهمي + بذر بيانات،
 * والمخرج في dist-pwa عشان مايتلخبطش مع البناء الحقيقي.
 * الاستخدام: node node_modules/vite/bin/vite.js build --config vite.pwa.config.js
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_DOC } from './tests/mock/seed.js';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const MOCK = path.join(projectRoot, 'tests', 'mock', 'mockFirebase.js');
const SRC = path.join(projectRoot, 'src') + path.sep;

function mockFirebasePlugin() {
  return {
    name: 'masar-mock-firebase',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !importer.startsWith(SRC)) return null;
      if (source === './firebase' || source === '../firebase' || source === '../../firebase') return MOCK;
      return null;
    },
  };
}

function serviceWorkerVersion() {
  return {
    name: 'masar-sw-version',
    apply: 'build',
    closeBundle() {
      const file = path.resolve(projectRoot, 'dist-pwa/sw.js');
      if (!fs.existsSync(file)) return;
      const version = Date.now().toString(36);
      fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/__BUILD_VERSION__/g, version));
    },
  };
}

function seedPlugin() {
  return {
    name: 'masar-pwa-seed',
    transformIndexHtml(html) {
      const literal = JSON.stringify(JSON.stringify(SEED_DOC));
      const script = `<script>try{if(!localStorage.getItem('masar-test:doc')){localStorage.setItem('masar-test:doc',${literal});localStorage.setItem('masar-test:writes','0');}}catch(e){}</script>`;
      return html.replace('</head>', `${script}</head>`);
    },
  };
}

export default defineConfig({
  plugins: [mockFirebasePlugin(), react(), serviceWorkerVersion(), seedPlugin()],
  build: { outDir: 'dist-pwa', emptyOutDir: true },
});
