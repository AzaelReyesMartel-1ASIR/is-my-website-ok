async function comprobar(urlTexto) {
    let url;
    const dns = require('node:dns').promises;
    try { url = new URL(urlTexto); } catch { return { ok: false, error: 'URL no válida' }; }
    if (!['http:', 'https:'].includes(url.protocol)) return { ok: false, error: 'Solo http o https' };
    if (url.username || url.password) return { ok: false, error: 'URL con credenciales no permitida' };
    if (url.port && !['80', '443'].includes(url.port)) return { ok: false, error: 'Puerto no permitido' };
    const host = url.hostname.toLowerCase();
    if (host === 'localhost' || host.endsWith('.local')) return { ok: false, error: 'Destino local no permitido' };
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return { ok: false, error: 'IP privada no permitida' };
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return { ok: false, error: 'IP privada no permitida' };
    const inicio = Date.now();
    try {
        const respuesta = await fetch(url, { signal: AbortSignal.timeout(8000) });
        try {
            const direcciones = await dns.lookup(host, { all: true });
            for (const d of direcciones) {
                if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(d.address)) return { ok: false, error: 'El dominio apunta a una IP privada' };
                if (/^172\.(1[6-9]|2\d|3[01])\./.test(d.address)) return { ok: false, error: 'El dominio apunta a una IP privada' };
                if (d.address === '::1' || d.address.startsWith('fe80:') || d.address.startsWith('fc') || d.address.startsWith('fd')) return { ok: false, error: 'El dominio apunta a una IP privada' };
            }
            } catch {
            return { ok: false, error: 'No se pudo resolver el dominio' };
        }
        const html = (await respuesta.text()).slice(0, 200000);
        const titulo = html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim() || null;
        const descripcion = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() || null;
        const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
        const cabeceras = {};
        for (const nombre of ['strict-transport-security','content-security-policy','x-content-type-options','referrer-policy']) {
        cabeceras[nombre] = Boolean(respuesta.headers.get(nombre));
        }
        return { ok: true, estado: respuesta.status, tiempoMs: Date.now() - inicio, titulo, descripcion, https: url.protocol === 'https:', viewport, cabeceras };
    } catch (error) {
        return { ok: false, error: error.message };
    }
}
module.exports = { comprobar };