import http from 'node:http';
import { loadRules, sanitizeValue } from './sanitizer.js';
import { sanitizeHtml } from './html-filter.js';

const PORT = Number(process.env.PORT || 10000);
const HOST = '0.0.0.0';
const rules = loadRules(process.env.SANITIZER_RULES_PATH);

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/health')) {
    return sendJson(res, 200, { ok: true, service: 'brand-sanitizer' });
  }

  if (req.method === 'POST' && req.url === '/sanitize') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        if (typeof parsed.html === 'string') {
          return sendJson(res, 200, { html: sanitizeHtml(parsed.html, rules) });
        }
        return sendJson(res, 200, { result: sanitizeValue(parsed.data ?? parsed.text ?? parsed, rules) });
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON' });
      }
    });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, HOST, () => {
  console.log(`brand-sanitizer listening on http://${HOST}:${PORT}`);
});
