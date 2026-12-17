import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// بيحط رقم نسخة جديد في dist/sw.js مع كل build عشان الكاش يتحدث عند المستخدم
function serviceWorkerVersion() {
  return {
    name: 'masar-sw-version',
    apply: 'build',
    closeBundle() {
      const file = path.resolve('dist/sw.js');
      if (!fs.existsSync(file)) return;
      const version = Date.now().toString(36);
      const stamped = fs.readFileSync(file, 'utf8').replace(/__BUILD_VERSION__/g, version);
      fs.writeFileSync(file, stamped);
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerVersion()],
  build: {
    // تقسيم الحزمة: أول شاشة تظهر أسرع بدل ما كل حاجة تتحمّل مرة واحدة
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          charts: ['recharts'],
        },
      },
    },
  },
});
