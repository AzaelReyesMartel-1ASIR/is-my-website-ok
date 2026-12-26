const http = require('node:http');
const { comprobar } = require('./comprobar');

const servidor = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost:3000');
    if (url.pathname === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, servicio: 'is-my-website-ok' }));
        return;
    }
    if (url.pathname === '/check') {
        const objetivo = url.searchParams.get('url') || 'https://portfolio-azaelrm.vercel.app';
        const resultado = await comprobar(objetivo);
        res.writeHead(resultado.ok ? 200 : 400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(resultado, null, 2));
        return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});

servidor.listen(3000, () => console.log('API en http://localhost:3000'));