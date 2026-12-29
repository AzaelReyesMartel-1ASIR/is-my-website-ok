# Is My Website OK?

Monitor pasivo en español claro para saber si una web responde, cuánto tarda, si tiene HTTPS y qué mejorar primero.

Pensado para negocios pequeños que no quieren un informe técnico imposible de entender.

## Qué hace hoy

- Si la web responde y cuánto tarda.
- HTTPS y días para que caduque el certificado.
- Título, descripción y preparación para móvil.
- Cabeceras públicas de seguridad.
- Si se puede contactar fácil desde la web: teléfono pulsable, WhatsApp o formulario.
- Nota de fiabilidad de 0 a 100, con qué mejorar primero.
- Página local sencillita y API en `localhost:3000`, con mensajes claros si carga, falla o se supera el límite.
- Límite de 10 peticiones por minuto y caché cortita de 60 segundos para no repetir la misma comprobación enseguida.
- Protección para no usar la herramienta contra redes internas: valida destino inicial y cada redirección antes de conectar.
- Tests automáticos con `node --test`.

## Endpoints locales

- `/` — página sencillita para pegar una URL y ver la nota y las recomendaciones.
- `/health` — responde si el servicio responde y está funcionando: `{ "ok": true, "servicio": "is-my-website-ok" }`.
- `/check?url=https://ejemplo.com` — comprueba una web y devuelve el informe en JSON. Si no se pasa `url`, usa mi portfolio como ejemplo. Tiene límite de 10 peticiones por minuto y caché cortita de 60 segundos: la cabecera `X-Cache` dice `MISS` si comprobó de verdad o `HIT` si respondió desde la caché.

## Qué no hace

Solo monitoriza y analiza de forma pasiva.

No prueba contraseñas, no envía formularios, no busca agujeros para entrar, no satura webs ni revisa páginas privadas sin permiso expreso.

## Primera prueba

|  |  |
|---|---|
| **Web probada** | [Mi propio portfolio](https://portfolio-azaelrm.vercel.app) |
| **Nota de fiabilidad** | **91/100** |
| **A mejorar** | CSP · X-Content-Type-Options · Referrer-Policy |

Después, corregir esas cabeceras en mi portfolio y volver a medir. Más adelante, una web local para simular caída, lentitud y error sin tocar webs ajenas.

## Ruta por capas

1. Comprobador mínimo de URL.
2. Informe entendible con reglas claras.
3. API local y front claro.
4. Histórico con base de datos.
5. Caché y límites más serios si crece.
6. Docker Compose local.
7. Monitorización y gráficas.
8. Tendencias y anomalías.

Proyecto de aprendizaje construido por microtareas, reconociendo la ayuda de la IA y entendiendo cada parte.