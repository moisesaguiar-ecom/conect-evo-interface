/**
 * Evolution API Helper Functions
 * Gerencia chamadas para múltiplos servidores da Evolution API.
 */

const {
  getServerById,
  resolveDefaultServer,
  findBinding
} = require('./domain-store');

const { verifyClientAccessToken } = require('./auth');

function normalizeServer(server) {
  if (!server || !server.baseUrl) {
    throw new Error('Servidor Evolution inválido');
  }

  return {
    ...server,
    baseUrl: String(server.baseUrl).replace(/\/+$/, '')
  };
}

function resolveServerContext(context = {}) {
  if (context.serverId) {
    const byId = getServerById(context.serverId);
    if (!byId) {
      throw new Error(`Servidor não encontrado: ${context.serverId}`);
    }
    return normalizeServer(byId);
  }

  if (context.accessToken) {
    const tokenPayload = verifyClientAccessToken(context.accessToken);
    if (!tokenPayload) {
      throw new Error('Token de acesso do cliente inválido ou expirado');
    }

    if (tokenPayload.serverId) {
      const tokenServer = getServerById(tokenPayload.serverId);
      if (!tokenServer) {
        throw new Error(`Servidor não encontrado para token: ${tokenPayload.serverId}`);
      }
      return normalizeServer(tokenServer);
    }
  }

  if (context.clientId || context.instanceName) {
    const binding = findBinding({
      clientId: context.clientId,
      instanceName: context.instanceName
    });
    if (binding) {
      const boundServer = getServerById(binding.serverId);
      if (boundServer) {
        return normalizeServer(boundServer);
      }
    }
  }

  return normalizeServer(resolveDefaultServer());
}

async function evolutionRequest(server, endpoint, options) {
  const response = await fetch(`${server.baseUrl}${endpoint}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      apikey: server.apiKey || ''
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Cria uma nova instância na Evolution API
 * @param {string} instanceName - Nome da instância
 * @param {Object} context - Contexto para seleção do servidor
 * @returns {Promise<Object>} - Resposta da API com dados da instância e QR code
 */
async function createInstance(instanceName, context = {}) {
  const server = resolveServerContext({ ...context, instanceName });
  try {
    const data = await evolutionRequest(server, '/instance/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        instanceName,
        qrcode: true,
        integration: 'WHATSAPP-BAILEYS'
      })
    });

    return {
      data,
      server
    };
  } catch (error) {
    throw new Error(`Erro ao criar instância: ${error.message}`);
  }
}

/**
 * Conecta a uma instância existente e obtém o QR code
 * @param {string} instanceName - Nome da instância
 * @param {Object} context - Contexto para seleção do servidor
 * @returns {Promise<Object>} - Resposta da API com QR code
 */
async function connectInstance(instanceName, context = {}) {
  const server = resolveServerContext({ ...context, instanceName });
  try {
    const data = await evolutionRequest(server, `/instance/connect/${instanceName}`, {
      method: 'GET'
    });

    return {
      data,
      server
    };
  } catch (error) {
    throw new Error(`Erro ao conectar instância: ${error.message}`);
  }
}

/**
 * Extrai o base64 do QR code da resposta
 * @param {Object} data - Resposta da Evolution API
 * @returns {string} - String base64 do QR code
 */
function extractQRCodeBase64(data) {
  if (data.qrcode && data.qrcode.base64) {
    // Remove o prefixo data:image/png;base64, se existir
    const base64 = data.qrcode.base64;
    return base64.includes(',') ? base64.split(',')[1] : base64;
  }

  if (data.base64) {
    const base64 = data.base64;
    return base64.includes(',') ? base64.split(',')[1] : base64;
  }

  throw new Error('QR code não encontrado na resposta');
}

/**
 * Verifica o estado da conexão de uma instância
 * @param {string} instanceName - Nome da instância
 * @param {Object} context - Contexto para seleção do servidor
 * @returns {Promise<Object>} - Resposta com o estado da conexão
 */
async function getConnectionState(instanceName, context = {}) {
  const server = resolveServerContext({ ...context, instanceName });
  try {
    const data = await evolutionRequest(server, `/instance/connectionState/${instanceName}`, {
      method: 'GET'
    });

    return {
      data,
      server
    };
  } catch (error) {
    throw new Error(`Erro ao verificar estado da conexão: ${error.message}`);
  }
}

module.exports = {
  createInstance,
  connectInstance,
  extractQRCodeBase64,
  getConnectionState,
  resolveServerContext
};