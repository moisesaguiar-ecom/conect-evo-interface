/**
 * Evolution API Helper Functions
 * Gerencia chamadas para a Evolution API
 */

const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || 'http://localhost:8080';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || '';

/**
 * Cria uma nova instância na Evolution API
 * @param {string} instanceName - Nome da instância
 * @returns {Promise<Object>} - Resposta da API com dados da instância e QR code
 */
async function createInstance(instanceName) {
  const url = `${EVOLUTION_API_URL}/instance/create`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': EVOLUTION_API_KEY
    },
    body: JSON.stringify({
      instanceName: instanceName,
      qrcode: true,
      integration: 'WHATSAPP-BAILEYS'
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro ao criar instância: ${response.status} - ${errorText}`);
  }

  return await response.json();
}

/**
 * Conecta a uma instância existente e obtém o QR code
 * @param {string} instanceName - Nome da instância
 * @returns {Promise<Object>} - Resposta da API com QR code
 */
async function connectInstance(instanceName) {
  const url = `${EVOLUTION_API_URL}/instance/connect/${instanceName}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'apikey': EVOLUTION_API_KEY
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro ao conectar instância: ${response.status} - ${errorText}`);
  }

  return await response.json();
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
 * @returns {Promise<Object>} - Resposta com o estado da conexão
 */
async function getConnectionState(instanceName) {
  const url = `${EVOLUTION_API_URL}/instance/connectionState/${instanceName}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'apikey': EVOLUTION_API_KEY
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro ao verificar estado da conexão: ${response.status} - ${errorText}`);
  }

  return await response.json();
}

module.exports = {
  createInstance,
  connectInstance,
  extractQRCodeBase64,
  getConnectionState
};