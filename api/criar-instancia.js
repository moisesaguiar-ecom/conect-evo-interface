/**
 * API Route: POST /api/criar-instancia
 * Cria uma nova instância na Evolution API
 */

const { createInstance, extractQRCodeBase64 } = require('../lib/evolution-api.js');

module.exports = async (req, res) => {
  // Configurar CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { instanceName } = req.body;

    if (!instanceName) {
      return res.status(400).json({ error: 'instanceName é obrigatório' });
    }

    // Criar instância na Evolution API
    const result = await createInstance(instanceName);

    // Extrair base64 do QR code
    const qrCodeBase64 = extractQRCodeBase64(result);

    // Retornar apenas o base64 para o frontend
    return res.status(200).json({
      success: true,
      instance: {
        instanceName: result.instance?.instanceName || instanceName,
        instanceId: result.instance?.instanceId,
        status: result.instance?.status || 'connecting'
      },
      qrCodeBase64: qrCodeBase64
    });

  } catch (error) {
    console.error('Erro ao criar instância:', error);
    return res.status(500).json({
      error: 'Erro ao criar instância',
      message: error.message
    });
  }
};