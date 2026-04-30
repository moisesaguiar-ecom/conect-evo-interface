const { listServers } = require('../lib/domain-store');
const { setCorsHeaders, handleOptions } = require('../lib/http');
const { requireAdmin } = require('../lib/auth');

module.exports = async (req, res) => {
  setCorsHeaders(res);
  if (handleOptions(req, res)) {
    return;
  }

  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Método não permitido'
    });
  }

  if (!requireAdmin(req, res)) {
    return;
  }

  const servers = listServers().map((server) => ({
    id: server.id,
    name: server.name,
    baseUrl: server.baseUrl,
    status: server.status,
    priority: server.priority
  }));

  return res.status(200).json({
    success: true,
    servers
  });
};
