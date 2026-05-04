/**
 * API Route: POST /api/atualizar-qr-code
 * Atualiza o QR code de uma instância existente
 */

const { connectInstance, createInstance, extractQRCodeBase64 } = require('../lib/evolution-api.js');
const { parseBody, setCorsHeaders, handleOptions } = require('../lib/http');
const { isAdminRequest } = require('../lib/auth');
const { upsertBinding } = require('../lib/domain-store');
const {
  trackQrRequest,
  trackQrSuccess,
  trackQrFailure,
  writeAudit
} = require('../lib/observability');

module.exports = async (req, res) => {
  setCorsHeaders(res);

  if (handleOptions(req, res)) {
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const startedAt = Date.now();
    const body = parseBody(req);
    const {
      instanceName,
      clientId,
      serverId,
      accessToken
    } = body;

    if (!instanceName) {
      return res.status(400).json({ error: 'instanceName é obrigatório' });
    }

    const context = {
      clientId,
      accessToken
    };
    if (serverId && isAdminRequest(req)) {
      context.serverId = serverId;
    }

    let result;
    let server;
    let didFallbackToCreate = false;
    try {
      ({ data: result, server } = await connectInstance(instanceName, context));
    } catch (err) {
      const msg = String(err && err.message ? err.message : err);
      const isNotFound = msg.includes('404') && msg.toLowerCase().includes('does not exist');
      if (!isNotFound) {
        throw err;
      }

      didFallbackToCreate = true;
      ({ data: result, server } = await createInstance(instanceName, context));
    }
    trackQrRequest(server.id);

    const qrCodeBase64 = extractQRCodeBase64(result);
    upsertBinding({
      clientId: clientId || null,
      instanceName,
      serverId: server.id,
      updatedBy: isAdminRequest(req) ? 'admin' : 'client'
    });
    trackQrSuccess(server.id, Date.now() - startedAt);
    writeAudit({
      actorId: isAdminRequest(req) ? 'admin' : 'client',
      action: 'instance.refreshQr',
      clientId: clientId || null,
      serverId: server.id,
      instanceName,
      result: 'success',
      metadata: {
        fallback: didFallbackToCreate ? 'create' : null
      }
    });

    return res.status(200).json({
      success: true,
      server: {
        id: server.id,
        name: server.name
      },
      qrCodeBase64: qrCodeBase64
    });

  } catch (error) {
    const body = parseBody(req);
    trackQrFailure(body.serverId || 'unknown', error.message);
    writeAudit({
      actorId: isAdminRequest(req) ? 'admin' : 'client',
      action: 'instance.refreshQr',
      clientId: body.clientId || null,
      serverId: body.serverId || 'unknown',
      instanceName: body.instanceName || null,
      result: 'failure',
      metadata: {
        error: error.message
      }
    });
    console.error('Erro ao atualizar QR code:', error);
    return res.status(500).json({
      error: 'Erro ao atualizar QR code',
      message: error.message
    });
  }
};