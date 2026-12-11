// The build places the asset map and registration handler above this entry point.
function parseRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2]) || !size) return null;

  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end ? { start, end } : null;
}

function serveAsset(request, asset) {
  const headers = new Headers({
    'Content-Type': asset.type,
    'Cache-Control': asset.type.startsWith('text/html') ? 'no-cache' : 'private, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'ETag': asset.etag,
  });

  if (asset.type.startsWith('text/html')) {
    headers.set('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
  }

  if (request.headers.get('If-None-Match') === asset.etag) {
    return new Response(null, { status: 304, headers });
  }

  const isVideo = asset.type === 'video/mp4';
  const rangeHeader = isVideo && request.headers.get('Range');
  if (isVideo) headers.set('Accept-Ranges', 'bytes');

  let start = 0;
  let end = asset.size - 1;
  let status = 200;
  if (rangeHeader) {
    const range = parseRange(rangeHeader, asset.size);
    if (!range) {
      headers.set('Content-Range', `bytes */${asset.size}`);
      return new Response(null, { status: 416, headers });
    }
    ({ start, end } = range);
    status = 206;
    headers.set('Content-Range', `bytes ${start}-${end}/${asset.size}`);
  }

  headers.set('Content-Length', String(end - start + 1));
  if (request.method === 'HEAD') return new Response(null, { status, headers });

  const decoded = atob(asset.base64);
  const body = new Uint8Array(end - start + 1);
  for (let i = start; i <= end; i += 1) body[i - start] = decoded.charCodeAt(i);
  return new Response(body, { status, headers });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/registrations') return handleRegistration(request, env);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    const asset = assets.get(pathname === '/' ? '/index.html' : pathname);
    return asset ? serveAsset(request, asset) : new Response('Không tìm thấy trang.', { status: 404 });
  },
};
