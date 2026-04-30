const crypto = require('crypto');

const SIGNING_SECRET = process.env.CLIENT_LINK_SIGNING_SECRET || 'unsafe-dev-secret-change-me';

function getBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7).trim();
}

function safeEqualText(a, b) {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  if (left.length !== right.length) {
    return false;
  }
  return crypto.timingSafeEqual(left, right);
}

function isAdminRequest(req) {
  const adminToken = process.env.ADMIN_API_TOKEN || '';
  if (!adminToken) {
    return false;
  }
  const bearerToken = getBearerToken(req);
  if (!bearerToken) {
    return false;
  }
  return safeEqualText(bearerToken, adminToken);
}

function requireAdmin(req, res) {
  if (!isAdminRequest(req)) {
    res.status(401).json({
      success: false,
      error: 'Não autorizado',
      message: 'Token de admin inválido ou ausente'
    });
    return false;
  }
  return true;
}

function base64UrlEncode(content) {
  return Buffer.from(content).toString('base64url');
}

function base64UrlDecode(content) {
  return Buffer.from(content, 'base64url').toString('utf8');
}

function signPayload(payload) {
  return crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
}

function generateClientAccessToken(data, expiresInSeconds = 3600) {
  const payload = {
    ...data,
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

function verifyClientAccessToken(token) {
  if (!token || !token.includes('.')) {
    return null;
  }

  const [encodedPayload, receivedSignature] = token.split('.');
  const expectedSignature = signPayload(encodedPayload);
  if (!safeEqualText(receivedSignature, expectedSignature)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    if (!payload.exp || Math.floor(Date.now() / 1000) > payload.exp) {
      return null;
    }
    return payload;
  } catch (error) {
    return null;
  }
}

module.exports = {
  getBearerToken,
  isAdminRequest,
  requireAdmin,
  generateClientAccessToken,
  verifyClientAccessToken
};
