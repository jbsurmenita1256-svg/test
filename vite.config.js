import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function syncDatabaseTxtPlugin() {
  const rootDbDir = path.resolve(__dirname, 'database');
  const pubDbDir = path.resolve(__dirname, 'public', 'database');

  function resolveNewestTxtPath(fileName) {
    const safeName = path.basename(fileName);
    if (!safeName.endsWith('.txt')) return null;
    const rootPath = path.join(rootDbDir, safeName);
    const pubPath = path.join(pubDbDir, safeName);
    const hasRoot = fs.existsSync(rootPath);
    const hasPub = fs.existsSync(pubPath);
    if (!hasRoot && !hasPub) return null;
    if (hasRoot && !hasPub) return rootPath;
    if (!hasRoot && hasPub) return pubPath;
    const rootMtime = fs.statSync(rootPath).mtimeMs;
    const pubMtime = fs.statSync(pubPath).mtimeMs;
    return rootMtime >= pubMtime ? rootPath : pubPath;
  }

  function mirrorNewerTxtToPublic() {
    if (!fs.existsSync(rootDbDir)) return;
    if (!fs.existsSync(pubDbDir)) fs.mkdirSync(pubDbDir, {recursive: true});
    const entries = fs.readdirSync(rootDbDir);
    for (const name of entries) {
      if (!name.endsWith('.txt')) continue;
      const src = path.join(rootDbDir, name);
      const dst = path.join(pubDbDir, name);
      const srcStat = fs.statSync(src);
      const dstExists = fs.existsSync(dst);
      const dstMtime = dstExists ? fs.statSync(dst).mtimeMs : 0;
      if (!dstExists || srcStat.mtimeMs > dstMtime) {
        fs.copyFileSync(src, dst);
      }
    }
  }

  return {
    name: 'wais-sync-database-txt',
    buildStart() {
      mirrorNewerTxtToPublic();
    },
    configureServer(server) {
      server.middlewares.use('/database', (req, res, next) => {
        const rawUrl = (req.url || '').split('?')[0].replace(/^\/+/, '');
        const resolved = resolveNewestTxtPath(rawUrl);
        if (!resolved) return next();
        try {
          const content = fs.readFileSync(resolved, 'utf8');
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(content);
        } catch {
          next();
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [syncDatabaseTxtPlugin()],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          shop: path.resolve(__dirname, 'shop.html'),
          login: path.resolve(__dirname, 'login.html'),
          admin: path.resolve(__dirname, 'admin.html'),
          payment: path.resolve(__dirname, 'payment.html'),
          seller: path.resolve(__dirname, 'seller.html'),
          account: path.resolve(__dirname, 'account.html'),
        },
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
    },
  };
});
