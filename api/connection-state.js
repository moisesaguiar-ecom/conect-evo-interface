/**
 * API Route: POST /api/connection-state
 * Verifica o estado da conexão de uma instância
 */

const { getConnectionState } = require('../lib/evolution-api');

module.exports = async (req, res) => {
  // Verificar método
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Método não permitido',
      message: 'Use POST para verificar o estado da conexão'
    });
  }

  try {
    const { instanceName } = req.body;

    if (!instanceName) {
      return res.status(400).json({
        success: false,
        error: 'Nome da instância é obrigatório'
      });
    }

    const connectionState = await getConnectionState(instanceName);

    res.status(200).json({
      success: true,
      instance: instanceName,
      state: connectionState.instance?.state || connectionState.state || 'unknown',
      status: connectionState
    });

  } catch (error) {
    console.error('Erro ao verificar estado da conexão:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};