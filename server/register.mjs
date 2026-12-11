const languages = new Set(['anh', 'phap', 'trung', 'duc', 'nhat', 'han']);
const activities = new Set(['tandem', 'ai', 'both']);
const maxBodyBytes = 4_096;
const invalidRequest = 'Thông tin đăng ký chưa hợp lệ. Bạn vui lòng kiểm tra và thử lại.';

const insertRegistration = `
  INSERT INTO registrations (name, email, offered, target, activity)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (email, activity) DO NOTHING
`;

function respond(status, message, headers) {
  return Response.json({ message }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

async function readBody(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > maxBodyBytes) {
    return null;
  }

  const buffer = new Uint8Array(maxBodyBytes);
  const reader = request.body.getReader();
  let offset = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.byteLength > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      buffer.set(value, offset);
      offset += value.byteLength;
    }
    const json = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, offset));
    return JSON.parse(json);
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function isValidEmail(email) {
  if (email.length > 254) return false;
  const [local, domain, ...extra] = email.split('@');
  if (extra.length || !local || !domain || local.length > 64) return false;
  if (!/^[a-z0-9!#$%&'*+\-/=?^_`{|}~.]+$/.test(local)) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;

  const labels = domain.split('.');
  return labels.length > 1 && labels.every(
    (label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label),
  );
}

export async function handleRegistration(request, env) {
  if (request.method !== 'POST') {
    return respond(405, 'Vui lòng gửi dữ liệu qua biểu mẫu đăng ký.', { Allow: 'POST' });
  }

  const origin = request.headers.get('Origin');
  const contentType = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if ((origin !== null && origin !== new URL(request.url).origin) || contentType !== 'application/json') {
    return respond(400, invalidRequest);
  }

  const body = await readBody(request);
  if (!body || typeof body.name !== 'string' || typeof body.email !== 'string') {
    return respond(400, invalidRequest);
  }

  const name = body.name.normalize('NFC').trim().replace(/\p{Zs}+/gu, ' ');
  const nameLength = [...name].length;
  if (nameLength < 2 || nameLength > 100 || !/\p{L}/u.test(name) || !/^[\p{L}\p{M} .’'\p{Pd}]+$/u.test(name)) {
    return respond(400, 'Bạn vui lòng nhập họ và tên hợp lệ.');
  }

  const email = body.email.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return respond(400, 'Bạn vui lòng nhập địa chỉ email hợp lệ.');
  }

  const { offered, target, activity, consent } = body;
  if (!languages.has(offered) || !languages.has(target) || offered === target) {
    return respond(400, 'Bạn vui lòng chọn hai ngôn ngữ khác nhau.');
  }
  if (!activities.has(activity)) {
    return respond(400, 'Bạn vui lòng chọn hoạt động muốn tham gia.');
  }
  if (consent !== true) {
    return respond(400, 'Bạn vui lòng xác nhận đồng ý để nhóm liên hệ về đợt thí điểm.');
  }

  try {
    await env.DB.prepare(insertRegistration).bind(name, email, offered, target, activity).run();
  } catch {
    return respond(503, 'Chưa thể lưu đăng ký. Bạn vui lòng thử lại sau hoặc liên hệ Nhóm 110.');
  }
  return respond(201, 'Đã ghi nhận đăng ký. Nhóm 110 sẽ liên hệ qua email về đợt thí điểm.');
}
