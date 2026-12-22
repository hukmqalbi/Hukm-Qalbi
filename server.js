import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/static.yml',
  '/metadata.json',
]);

app.disable('x-powered-by');

app.use((req, res, next) => {
  const normalized = req.path.toLowerCase();
  if (normalized.startsWith('/.github') || BLOCKED_PATHS.has(normalized)) {
    return res.status(404).sendFile(path.join(__dirname, '404.html'));
  }
  next();
});

app.use(
  express.static(__dirname, {
    dotfiles: 'ignore',
    extensions: ['html'],
    index: ['index.html'],
  })
);

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Hukm Qalbi server listening on http://${HOST}:${PORT}`);
});
