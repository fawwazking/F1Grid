const maxBodySize = 8192;

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return error('Body harus berupa JSON.', 415);
  }
  const origin = request.headers.get('origin');
  // Next may normalize request.url to localhost even when the browser uses 127.0.0.1.
  const actualOrigin = `${new URL(request.url).protocol}//${request.headers.get('host')}`;
  if (origin && origin !== actualOrigin && origin !== new URL(request.url).origin) {
    return error('Origin tidak diizinkan.', 403);
  }
  if (Number(request.headers.get('content-length')) > maxBodySize) return error('Pertanyaan terlalu panjang.', 413);

  const reader = request.body?.getReader();
  if (!reader) return error('Body tidak valid.', 400);
  const body = new Uint8Array(maxBodySize);
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.length > maxBodySize) {
        await reader.cancel();
        return error('Pertanyaan terlalu panjang.', 413);
      }
      body.set(value, size);
      size += value.length;
    }
  } catch {
    return error('Body tidak valid.', 400);
  } finally {
    reader.releaseLock();
  }

  try {
    const endpoint = new URL('/api/chat', process.env.F1GRID_BACKEND_URL || 'http://127.0.0.1:8080');
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body.slice(0, size),
      cache: 'no-store',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(130_000)]),
    });
    return Response.json(await response.json(), { status: response.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return error('Backend Go belum dapat dihubungi. Coba lagi.', 503);
  }
}
