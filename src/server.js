const http = require("node:http");
const { comprobar } = require("./comprobar");
const peticiones = new Map();
const cache = new Map();
const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:3000");
  if (url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Is My Website OK?</title></head><body>
        <h1>¿Está bien mi web?</h1>
        <input id="u" value="https://portfolio-azaelrm.vercel.app" style="width:90%">
        <button id="b">Comprobar</button>
        <pre id="r"></pre>
        <script>
          document.getElementById('b').onclick = async () => {
            const u = document.getElementById('u').value;
            const r = document.getElementById('r');
            r.textContent = 'Comprobando tu web...';
            try {
              const respuesta = await fetch('/check?url=' + encodeURIComponent(u));
              const d = await respuesta.json();
              if (respuesta.status === 429) {
                r.textContent = 'Has hecho muchas comprobaciones seguidas. Espera un minuto y vuelve a intentarlo.';
                return;
              }
              r.textContent = d.ok
                ? 'Nota: ' + d.nota + '/100\\n' + d.recomendaciones.map(x => '- ' + x).join('\\n')
                : 'No se pudo comprobar: ' + d.error;
            } catch {
              r.textContent = 'No se pudo conectar con el comprobador. Revisa que el servidor sigue encendido.';
            }
          };
        </script></body></html>`);
  }
  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, servicio: "is-my-website-ok" }));
    return;
  }
  if (url.pathname === "/check") {
    const ip = req.socket.remoteAddress || "local";
    const ahora = Date.now();
    const lista = (peticiones.get(ip) || []).filter((t) => ahora - t < 60000);
    if (lista.length >= 10) {
      res.writeHead(429, { "Content-Type": "application/json" });
      return res.end(
        JSON.stringify({
          ok: false,
          error: "Demasiadas peticiones, espera un minuto",
        }),
      );
    }
    lista.push(ahora);
    peticiones.set(ip, lista);
    const objetivo =
      url.searchParams.get("url") || "https://portfolio-azaelrm.vercel.app";
    const guardado = cache.get(objetivo);
    if (guardado && Date.now() - guardado.cuando < 60000) {
      res.writeHead(200, {
        "Content-Type": "application/json",
        "X-Cache": "HIT",
      });
      res.end(JSON.stringify(guardado.resultado, null, 2));
      return;
    }
    const resultado = await comprobar(objetivo);
    if (resultado.ok) {
      cache.set(objetivo, { cuando: Date.now(), resultado });
    }
    res.writeHead(resultado.ok ? 200 : 400, {
      "Content-Type": "application/json",
      "X-Cache": "MISS",
    });
    res.end(JSON.stringify(resultado, null, 2));
    return;
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Ruta no encontrada" }));
});

servidor.listen(3000, () => console.log("API en http://localhost:3000"));
