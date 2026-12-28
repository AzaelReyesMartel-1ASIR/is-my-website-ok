const { comprobar } = require("./comprobar");

async function main() {
  const url = process.argv[2] || "https://portfolio-azaelrm.vercel.app";
  const r = await comprobar(url);
  if (!r.ok) {
    console.log("No se pudo comprobar:", r.error);
    return;
  }
  console.log("Responde:", r.estado);
  console.log("Tiempo:", r.tiempoMs, "ms");
  console.log("Título:", r.titulo || "Sin título");
  console.log("Descripción:", r.descripcion || "Sin descripción");
  console.log(
    "Contacto en un toque:",
    r.contacto.telefono || r.contacto.whatsapp || r.contacto.formulario
      ? "Presente"
      : "Falta",
  );
  console.log("HTTPS:", r.https ? "Sí" : "No");
  console.log(
    "Certificado caduca en:",
    r.certificadoDias == null ? "No se pudo leer" : r.certificadoDias + " días",
  );
  console.log("Móvil viewport:", r.viewport ? "Presente" : "Falta");
  for (const [nombre, presente] of Object.entries(r.cabeceras)) {
    console.log(nombre + ":", presente ? "Presente" : "Falta");
  }
  console.log("Nota de fiabilidad:", r.nota + "/100");
  for (const rec of r.recomendaciones) console.log("-", rec);
}

main();
