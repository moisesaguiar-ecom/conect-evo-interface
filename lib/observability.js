const {
  addAuditLog,
  listServers
} = require('./domain-store');

const metrics = {
  qrRequestsTotal: 0,
  qrSuccessTotal: 0,
  qrFailureTotal: 0,
  byServer: {}
};

function ensureServerMetric(serverId) {
  if (!metrics.byServer[serverId]) {
    metrics.byServer[serverId] = {
      qrRequests: 0,
      qrSuccess: 0,
      qrFailure: 0,
      lastLatencyMs: null,
      lastError: null
    };
  }
}

function trackQrRequest(serverId) {
  metrics.qrRequestsTotal += 1;
  ensureServerMetric(serverId);
  metrics.byServer[serverId].qrRequests += 1;
}

function trackQrSuccess(serverId, latencyMs) {
  metrics.qrSuccessTotal += 1;
  ensureServerMetric(serverId);
  metrics.byServer[serverId].qrSuccess += 1;
  metrics.byServer[serverId].lastLatencyMs = latencyMs;
  metrics.byServer[serverId].lastError = null;
}

function trackQrFailure(serverId, errorMessage) {
  metrics.qrFailureTotal += 1;
  ensureServerMetric(serverId);
  metrics.byServer[serverId].qrFailure += 1;
  metrics.byServer[serverId].lastError = errorMessage;
}

function getMetricsSnapshot() {
  return {
    ...metrics,
    generatedAt: new Date().toISOString()
  };
}

async function checkServerHealth(server) {
  const started = Date.now();
  const url = `${server.baseUrl}/`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        apikey: server.apiKey || ''
      }
    });
    return {
      serverId: server.id,
      healthy: response.ok,
      statusCode: response.status,
      latencyMs: Date.now() - started
    };
  } catch (error) {
    return {
      serverId: server.id,
      healthy: false,
      statusCode: 0,
      latencyMs: Date.now() - started,
      error: error.message
    };
  }
}

async function getServersHealth() {
  const servers = listServers();
  const checks = await Promise.all(servers.map(checkServerHealth));
  return checks;
}

function writeAudit(entry) {
  return addAuditLog(entry);
}

module.exports = {
  trackQrRequest,
  trackQrSuccess,
  trackQrFailure,
  getMetricsSnapshot,
  getServersHealth,
  writeAudit
};
