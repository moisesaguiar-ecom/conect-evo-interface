const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

const routes = [
  { method: 'GET', path: '/', handler: require('./api/index') },
  { method: 'POST', path: '/api/criar-instancia', handler: require('./api/criar-instancia') },
  { method: 'POST', path: '/api/atualizar-qr-code', handler: require('./api/atualizar-qr-code') },
  { method: 'POST', path: '/api/connection-state', handler: require('./api/connection-state') },
  { method: 'GET', path: '/api/servers', handler: require('./api/servers') },
  { method: 'POST', path: '/api/admin/client-binding', handler: require('./api/admin-client-binding') },
  { method: 'GET', path: '/api/observability', handler: require('./api/observability') }
];

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function augmentResponse(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (payload) => {
    if (!res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(payload));
    return res;
  };
  res.send = (content) => {
    if (typeof content === 'string' && !res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end(content);
    return res;
  };
  return res;
}

function parseJsonBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      if (!data) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch (error) {
        resolve({});
      }
    });
  });
}

function serveStatic(req, res, pathname) {
  const publicDir = path.join(process.cwd(), 'public');
  const safePath = pathname.replace(/^\/+/, '');
  const filePath = path.join(publicDir, safePath);

  if (!filePath.startsWith(publicDir)) {
    return false;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return false;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = ext === '.html' ? 'text/html; charset=utf-8'
    : ext === '.js' ? 'application/javascript; charset=utf-8'
      : ext === '.css' ? 'text/css; charset=utf-8'
        : ext === '.png' ? 'image/png'
          : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg'
            : 'application/octet-stream';

  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  fs.createReadStream(filePath).pipe(res);
  return true;
}

async function handleRequest(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname || '/';
  req.query = parsedUrl.query || {};

  augmentResponse(res);

  if (serveStatic(req, res, pathname)) {
    return;
  }

  const route = routes.find((r) => r.method === req.method && r.path === pathname);
  if (!route) {
    sendJson(res, 404, { success: false, error: 'Not found' });
    return;
  }

  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    req.body = await parseJsonBody(req);
  } else {
    req.body = {};
  }

  try {
    await route.handler(req, res);
  } catch (error) {
    sendJson(res, 500, { success: false, error: error.message });
  }
}

const port = Number(process.env.PORT || 3000);
http.createServer(handleRequest).listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Local server running at http://localhost:${port}`);
});

