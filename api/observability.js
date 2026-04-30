const { setCorsHeaders, handleOptions } = require('../lib/http');
const { requireAdmin } = require('../lib/auth');
const { getMetricsSnapshot, getServersHealth } = require('../lib/observability');
const { listAuditLogs } = require('../lib/domain-store');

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

  const health = await getServersHealth();
  return res.status(200).json({
    success: true,
    metrics: getMetricsSnapshot(),
    health,
    auditLogs: listAuditLogs(100)
  });
};
