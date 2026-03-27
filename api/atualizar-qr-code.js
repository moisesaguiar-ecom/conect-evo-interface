/**
 * API Route: POST /api/atualizar-qr-code
 * Atualiza o QR code de uma instância existente
 */

const { connectInstance, extractQRCodeBase64 } = require('../lib/evolution-api.js');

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

    // Conectar à instância existente e obter QR code
    const result = await connectInstance(instanceName);

    // Extrair base64 do QR code
    const qrCodeBase64 = extractQRCodeBase64(result);

    return res.status(200).json({
      success: true,
      qrCodeBase64: qrCodeBase64
    });

  } catch (error) {
    console.error('Erro ao atualizar QR code:', error);
    return res.status(500).json({
      error: 'Erro ao atualizar QR code',
      message: error.message
    });
  }
};