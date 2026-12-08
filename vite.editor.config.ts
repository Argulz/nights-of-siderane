// Chapter editor: `npm run editor`, then open http://localhost:5180
// A local tool, never sent to Reddit. It reads and writes src/shared/content/chapter.json directly.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { loadChapterText } from './editor/src/file';

const CHAPTER = fileURLToPath(new URL('./src/shared/content/chapter.json', import.meta.url));

const chapterFile = (): Plugin => ({
  name: 'siderane-chapter-file',
  configureServer(server) {
    server.middlewares.use('/chapter', (req, res) => {
      void (async () => {
        res.setHeader('Content-Type', 'application/json');
        if (req.method === 'GET') {
          res.end(await readFile(CHAPTER, 'utf8'));
          return;
        }
        if (req.method === 'PUT') {
          let text = '';
          for await (const chunk of req) text += String(chunk);
          // never write a chapter the game would refuse to load
          const checked = loadChapterText(text);
          if ('error' in checked) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: checked.error }));
            return;
          }
          await writeFile(CHAPTER, text, 'utf8');
          res.end(JSON.stringify({ saved: true }));
          return;
        }
        res.statusCode = 405;
        res.end(JSON.stringify({ error: 'Method not supported' }));
      })().catch((e: unknown) => {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: String(e) }));
      });
    });
  },
});

export default defineConfig({
  root: 'editor',
  // its own cache: sharing one with the local game leaves stale files and a blank page
  cacheDir: '../node_modules/.vite-editor',
  plugins: [react(), tailwind(), chapterFile()],
  server: { host: '127.0.0.1', port: 5180, strictPort: true },
});
