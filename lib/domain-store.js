const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

// Vercel Serverless: apenas /tmp é gravável. Gravar em .data/ no cwd causa crash.
const DATA_DIR = process.env.EVOLUTION_STATE_DIR
  ? path.resolve(process.env.EVOLUTION_STATE_DIR)
  : process.env.VERCEL === '1' || process.env.VERCEL_ENV
    ? path.join(os.tmpdir(), 'conect-evolution-api-front')
    : path.join(process.cwd(), '.data');
const STATE_FILE = path.join(DATA_DIR, 'evolution-multi-server.json');
const DEFAULT_MAX_AUDIT_LOGS = 500;

function ensureDataDirectory() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('[domain-store] ensureDataDirectory:', err.message);
    throw err;
  }
}

function parseServersFromEnv() {
  const raw = process.env.EVOLUTION_SERVERS_JSON;
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((server) => server && server.id && server.baseUrl)
      .map((server) => ({
        id: String(server.id),
        name: String(server.name || server.id),
        baseUrl: String(server.baseUrl).replace(/\/+$/, ''),
        apiKey: String(server.apiKey || ''),
        status: server.status || 'active',
        priority: Number.isFinite(server.priority) ? server.priority : 10,
        createdAt: server.createdAt || new Date().toISOString(),
        updatedAt: server.updatedAt || new Date().toISOString()
      }));
  } catch (error) {
    return [];
  }
}

function buildDefaultServer() {
  const baseUrl = (process.env.EVOLUTION_API_URL || 'http://localhost:8080').replace(/\/+$/, '');
  return {
    id: process.env.DEFAULT_EVOLUTION_SERVER_ID || 'default',
    name: process.env.DEFAULT_EVOLUTION_SERVER_NAME || 'Servidor Padrão',
    baseUrl,
    apiKey: process.env.EVOLUTION_API_KEY || '',
    status: 'active',
    priority: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function defaultState() {
  const envServers = parseServersFromEnv();
  const servers = envServers.length > 0 ? envServers : [buildDefaultServer()];
  return {
    servers,
    bindings: [],
    auditLogs: []
  };
}

function loadState() {
  // Servidores do env sempre têm prioridade sobre o arquivo em disco.
  const envServers = parseServersFromEnv();

  let diskState = { servers: [], bindings: [], auditLogs: [] };

  try {
    ensureDataDirectory();
    if (fs.existsSync(STATE_FILE)) {
      try {
        const content = fs.readFileSync(STATE_FILE, 'utf8');
        const parsed = JSON.parse(content);
        diskState = {
          servers: Array.isArray(parsed.servers) ? parsed.servers : [],
          bindings: Array.isArray(parsed.bindings) ? parsed.bindings : [],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : []
        };
      } catch (_) {
        // arquivo corrompido — ignora
      }
    }
  } catch (err) {
    console.error('[domain-store] loadState (sem persistência nesta invocação):', err.message);
  }

  // Se EVOLUTION_SERVERS_JSON estiver definida, usa ela e ignora servidores do disco.
  const servers = envServers.length > 0 ? envServers : (diskState.servers.length > 0 ? diskState.servers : [buildDefaultServer()]);

  return {
    servers,
    bindings: diskState.bindings,
    auditLogs: diskState.auditLogs
  };
}

function saveState(state) {
  try {
    ensureDataDirectory();
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('[domain-store] saveState failed:', err.message);
  }
  return state;
}

function listServers() {
  const state = loadState();
  if (state.servers.length === 0) {
    state.servers.push(buildDefaultServer());
    saveState(state);
  }
  return state.servers.sort((a, b) => (a.priority || 100) - (b.priority || 100));
}

function getServerById(serverId) {
  const state = loadState();
  return state.servers.find((server) => server.id === serverId) || null;
}

function resolveDefaultServer() {
  const servers = listServers();
  return servers.find((server) => server.status !== 'inactive') || servers[0];
}

function upsertBinding(payload) {
  const state = loadState();
  const now = new Date().toISOString();
  const record = {
    id: payload.id || crypto.randomUUID(),
    clientId: payload.clientId || null,
    instanceName: payload.instanceName,
    serverId: payload.serverId,
    isPrimary: payload.isPrimary !== false,
    lastConnectionState: payload.lastConnectionState || 'unknown',
    updatedBy: payload.updatedBy || 'system',
    createdAt: payload.createdAt || now,
    updatedAt: now
  };

  const existingIndex = state.bindings.findIndex((binding) => (
    binding.clientId === record.clientId && binding.instanceName === record.instanceName
  ));

  if (existingIndex >= 0) {
    state.bindings[existingIndex] = { ...state.bindings[existingIndex], ...record };
  } else {
    state.bindings.push(record);
  }

  saveState(state);
  return record;
}

function findBinding({ clientId, instanceName }) {
  const state = loadState();
  if (clientId) {
    const byClient = state.bindings.find((binding) => binding.clientId === clientId && binding.isPrimary);
    if (byClient) {
      return byClient;
    }
  }

  if (instanceName) {
    return state.bindings.find((binding) => binding.instanceName === instanceName) || null;
  }

  return null;
}

function addAuditLog(entry) {
  const state = loadState();
  const now = new Date().toISOString();
  const maxLogs = Number(process.env.MAX_AUDIT_LOGS || DEFAULT_MAX_AUDIT_LOGS);
  const log = {
    id: crypto.randomUUID(),
    timestamp: now,
    ...entry
  };

  state.auditLogs.unshift(log);
  if (state.auditLogs.length > maxLogs) {
    state.auditLogs = state.auditLogs.slice(0, maxLogs);
  }

  saveState(state);
  return log;
}

function listAuditLogs(limit = 50) {
  const state = loadState();
  return state.auditLogs.slice(0, limit);
}

module.exports = {
  listServers,
  getServerById,
  resolveDefaultServer,
  upsertBinding,
  findBinding,
  addAuditLog,
  listAuditLogs
};
