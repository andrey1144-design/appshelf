// ЗАГОТОВКА Cloudflare Worker. Не входит в сборку фронтенда (tsconfig смотрит только в src/).
// Реализовано только /api/health. Остальное честно отвечает 501.
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

    if (url.pathname === '/api/health') {
      return json({ ok: true, d1: false, r2: false, queues: false });
    }
    return json({ ok: false, error: 'Не реализовано в этой версии' }, 501);
  },
};
