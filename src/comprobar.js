const tls = require('node:tls');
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
        let actual = url;
        let respuesta;
        for (let salto = 0; salto <= 3; salto++) {
            respuesta = await fetch(actual, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
            if (![301, 302, 303, 307, 308].includes(respuesta.status)) break;
            const destino = respuesta.headers.get('location');
            if (!destino) break;
            if (salto === 3) return { ok: false, error: 'Demasiadas redirecciones' };
            actual = new URL(destino, actual);
            if (!['http:', 'https:'].includes(actual.protocol)) return { ok: false, error: 'Redirección no permitida' };
            if (actual.username || actual.password) return { ok: false, error: 'Redirección con credenciales no permitida' };
            if (actual.port && !['80', '443'].includes(actual.port)) return { ok: false, error: 'Redirección a puerto no permitido' };
            const hostDestino = actual.hostname.toLowerCase();
            if (hostDestino === 'localhost' || hostDestino.endsWith('.local')) return { ok: false, error: 'Redirección a destino local no permitida' };
        }
        const tamano = Number(respuesta.headers.get('content-length') || 0);
        if (tamano > 1000000) return { ok: false, error: 'Respuesta demasiado grande' };
        const html = (await respuesta.text()).slice(0, 200000);
        const titulo = html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim() || null;
        const descripcion = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() || null;
        const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
        const cabeceras = {};
        for (const nombre of ['strict-transport-security','content-security-policy','x-content-type-options','referrer-policy']) {
        cabeceras[nombre] = Boolean(respuesta.headers.get(nombre));
        }
        let certificadoDias = null;
        if (actual.protocol === 'https:') {
            certificadoDias = await new Promise((resolve) => {
                const socket = tls.connect(443, actual.hostname, { servername: actual.hostname, timeout: 5000 }, () => {
                const cert = socket.getPeerCertificate();
                socket.end();
                if (!cert || !cert.valid_to) return resolve(null);
                resolve(Math.floor((new Date(cert.valid_to) - Date.now()) / 86400000));
                });
                socket.on('error', () => resolve(null));
                socket.on('timeout', () => { socket.destroy(); resolve(null); });
            });
        }
        const contacto = {
            telefono: /href=["']tel:/i.test(html),
            whatsapp: /(wa\.me|api\.whatsapp\.com)/i.test(html),
            formulario: /<form[\s>]/i.test(html),
        };
        const https = actual.protocol === 'https:';
        let nota = 100;
        const recomendaciones = [];
        if (!titulo) { nota -= 10; recomendaciones.push('Añade un título claro'); }
        if (!descripcion) { nota -= 10; recomendaciones.push('Añade descripción para Google'); }
        if (!https) { nota -= 25; recomendaciones.push('Activa HTTPS'); }
        if (!viewport) { nota -= 15; recomendaciones.push('Prepara la web para móvil'); }
        if (certificadoDias != null && certificadoDias < 15) { nota -= 15; recomendaciones.push('Renueva el certificado pronto'); }
        if (!contacto.telefono && !contacto.whatsapp && !contacto.formulario) { nota -= 15; recomendaciones.push('Añade contacto en un toque'); }
        for (const [nombre, presente] of Object.entries(cabeceras)) {
        if (!presente) { nota -= 3; recomendaciones.push('Añade cabecera ' + nombre); }
        }
        nota = Math.max(0, nota);
        return { ok: true, estado: respuesta.status, tiempoMs: Date.now() - inicio, titulo, descripcion, https, viewport, cabeceras, certificadoDias, contacto, nota, recomendaciones};
    } catch (error) {
        return { ok: false, error: error.message };
    }
}
module.exports = { comprobar };