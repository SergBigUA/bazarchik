// Cloudflare Worker: получает цену со страницы товара
const ORIGIN = 'https://ВАШЕ-ИМЯ.github.io'; // замените на своё, без пути
const HOSTS = ['barbora.lt', 'www.barbora.lt', 'lastmile.lt', 'www.lastmile.lt', 'iki.lt'];
const allowed = u => u.protocol === 'https:' && HOSTS.includes(u.hostname);

export default {
  async fetch(req) {
    const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Access-Control-Allow-Origin': ORIGIN } });
    if (req.headers.get('Origin') !== ORIGIN) return reply({ error: 'origin' }, 403);
    try {
      const url = new URL(new URL(req.url).searchParams.get('url'));
      if (!allowed(url)) return reply({ error: 'host' }, 400);
      const res = await fetch(url);
      if (!res.ok || !allowed(new URL(res.url))) return reply({ error: 'blocked' }, 502);
      const html = await res.text();
      const m = html.match(/product:price:amount["'][^>]*content=["']([\d.,]+)/)
        || html.match(/itemprop=["']price["'][^>]*content=["']([\d.,]+)/)
        || html.match(/"@type"\s*:\s*"Offer"[^}]*?"price"\s*:\s*"?([\d.]+)/);
      return m ? reply({ price: Number(m[1].replace(',', '.')) }) : reply({ error: 'no price' }, 404);
    } catch {
      return reply({ error: 'bad request' }, 400);
    }
  }
};
