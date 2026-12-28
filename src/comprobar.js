const tls = require("node:tls");
const dns = require("node:dns").promises;

function esIpPrivada(ip) {
  return (
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(ip) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip === "::1" ||
    ip.startsWith("fe80:") ||
    ip.startsWith("fc") ||
    ip.startsWith("fd")
  );
}

async function validarDestino(url) {
  if (!["http:", "https:"].includes(url.protocol)) return "Solo http o https";
  if (url.username || url.password) return "URL con credenciales no permitida";
  if (url.port && !["80", "443"].includes(url.port))
    return "Puerto no permitido";
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local"))
    return "Destino local no permitido";
  if (esIpPrivada(host)) return "IP privada no permitida";
  try {
    const direcciones = await dns.lookup(host, { all: true });
    if (direcciones.some((d) => esIpPrivada(d.address))) {
      return "El dominio apunta a una IP privada";
    }
  } catch {
    return "No se pudo resolver el dominio";
  }
  return null;
}
async function comprobar(urlTexto) {
  let url;
  try {
    url = new URL(urlTexto);
  } catch {
    return { ok: false, error: "URL no válida" };
  }
  const errorInicial = await validarDestino(url);
  if (errorInicial) return { ok: false, error: errorInicial };
  const inicio = Date.now();
  try {
    let actual = url;
    let respuesta;
    for (let salto = 0; salto <= 3; salto++) {
      respuesta = await fetch(actual, {
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
      });
      if (![301, 302, 303, 307, 308].includes(respuesta.status)) break;
      const destino = respuesta.headers.get("location");
      if (!destino) break;
      if (salto === 3) return { ok: false, error: "Demasiadas redirecciones" };
      actual = new URL(destino, actual);
      const errorDestino = await validarDestino(actual);
      if (errorDestino)
        return {
          ok: false,
          error: "Redirección no permitida: " + errorDestino,
        };
    }
    const tamano = Number(respuesta.headers.get("content-length") || 0);
    if (tamano > 1000000)
      return { ok: false, error: "Respuesta demasiado grande" };

    const lector = respuesta.body.getReader();
    const trozos = [];
    let bytesLeidos = 0;

    while (true) {
      const { done, value } = await lector.read();
      if (done) break;
      bytesLeidos += value.length;
      if (bytesLeidos > 1000000) {
        await lector.cancel();
        return { ok: false, error: "Respuesta demasiado grande" };
      }
      trozos.push(value);
    }

    const html = new TextDecoder()
      .decode(Buffer.concat(trozos.map((trozo) => Buffer.from(trozo))))
      .slice(0, 200000);
    const titulo =
      html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim() || null;
    const descripcion =
      html
        .match(
          /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i,
        )?.[1]
        ?.trim() || null;
    const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
    const cabeceras = {};
    for (const nombre of [
      "strict-transport-security",
      "content-security-policy",
      "x-content-type-options",
      "referrer-policy",
    ]) {
      cabeceras[nombre] = Boolean(respuesta.headers.get(nombre));
    }
    let certificadoDias = null;
    if (actual.protocol === "https:") {
      certificadoDias = await new Promise((resolve) => {
        const socket = tls.connect(
          443,
          actual.hostname,
          { servername: actual.hostname, timeout: 5000 },
          () => {
            const cert = socket.getPeerCertificate();
            socket.end();
            if (!cert || !cert.valid_to) return resolve(null);
            resolve(
              Math.floor((new Date(cert.valid_to) - Date.now()) / 86400000),
            );
          },
        );
        socket.on("error", () => resolve(null));
        socket.on("timeout", () => {
          socket.destroy();
          resolve(null);
        });
      });
    }
    const contacto = {
      telefono: /href=["']tel:/i.test(html),
      whatsapp: /(wa\.me|api\.whatsapp\.com)/i.test(html),
      formulario: /<form[\s>]/i.test(html),
    };
    const https = actual.protocol === "https:";
    let nota = 100;
    const recomendaciones = [];
    if (!titulo) {
      nota -= 10;
      recomendaciones.push("Añade un título claro");
    }
    if (!descripcion) {
      nota -= 10;
      recomendaciones.push("Añade descripción para Google");
    }
    if (!https) {
      nota -= 25;
      recomendaciones.push("Activa HTTPS");
    }
    if (!viewport) {
      nota -= 15;
      recomendaciones.push("Prepara la web para móvil");
    }
    if (certificadoDias != null && certificadoDias < 15) {
      nota -= 15;
      recomendaciones.push("Renueva el certificado pronto");
    }
    if (!contacto.telefono && !contacto.whatsapp && !contacto.formulario) {
      nota -= 15;
      recomendaciones.push("Añade contacto en un toque");
    }
    for (const [nombre, presente] of Object.entries(cabeceras)) {
      if (!presente) {
        nota -= 3;
        recomendaciones.push("Añade cabecera " + nombre);
      }
    }
    nota = Math.max(0, nota);
    return {
      ok: true,
      estado: respuesta.status,
      tiempoMs: Date.now() - inicio,
      titulo,
      descripcion,
      https,
      viewport,
      cabeceras,
      certificadoDias,
      contacto,
      nota,
      recomendaciones,
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
module.exports = { comprobar };
