const urlTexto = process.argv[2] || 'https://portfolio-azaelrm.vercel.app';

async function comprobar() {
  let url;
  try {
    url = new URL(urlTexto);
  } catch {
    console.log('URL no válida');
    return;
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    console.log('Solo http o https');
    return;
  }
  const inicio = Date.now();
  try {
    const respuesta = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const html = (await respuesta.text()).slice(0, 200000);
    const titulo = html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim();
    const descripcion = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim();
    console.log('Responde:', respuesta.status, respuesta.statusText);
    console.log('Tiempo:', Date.now() - inicio, 'ms');
    console.log('Título:', titulo || 'Sin título');
    console.log('Descripción:', descripcion || 'Sin descripción');
    console.log('HTTPS:', url.protocol === 'https:' ? 'Sí' : 'No');
    const cabeceras = ['strict-transport-security', 'content-security-policy', 'x-content-type-options', 'referrer-policy'];
    for (const nombre of cabeceras) {
        console.log(nombre + ':', respuesta.headers.get(nombre) ? 'Presente' : 'Falta');
    }
    const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
    console.log('Móvil viewport:', viewport ? 'Presente' : 'Falta');

    // Puntuaciones
    let puntos = 100;
    if (!titulo) puntos -= 15;
    if (!descripcion) puntos -= 15;
    if (url.protocol !== 'https:') puntos -= 25;
    if (!viewport) puntos -= 15;
    for (const nombre of cabeceras) if (!respuesta.headers.get(nombre)) puntos -= 5;
    console.log('Nota:', Math.max(puntos, 0) + '/100');

    console.log('Qué mejorar primero:');
    if (!descripcion) console.log('- Añadir meta descripción');
    if (!respuesta.headers.get('content-security-policy')) console.log('- Añadir Content-Security-Policy');
    if (!respuesta.headers.get('x-content-type-options')) console.log('- Añadir X-Content-Type-Options: nosniff');
    if (!respuesta.headers.get('referrer-policy')) console.log('- Añadir Referrer-Policy');
    if (!viewport) console.log('- Añadir meta viewport para móvil');
  } catch (error) {
    console.log('No responde:', error.message);
  }
}

comprobar();