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
- Página local sencillita y API con límite de peticiones, en localhost:3000.
- Protección para no usar la herramienta contra redes internas.
- Tests automáticos con `node --test`.

## Qué no hace
Solo monitoriza y analiza de forma pasiva.

No prueba contraseñas, no envía formularios, no busca agujeros para entrar, no satura webs ni revisa páginas privadas sin permiso expreso.

## Primera prueba

|  |  |
|---|---|
| **Web probada** | [Mi propio portfolio](https://portfolio-azaelrm.vercel.app) |
| **Nota de fiabilidad** | **91/100** |
| **A mejorar** | CSP · X-Content-Type-Options · Referrer-Policy |
| **Certificado** | Caduca en 32 días |

Después, una web local en Docker para simular caída, lentitud y error sin tocar webs ajenas.

## Ruta por capas
1. Comprobador mínimo de URL.
2. Informe entendible con reglas claras.
3. API Node/TypeScript y front en Vercel.
4. PostgreSQL para histórico.
5. Redis para caché y límites.
6. Docker Compose local.
7. Prometheus y Grafana.
8. Tendencias y anomalías.

Proyecto de aprendizaje construido por microtareas, reconociendo la ayuda de la IA y entendiendo cada parte.