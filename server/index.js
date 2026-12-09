/**
 * Lightweight Zero-Dependency Node Enquiry Server (Optional)
 * -----------------------------------------------------------
 * Run with `npm run server` if you prefer a self-hosted POST /api/enquiry
 * endpoint instead of EmailJS. Set VITE_ENQUIRY_API_URL=http://localhost:5000/api/enquiry
 * in your .env file.
 */
import http from 'node:http';

const PORT = Number(process.env.PORT || 5000);
const TO_EMAIL = process.env.VITE_ENQUIRY_TO_EMAIL || 'admissions@creativecomputers-ichalkaranji.example';

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/enquiry') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (data.honeypot) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'Spam rejected' }));
          return;
        }
        console.log(`[Enquiry -> ${TO_EMAIL}]`, {
          name: data.name,
          phone: data.phone,
          email: data.email,
          course: data.course,
          qualification: data.qualification,
          batchTiming: data.batchTiming,
          receivedAt: new Date().toISOString(),
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, destination: TO_EMAIL }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: false, error: 'Not Found' }));
});

server.listen(PORT, () => {
  console.log(`Creative Computers enquiry endpoint listening on http://localhost:${PORT}/api/enquiry`);
});
