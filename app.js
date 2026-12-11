import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

const serverBundle = path.resolve(process.cwd(), 'dist', 'server.cjs');
if (!fs.existsSync(serverBundle)) {
  console.error('dist/server.cjs не найден. Сначала выполните сборку: npm run build');
  process.exit(1);
}

const require = createRequire(import.meta.url);
require(serverBundle);
