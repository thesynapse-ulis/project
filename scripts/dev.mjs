import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { DatabaseSync } from 'node:sqlite';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    host: { type: 'string', default: '127.0.0.1' },
    port: { type: 'string', default: '4173' },
    strictPort: { type: 'boolean' },
  },
});

const build = spawnSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);
const { default: worker } = await import('../dist/server/index.js');

await mkdir('.dev', { recursive: true });
const sqlite = new DatabaseSync('.dev/registrations.sqlite');
const hasTable = sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'registrations'").get();
if (!hasTable) sqlite.exec(await readFile('drizzle/0000_registrations.sql', 'utf8'));

const env = {
  DB: {
    prepare(sql) {
      return {
        bind(...parameters) {
          return { run: () => sqlite.prepare(sql).run(...parameters) };
        },
      };
    },
  },
};

const server = createServer(async (incoming, outgoing) => {
  try {
    const protocol = incoming.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    const host = incoming.headers['x-forwarded-host'] ?? incoming.headers.host;
    const options = { method: incoming.method, headers: incoming.headers };
    if (!['GET', 'HEAD'].includes(incoming.method)) {
      options.body = Readable.toWeb(incoming);
      options.duplex = 'half';
    }
    const request = new Request(new URL(incoming.url, `${protocol}://${host}`), options);
    const response = await worker.fetch(request, env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) {
      await pipeline(Readable.fromWeb(response.body), outgoing);
    } else {
      outgoing.end();
    }
  } catch {
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end();
  }
});

server.listen(Number(values.port), values.host);
await once(server, 'listening');
console.log(`ULIS LINGUAMATE-AI: http://${values.host}:${values.port}`);
