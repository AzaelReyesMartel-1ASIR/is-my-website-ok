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
    console.log('Responde:', respuesta.status, respuesta.statusText);
    console.log('Tiempo:', Date.now() - inicio, 'ms');
  } catch (error) {
    console.log('No responde:', error.message);
  }
}

comprobar();