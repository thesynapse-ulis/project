import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const typeByExtension = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.webp', 'image/webp'],
  ['.heif', 'image/heif'],
  ['.mp4', 'video/mp4'],
  ['.woff2', 'font/woff2'],
  ['.txt', 'text/plain; charset=utf-8'],
]);

async function readAssets(base, directory = '') {
  const files = [];
  for (const entry of await readdir(join(base, directory), { withFileTypes: true })) {
    const filename = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await readAssets(base, filename));
      continue;
    }
    const type = typeByExtension.get(extname(filename));
    if (!entry.isFile() || !type) continue;

    const bytes = await readFile(join(base, filename));
    files.push(['/' + filename.replaceAll('\\', '/'), {
      type,
      etag: '"' + createHash('sha256').update(bytes).digest('hex').slice(0, 24) + '"',
      size: bytes.length,
      base64: bytes.toString('base64'),
    }]);
  }
  return files;
}

const files = await readAssets('public');
const register = await readFile('server/register.mjs', 'utf8');
const worker = await readFile('server/worker.mjs', 'utf8');
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await writeFile('dist/server/index.js', `const assets = new Map(${JSON.stringify(files)});\n${register}\n${worker}`);
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
await cp('drizzle', 'dist/drizzle', { recursive: true });
