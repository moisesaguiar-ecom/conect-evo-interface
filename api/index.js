/**
 * API Route: GET /
 * Serve a página HTML principal
 */

module.exports = async (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Conexão WhatsApp - Evolution API</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            min-height: 100vh;
            padding: 2rem 1rem;
            background: #f0f2f5;
        }

        .container {
            background: white;
            padding: 2.5rem;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.15);
            text-align: center;
            max-width: 440px;
            width: 100%;
        }

        /* ---------- logo ---------- */
        .logo { width: 72px; height: 72px; margin: 0 auto 1rem; }

        h1 { color: #333; font-size: 1.5rem; margin-bottom: 0.3rem; }

        .subtitle {
            color: #888;
            font-size: 0.875rem;
            margin-bottom: 1.5rem;
        }

        /* ---------- inputs ---------- */
        .input-group { margin-bottom: 0.875rem; }

        input, select {
            width: 100%;
            padding: 0.875rem 1rem;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 0.95rem;
            background: #fff;
            transition: border-color 0.25s, box-shadow 0.25s;
        }
        input:focus, select:focus {
            outline: none;
            border-color: #25D366;
            box-shadow: 0 0 0 3px rgba(37,211,102,0.18);
        }
        input::placeholder { color: #bbb; }
        input[readonly] { background: #f7f7f7; color: #666; cursor: default; }

        /* ---------- buttons ---------- */
        .btn {
            display: block;
            width: 100%;
            border: none;
            border-radius: 8px;
            padding: 0.875rem 1.5rem;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.15s, box-shadow 0.15s, background 0.15s;
        }
        .btn:disabled { background: #ccc !important; cursor: not-allowed; transform: none !important; box-shadow: none !important; }

        .btn-green { background: #25D366; color: white; }
        .btn-green:hover:not(:disabled) { background: #20bd5a; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(37,211,102,0.4); }

        .btn-blue { background: #1f6feb; color: white; }
        .btn-blue:hover:not(:disabled) { background: #1558c0; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(31,111,235,0.35); }

        /* ---------- admin panel ---------- */
        .admin-panel {
            background: #f5f8ff;
            border: 1.5px solid #c5d9f7;
            border-radius: 12px;
            padding: 1.2rem;
            margin-bottom: 1.5rem;
            text-align: left;
        }
        .admin-header {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            margin-bottom: 1rem;
        }
        .admin-badge {
            background: #1f6feb;
            color: white;
            font-size: 0.7rem;
            font-weight: 700;
            letter-spacing: 0.06em;
            padding: 0.2rem 0.55rem;
            border-radius: 100px;
        }
        .admin-title { font-size: 0.95rem; font-weight: 600; color: #1f3a6e; }

        .link-result {
            display: none;
            margin-top: 1rem;
            padding: 0.75rem 1rem;
            background: #e8f5e9;
            border: 1.5px solid #a5d6a7;
            border-radius: 8px;
        }
        .link-result-label {
            font-size: 0.75rem;
            font-weight: 700;
            color: #2e7d32;
            margin-bottom: 0.4rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .link-result-url {
            font-size: 0.78rem;
            color: #1b5e20;
            word-break: break-all;
            line-height: 1.5;
        }
        .link-result-copy {
            margin-top: 0.5rem;
            font-size: 0.75rem;
            color: #388e3c;
            font-style: italic;
        }

        /* ---------- QR area ---------- */
        #qrcode {
            margin-top: 1.25rem;
            min-height: 220px;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        #qrcode img { max-width: 260px; width: 100%; border-radius: 10px; box-shadow: 0 4px 14px rgba(0,0,0,0.1); }

        #timer { margin-top: 0.75rem; font-size: 0.85rem; font-weight: 600; color: #888; }

        .loader {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #25D366;
            border-radius: 50%;
            width: 44px; height: 44px;
            animation: spin 0.9s linear infinite;
            margin: 24px auto;
            display: none;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ---------- status ---------- */
        .status {
            margin-top: 0.875rem;
            padding: 0.55rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            display: none;
        }
        .status.error   { display: block; background: #fff0f0; color: #c00; border: 1px solid #f5c6c6; }
        .status.success { display: block; background: #f0fff4; color: #276d3a; border: 1px solid #b2dfca; }

        /* ---------- connected screen ---------- */
        .connected-screen {
            display: none;
            flex-direction: column;
            align-items: center;
            padding: 2rem 1rem;
        }
        .connected-icon { font-size: 3.5rem; margin-bottom: 0.5rem; }
        .connected-title { color: #155724; font-size: 1.4rem; font-weight: 700; margin-bottom: 0.35rem; }
        .connected-subtitle { color: #28a745; font-size: 0.9rem; }

        /* ---------- footer ---------- */
        .footer {
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #eee;
            font-size: 0.78rem;
            color: #bbb;
        }
    </style>
</head>
<body>
<div class="container">

    <!-- Logo -->
    <div class="logo">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <rect x="25" y="10" width="50" height="80" rx="8" fill="#25D366"/>
            <rect x="28" y="15" width="44" height="60" rx="2" fill="#ffffff"/>
            <circle cx="50" cy="42" r="18" fill="#25D366"/>
            <path d="M50 28c-7.7 0-14 6.3-14 14c0 2.8 0.8 5.4 2.3 7.6L37 54l4.6-1.5c2.1 1.1 4.5 1.8 7 1.8c7.7 0 14-6.3 14-14S57.7 28 50 28z M54.5 49.2c-0.5 0.5-1.5 0.8-2.5 1.2c-1 0.4-3.3 0.3-5.5-0.8c-1.8-0.9-3.3-2.5-4.3-4.5c-0.5-1-0.8-2-0.8-3c0-1.3 0.6-2.4 1.4-3.2c0.5-0.5 1.1-0.6 1.5-0.6c0.4 0 0.8 0 1.1 0.1c0.3 0.1 0.7 0.5 0.9 1.1l1.2 2.9c0.1 0.3 0.1 0.6 0 0.9c-0.2 0.4-0.4 0.6-0.6 0.9c-0.2 0.3-0.5 0.5-0.3 0.9c0.2 0.4 1 1.6 2.2 2.6c1.5 1.3 2.7 1.7 3.1 1.9c0.4 0.2 0.6 0.1 0.8-0.1c0.2-0.2 0.9-1.1 1.2-1.5c0.3-0.4 0.5-0.3 0.9-0.2c0.4 0.1 2.2 1 2.6 1.2c0.4 0.2 0.6 0.3 0.7 0.4c0.1 0.1 0.1 0.7-0.1 1.4c-0.2 0.7-1.3 1.5-2 2z" fill="#ffffff"/>
            <circle cx="50" cy="80" r="4" fill="#ffffff"/>
        </svg>
    </div>

    <h1 id="pageTitle">WhatsApp</h1>
    <p id="pageSubtitle" class="subtitle">Conecte seu WhatsApp à Evolution API</p>

    <!-- ============================================================
         MODO ADMIN: painel de geração de link (oculto por padrão)
    ============================================================ -->
    <div id="adminPanel" class="admin-panel" style="display:none;">
        <div class="admin-header">
            <span class="admin-badge">ADMIN</span>
            <span class="admin-title">Gerar link para cliente</span>
        </div>

        <div class="input-group">
            <select id="serverId">
                <option value="">Carregando servidores...</option>
            </select>
        </div>

        <div class="input-group">
            <input type="text" id="instanceName" placeholder="Nome da instância (ex: loja-joao)">
        </div>

        <div class="input-group">
            <input type="text" id="clientId" placeholder="ID do cliente (opcional)">
        </div>

        <button class="btn btn-blue" onclick="generateClientLink()">
            Gerar link para cliente
        </button>

        <div id="linkResult" class="link-result">
            <div class="link-result-label">Link gerado</div>
            <div id="linkResultUrl" class="link-result-url"></div>
            <div class="link-result-copy">Copiado para a área de transferência.</div>
        </div>
    </div>

    <!-- ============================================================
         MODO CLIENTE / DEFAULT: campo + botão + área QR
    ============================================================ -->
    <div id="clientArea">
        <div id="clientInputGroup" class="input-group">
            <input type="text" id="clientInstanceName" placeholder="Nome da instância (ex: minha-loja)">
        </div>

        <button id="generateButton" class="btn btn-green" onclick="generateQRCode()">
            Gerar QR Code
        </button>

        <div id="loader" class="loader"></div>
        <div id="qrcode"></div>
        <div id="timer"></div>
    </div>

    <div id="status" class="status"></div>

    <div id="connected-screen" class="connected-screen">
        <div class="connected-icon">✓</div>
        <div class="connected-title">WhatsApp Conectado!</div>
        <div class="connected-subtitle">Instância <strong id="connected-instance"></strong> pronta para uso</div>
    </div>

    <div class="footer">Powered by Waage Solutions AI</div>
</div>

<script>
    /* ---------------------------------------------------------------
       Estado global
    --------------------------------------------------------------- */
    let timerInterval;
    let statusCheckInterval;
    let timeLeft = 30;
    let currentInstanceName = '';
    let isConnected = false;
    let activeServerId = '';
    let clientId = '';

    const urlParams = new URLSearchParams(window.location.search);
    const adminMode  = urlParams.get('admin') === '1';
    const adminToken = urlParams.get('adminToken') || '';
    const accessToken = urlParams.get('token') || '';
    const instanceParam = urlParams.get('instance') || '';
    const serverParam   = urlParams.get('serverId') || '';
    const clientParam   = urlParams.get('clientId') || '';

    /* ---------------------------------------------------------------
       Helpers
    --------------------------------------------------------------- */
    function adminHeaders() {
        return adminToken ? { Authorization: 'Bearer ' + adminToken } : {};
    }

    function showStatus(message, isError) {
        const el = document.getElementById('status');
        el.textContent = message;
        el.className = 'status ' + (isError ? 'error' : 'success');
    }

    function hideStatus() {
        document.getElementById('status').className = 'status';
    }

    /* ---------------------------------------------------------------
       MODO ADMIN
    --------------------------------------------------------------- */
    async function initAdminMode() {
        document.getElementById('pageTitle').textContent = 'Painel Admin';
        document.getElementById('pageSubtitle').textContent = 'Selecione o servidor e gere o link para o cliente';
        document.getElementById('adminPanel').style.display = 'block';
        document.getElementById('clientArea').style.display = 'none';

        await loadServersForAdmin();
    }

    async function loadServersForAdmin() {
        try {
            const response = await fetch('/api/servers', {
                method: 'GET',
                headers: adminHeaders()
            });
            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Falha ao carregar servidores');
            }

            const select = document.getElementById('serverId');
            select.innerHTML = '<option value="">Selecione o servidor...</option>';
            data.servers.forEach(function(server) {
                const opt = document.createElement('option');
                opt.value = server.id;
                opt.textContent = server.name + ' (' + server.id + ')';
                select.appendChild(opt);
            });
        } catch (error) {
            showStatus('Não foi possível carregar servidores: ' + error.message, true);
        }
    }

    async function generateClientLink() {
        const chosenServerId  = document.getElementById('serverId').value.trim();
        const chosenInstance  = document.getElementById('instanceName').value.trim();
        const chosenClientId  = document.getElementById('clientId').value.trim();

        if (!chosenServerId) {
            showStatus('Selecione um servidor.', true);
            return;
        }
        if (!chosenInstance) {
            showStatus('Preencha o nome da instância.', true);
            return;
        }

        hideStatus();

        try {
            const response = await fetch('/api/admin/client-binding', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...adminHeaders() },
                body: JSON.stringify({
                    clientId: chosenClientId || null,
                    instanceName: chosenInstance,
                    serverId: chosenServerId
                })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Falha ao gerar link');
            }

            const link = window.location.origin
                + '/?instance=' + encodeURIComponent(chosenInstance)
                + '&serverId='  + encodeURIComponent(chosenServerId)
                + '&clientId='  + encodeURIComponent(chosenClientId || '')
                + '&token='     + encodeURIComponent(data.accessToken);

            document.getElementById('linkResultUrl').textContent = link;
            document.getElementById('linkResult').style.display = 'block';

            try {
                await navigator.clipboard.writeText(link);
            } catch (_) {
                /* clipboard pode falhar em HTTP local; link ainda aparece na tela */
            }

        } catch (error) {
            showStatus('Erro: ' + error.message, true);
        }
    }

    /* ---------------------------------------------------------------
       MODO CLIENTE (com link recebido)
    --------------------------------------------------------------- */
    function initClientMode() {
        document.getElementById('pageSubtitle').textContent = 'Escaneie o QR Code com seu WhatsApp';

        // Campo instância bloqueado e oculto — cliente não precisa ver
        const inputGroup = document.getElementById('clientInputGroup');
        const input = document.getElementById('clientInstanceName');
        input.value = instanceParam;
        input.readOnly = true;
        inputGroup.style.display = 'none';

        // Botão "Gerar QR Code" vira "Atualizar QR Code"
        document.getElementById('generateButton').textContent = 'Atualizar QR Code';

        activeServerId = serverParam;
        clientId       = clientParam;

        // Disparar QR automaticamente
        generateQRCode();
    }

    /* ---------------------------------------------------------------
       LÓGICA COMPARTILHADA DE QR CODE
    --------------------------------------------------------------- */
    function showConnectedScreen(instanceName) {
        isConnected = true;
        clearInterval(timerInterval);
        clearInterval(statusCheckInterval);

        document.getElementById('qrcode').style.display = 'none';
        document.getElementById('timer').style.display = 'none';
        document.getElementById('loader').style.display = 'none';
        document.getElementById('generateButton').style.display = 'none';
        document.getElementById('status').style.display = 'none';

        document.getElementById('connected-instance').textContent = instanceName;
        document.getElementById('connected-screen').style.display = 'flex';
    }

    async function checkConnectionStatus(instanceName) {
        if (isConnected) return;
        try {
            const response = await fetch('/api/connection-state', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instanceName: instanceName,
                    serverId:     activeServerId || null,
                    clientId:     clientId || null,
                    accessToken:  accessToken || null
                })
            });
            const data = await response.json();
            if (data.success && data.state === 'open') {
                showConnectedScreen(instanceName);
            }
        } catch (_) { /* silencioso */ }
    }

    async function generateQRCode() {
        const instanceInput = document.getElementById('clientInstanceName');
        const rawName = instanceInput.value.trim();

        if (!rawName) {
            showStatus('Por favor, insira o nome da instância.', true);
            return;
        }

        currentInstanceName = rawName.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
        instanceInput.value = currentInstanceName;
        isConnected = false;

        document.getElementById('qrcode').style.display = 'flex';
        document.getElementById('timer').style.display = 'block';
        document.getElementById('connected-screen').style.display = 'none';
        document.getElementById('generateButton').style.display = 'block';
        hideStatus();

        // Se veio via link (instanceParam), assume instância já existe e apenas atualiza/conecta.
        // Caso contrário (modo livre), cria a instância na primeira vez.
        const isInitial = !instanceParam;
        await fetchAndDisplayQRCode(currentInstanceName, isInitial);

        clearInterval(statusCheckInterval);
        statusCheckInterval = setInterval(() => checkConnectionStatus(currentInstanceName), 3000);

        clearInterval(timerInterval);
        timeLeft = 30;
        updateTimer();
        timerInterval = setInterval(updateTimer, 1000);
    }

    async function fetchAndDisplayQRCode(instanceName, isInitial) {
        const loader   = document.getElementById('loader');
        const btn      = document.getElementById('generateButton');
        const qrcodeEl = document.getElementById('qrcode');

        loader.style.display = 'block';
        btn.disabled = true;
        qrcodeEl.innerHTML = '';

        try {
            const endpoint = isInitial ? '/api/criar-instancia' : '/api/atualizar-qr-code';
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instanceName: instanceName,
                    serverId:     activeServerId || null,
                    clientId:     clientId || null,
                    accessToken:  accessToken || null
                })
            });

            const data = await response.json();
            if (data.server && data.server.id) { activeServerId = data.server.id; }

            if (!response.ok) {
                throw new Error(data.message || data.error || 'Erro na resposta do servidor');
            }

            qrcodeEl.innerHTML = '<img src="data:image/png;base64,' + data.qrCodeBase64 + '" alt="QR Code WhatsApp">';

            if (isInitial) {
                showStatus('QR Code gerado! Escaneie com seu WhatsApp.', false);
            }

        } catch (error) {
            showStatus('Erro: ' + error.message, true);
        } finally {
            loader.style.display = 'none';
            btn.disabled = false;
        }
    }

    async function updateQRCode() {
        if (currentInstanceName && !isConnected) {
            await fetchAndDisplayQRCode(currentInstanceName, false);
        }
    }

    function updateTimer() {
        if (isConnected) return;
        const el = document.getElementById('timer');
        if (timeLeft > 0) {
            el.textContent = 'Atualizando em: ' + timeLeft + 's';
            timeLeft--;
        } else {
            clearInterval(timerInterval);
            updateQRCode();
            timeLeft = 30;
            timerInterval = setInterval(updateTimer, 1000);
        }
    }

    document.getElementById('clientInstanceName').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') generateQRCode();
    });

    /* ---------------------------------------------------------------
       INICIALIZAÇÃO — decide qual modo ativar
    --------------------------------------------------------------- */
    if (adminMode && adminToken) {
        initAdminMode();
    } else if (instanceParam) {
        initClientMode();
    }
    // default: nada especial, tela normal com campo livre
</script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
};
