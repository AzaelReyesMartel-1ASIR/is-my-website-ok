async function comprobar(urlTexto) {
  let url;
  try { url = new URL(urlTexto); } catch { return { ok: false, error: 'URL no válida' }; }
  if (!['http:', 'https:'].includes(url.protocol)) return { ok: false, error: 'Solo http o https' };
  const inicio = Date.now();
  try {
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(8000) });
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