/**
 * API Route: POST /api/connection-state
 * Verifica o estado da conexão de uma instância
 */

const { getConnectionState } = require('../lib/evolution-api');
const { parseBody, setCorsHeaders, handleOptions } = require('../lib/http');
const { isAdminRequest } = require('../lib/auth');
const { upsertBinding } = require('../lib/domain-store');
const { writeAudit } = require('../lib/observability');

module.exports = async (req, res) => {
  setCorsHeaders(res);
  if (handleOptions(req, res)) {
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Método não permitido',
      message: 'Use POST para verificar o estado da conexão'
    });
  }

  try {
    const body = parseBody(req);
    const {
      instanceName,
      clientId,
      serverId,
      accessToken
    } = body;

    if (!instanceName) {
      return res.status(400).json({
        success: false,
        error: 'Nome da instância é obrigatório'
      });
    }

    const context = {
      clientId,
      accessToken
    };
    if (serverId && isAdminRequest(req)) {
      context.serverId = serverId;
    }

    const { data: connectionState, server } = await getConnectionState(instanceName, context);
    const state = connectionState.instance?.state || connectionState.state || 'unknown';
    upsertBinding({
      clientId: clientId || null,
      instanceName,
      serverId: server.id,
      lastConnectionState: state,
      updatedBy: isAdminRequest(req) ? 'admin' : 'client'
    });
    writeAudit({
      actorId: isAdminRequest(req) ? 'admin' : 'client',
      action: 'instance.connectionState',
      clientId: clientId || null,
      serverId: server.id,
      instanceName,
      result: 'success',
      metadata: {
        state
      }
    });

    res.status(200).json({
      success: true,
      instance: instanceName,
      state,
      server: {
        id: server.id,
        name: server.name
      },
      status: connectionState
    });

  } catch (error) {
    const body = parseBody(req);
    writeAudit({
      actorId: isAdminRequest(req) ? 'admin' : 'client',
      action: 'instance.connectionState',
      clientId: body.clientId || null,
      serverId: body.serverId || 'unknown',
      instanceName: body.instanceName || null,
      result: 'failure',
      metadata: {
        error: error.message
      }
    });
    console.error('Erro ao verificar estado da conexão:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};