const { parseBody, setCorsHeaders, handleOptions } = require('../lib/http');
const { requireAdmin, generateClientAccessToken } = require('../lib/auth');
const { upsertBinding, getServerById } = require('../lib/domain-store');
const { writeAudit } = require('../lib/observability');

module.exports = async (req, res) => {
  setCorsHeaders(res);
  if (handleOptions(req, res)) {
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Método não permitido'
    });
  }

  if (!requireAdmin(req, res)) {
    return;
  }

  try {
    const body = parseBody(req);
    const {
      clientId,
      instanceName,
      serverId
    } = body;

    if (!instanceName || !serverId) {
      return res.status(400).json({
        success: false,
        error: 'instanceName e serverId são obrigatórios'
      });
    }

    if (!getServerById(serverId)) {
      return res.status(404).json({
        success: false,
        error: 'Servidor não encontrado'
      });
    }

    const binding = upsertBinding({
      clientId: clientId || null,
      instanceName,
      serverId,
      isPrimary: true,
      updatedBy: 'admin'
    });

    const accessToken = generateClientAccessToken({
      clientId: binding.clientId,
      instanceName: binding.instanceName,
      serverId: binding.serverId
    }, Number(process.env.CLIENT_LINK_EXP_SECONDS || 86400));

    writeAudit({
      actorId: 'admin',
      action: 'binding.upsert',
      clientId: binding.clientId,
      serverId: binding.serverId,
      instanceName: binding.instanceName,
      result: 'success'
    });

    return res.status(200).json({
      success: true,
      binding,
      accessToken
    });
  } catch (error) {
    try {
      writeAudit({
        actorId: 'admin',
        action: 'binding.upsert',
        clientId: null,
        serverId: null,
        instanceName: null,
        result: 'failure',
        metadata: {
          error: error.message
        }
      });
    } catch (_) {
      // Evita segunda falha ao persistir auditoria no serverless sem /tmp válido etc.
    }
    return res.status(500).json({
      success: false,
      error: 'Falha ao salvar vínculo',
      message: error.message
    });
  }
};
