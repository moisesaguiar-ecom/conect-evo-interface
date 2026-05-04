/**
 * API Route: POST /api/criar-instancia
 * Cria uma nova instância na Evolution API
 */

const { createInstance, connectInstance, extractQRCodeBase64 } = require('../lib/evolution-api.js');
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

    // serverId explícito só é permitido para admin.
    const context = {
      clientId,
      accessToken
    };

    if (serverId && isAdminRequest(req)) {
      context.serverId = serverId;
    }

    let result;
    let server;
    let didFallbackToConnect = false;
    try {
      ({ data: result, server } = await createInstance(instanceName, context));
    } catch (err) {
      const msg = String(err && err.message ? err.message : err);
      const isNameAlreadyInUse = msg.includes('403') && msg.toLowerCase().includes('already in use');
      if (!isNameAlreadyInUse) {
        throw err;
      }

      didFallbackToConnect = true;
      ({ data: result, server } = await connectInstance(instanceName, context));
    }

    trackQrRequest(server.id);

    const qrCodeBase64 = extractQRCodeBase64(result);
    const state = result.instance?.status || 'connecting';

    upsertBinding({
      clientId: clientId || null,
      instanceName,
      serverId: server.id,
      lastConnectionState: state,
      updatedBy: isAdminRequest(req) ? 'admin' : 'client'
    });

    trackQrSuccess(server.id, Date.now() - startedAt);
    writeAudit({
      actorId: isAdminRequest(req) ? 'admin' : 'client',
      action: 'instance.create',
      clientId: clientId || null,
      serverId: server.id,
      instanceName,
      result: 'success',
      metadata: {
        status: state,
        fallback: didFallbackToConnect ? 'connect' : null
      }
    });

    return res.status(200).json({
      success: true,
      server: {
        id: server.id,
        name: server.name,
        baseUrl: server.baseUrl
      },
      instance: {
        instanceName: result.instance?.instanceName || instanceName,
        instanceId: result.instance?.instanceId,
        status: state
      },
      qrCodeBase64: qrCodeBase64
    });

  } catch (error) {
    const body = parseBody(req);
    const fallbackServerId = body.serverId || 'unknown';
    trackQrFailure(fallbackServerId, error.message);
    writeAudit({
      actorId: isAdminRequest(req) ? 'admin' : 'client',
      action: 'instance.create',
      clientId: body.clientId || null,
      serverId: fallbackServerId,
      instanceName: body.instanceName || null,
      result: 'failure',
      metadata: {
        error: error.message
      }
    });
    console.error('Erro ao criar instância:', error);
    return res.status(500).json({
      error: 'Erro ao criar instância',
      message: error.message
    });
  }
};