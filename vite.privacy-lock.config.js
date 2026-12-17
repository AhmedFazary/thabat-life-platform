/**
 * إعدادات Vite للتجربة المحلية بس: بتحول استيرادات src/**\/firebase لنسخة وهمية داخل المتصفح.
 * الاستخدام:  node node_modules/vite/bin/vite.js --config vite.privacy-lock.config.js
 * الملف ده مش مستخدم في البناء العادي (npm run build).
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const MOCK = path.join(projectRoot, 'tests', 'privacy-lock', 'mockFirebase.js');
const SRC = path.join(projectRoot, 'src') + path.sep;

function mockFirebasePlugin() {
  return {
    name: 'masar-mock-firebase',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !importer.startsWith(SRC)) return null;
      if (source === './firebase' || source === '../firebase' || source === '../../firebase') {
        return MOCK;
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [mockFirebasePlugin(), react()],
  server: { port: 5199, strictPort: true },
});
