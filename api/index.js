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
    <title>Conexão Whatsapp - Evolution API</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            background: #f0f2f5;
        }
        .container {
            background-color: white;
            padding: 2.5rem;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            text-align: center;
            max-width: 400px;
            width: 90%;
        }
        .logo {
            width: 80px;
            height: 80px;
            margin-bottom: 1rem;
        }
        h1 {
            color: #333;
            margin-bottom: 0.5rem;
            font-size: 1.5rem;
        }
        .subtitle {
            color: #666;
            font-size: 0.9rem;
            margin-bottom: 1.5rem;
        }
        .input-group {
            position: relative;
            margin-bottom: 1rem;
        }
        input, select {
            width: 100%;
            padding: 0.875rem 1rem;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 1rem;
            transition: border-color 0.3s, box-shadow 0.3s;
            background: #fff;
        }
        input:focus, select:focus {
            outline: none;
            border-color: #25D366;
            box-shadow: 0 0 0 3px rgba(37, 211, 102, 0.2);
        }
        input::placeholder {
            color: #999;
        }
        button {
            width: 100%;
            background: #25D366;
            color: white;
            border: none;
            padding: 0.875rem 1.5rem;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
        }
        button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(37, 211, 102, 0.4);
            background: #20bd5a;
        }
        button:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }
        .secondary-button {
            margin-top: 0.75rem;
            background: #1f6feb;
        }
        .secondary-button:hover:not(:disabled) {
            background: #1b61d1;
            box-shadow: 0 4px 12px rgba(31, 111, 235, 0.35);
        }
        .admin-panel {
            display: none;
            margin-bottom: 1rem;
            padding: 0.8rem;
            border: 1px solid #ececec;
            border-radius: 8px;
            background: #fafafa;
        }
        .admin-badge {
            display: inline-block;
            margin-bottom: 0.7rem;
            font-size: 0.75rem;
            font-weight: 700;
            color: #1f6feb;
            background: #eaf2ff;
            border-radius: 100px;
            padding: 0.2rem 0.6rem;
        }
        #qrcode {
            margin-top: 1.5rem;
            min-height: 200px;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        #qrcode img {
            max-width: 100%;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        #timer {
            margin-top: 1rem;
            font-weight: 600;
            color: #666;
            font-size: 0.9rem;
        }
        .loader {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #25D366;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 20px auto;
            display: none;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        .status {
            margin-top: 1rem;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.85rem;
            display: none;
        }
        .status.error {
            background-color: #fee;
            color: #c00;
            display: block;
        }
        .status.success {
            background-color: #efe;
            color: #060;
            display: block;
        }
        .status.connected {
            background-color: #d4edda;
            color: #155724;
            display: block;
            font-weight: 600;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(21, 87, 36, 0.4); }
            70% { box-shadow: 0 0 0 10px rgba(21, 87, 36, 0); }
            100% { box-shadow: 0 0 0 0 rgba(21, 87, 36, 0); }
        }
        .connected-screen {
            display: none;
            flex-direction: column;
            align-items: center;
            padding: 1.5rem;
        }
        .connected-icon {
            font-size: 4rem;
            margin-bottom: 0.5rem;
        }
        .connected-title {
            color: #155724;
            font-size: 1.5rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
        }
        .connected-subtitle {
            color: #28a745;
            font-size: 0.95rem;
        }
        .footer {
            margin-top: 1.5rem;
            padding-top: 1rem;
            border-top: 1px solid #eee;
            font-size: 0.8rem;
            color: #999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <!-- Smartphone outline -->
                <rect x="25" y="10" width="50" height="80" rx="8" fill="#25D366"/>
                <rect x="28" y="15" width="44" height="60" rx="2" fill="#ffffff"/>
                <!-- WhatsApp icon inside phone -->
                <circle cx="50" cy="42" r="18" fill="#25D366"/>
                <path d="M50 28c-7.7 0-14 6.3-14 14c0 2.8 0.8 5.4 2.3 7.6L37 54l4.6-1.5c2.1 1.1 4.5 1.8 7 1.8c7.7 0 14-6.3 14-14S57.7 28 50 28z M54.5 49.2c-0.5 0.5-1.5 0.8-2.5 1.2c-1 0.4-3.3 0.3-5.5-0.8c-1.8-0.9-3.3-2.5-4.3-4.5c-0.5-1-0.8-2-0.8-3c0-1.3 0.6-2.4 1.4-3.2c0.5-0.5 1.1-0.6 1.5-0.6c0.4 0 0.8 0 1.1 0.1c0.3 0.1 0.7 0.5 0.9 1.1l1.2 2.9c0.1 0.3 0.1 0.6 0 0.9c-0.2 0.4-0.4 0.6-0.6 0.9c-0.2 0.3-0.5 0.5-0.3 0.9c0.2 0.4 1 1.6 2.2 2.6c1.5 1.3 2.7 1.7 3.1 1.9c0.4 0.2 0.6 0.1 0.8-0.1c0.2-0.2 0.9-1.1 1.2-1.5c0.3-0.4 0.5-0.3 0.9-0.2c0.4 0.1 2.2 1 2.6 1.2c0.4 0.2 0.6 0.3 0.7 0.4c0.1 0.1 0.1 0.7-0.1 1.4c-0.2 0.7-1.3 1.5-2 2z" fill="#ffffff"/>
                <!-- Phone home button -->
                <circle cx="50" cy="80" r="4" fill="#ffffff"/>
            </svg>
        </div>
        <h1>WhatsApp</h1>
        <p class="subtitle">Conecte seu WhatsApp com servidor Evolution selecionado</p>

        <div id="adminPanel" class="admin-panel">
            <span class="admin-badge">MODO ADMIN</span>
            <div class="input-group">
                <input type="text" id="clientId" placeholder="ID do cliente (opcional)">
            </div>
            <div class="input-group">
                <select id="serverId">
                    <option value="">Servidor padrão</option>
                </select>
            </div>
            <button id="shareLinkButton" class="secondary-button" onclick="generateClientLink()">
                Gerar link para cliente
            </button>
        </div>

        <div class="input-group">
            <input type="text" id="instanceName" placeholder="Nome da instância (ex: minha-loja)">
        </div>

        <button id="generateButton" onclick="generateQRCode()">
            Gerar QR Code
        </button>

        <div id="loader" class="loader"></div>
        <div id="qrcode"></div>
        <div id="timer"></div>
        <div id="status" class="status"></div>
        <div id="connected-screen" class="connected-screen">
            <div class="connected-icon">✓</div>
            <div class="connected-title">WhatsApp Conectado!</div>
            <div class="connected-subtitle">Instância <strong id="connected-instance"></strong> pronta para uso</div>
        </div>

        <div class="footer">
            Powered by Waage Solutions AI
        </div>
    </div>

    <script>
        let timerInterval;
        let statusCheckInterval;
        let timeLeft = 30;
        let currentInstanceName = '';
        let isConnected = false;
        let activeServerId = '';
        let clientId = '';

        const urlParams = new URLSearchParams(window.location.search);
        const adminMode = urlParams.get('admin') === '1';
        const adminToken = urlParams.get('adminToken') || '';
        const accessToken = urlParams.get('token') || '';

        function adminHeaders() {
            if (!adminToken) {
                return {};
            }
            return {
                Authorization: 'Bearer ' + adminToken
            };
        }

        function showStatus(message, isError = false) {
            const statusEl = document.getElementById('status');
            statusEl.textContent = message;
            statusEl.className = 'status ' + (isError ? 'error' : 'success');
        }

        function hideStatus() {
            const statusEl = document.getElementById('status');
            statusEl.className = 'status';
        }

        function showConnectedScreen(instanceName) {
            isConnected = true;
            // Parar timers
            clearInterval(timerInterval);
            clearInterval(statusCheckInterval);

            // Esconder elementos do QR code
            document.getElementById('qrcode').style.display = 'none';
            document.getElementById('timer').style.display = 'none';
            document.getElementById('status').style.display = 'none';
            document.getElementById('loader').style.display = 'none';
            document.getElementById('generateButton').style.display = 'none';

            // Mostrar tela de sucesso
            const connectedScreen = document.getElementById('connected-screen');
            const serverLabel = activeServerId ? ' [' + activeServerId + ']' : '';
            document.getElementById('connected-instance').textContent = instanceName + serverLabel;
            connectedScreen.style.display = 'flex';
        }

        async function loadServersForAdmin() {
            if (!adminMode || !adminToken) {
                return;
            }

            try {
                const response = await fetch('/api/servers', {
                    method: 'GET',
                    headers: adminHeaders()
                });
                const data = await response.json();
                if (!response.ok || !data.success) {
                    throw new Error(data.message || data.error || 'Falha ao carregar servidores');
                }

                const select = document.getElementById('serverId');
                select.innerHTML = '<option value="">Servidor padrão</option>';
                data.servers.forEach(function(server) {
                    const option = document.createElement('option');
                    option.value = server.id;
                    option.textContent = server.name + ' (' + server.id + ')';
                    select.appendChild(option);
                });

                const serverParam = urlParams.get('serverId');
                if (serverParam) {
                    select.value = serverParam;
                    activeServerId = serverParam;
                }
            } catch (error) {
                showStatus('Não foi possível carregar os servidores de admin.', true);
            }
        }

        async function generateClientLink() {
            if (!adminMode || !adminToken) {
                showStatus('Modo admin não habilitado.', true);
                return;
            }

            const instanceName = document.getElementById('instanceName').value.trim();
            const chosenServerId = document.getElementById('serverId').value;
            const chosenClientId = document.getElementById('clientId').value.trim();

            if (!instanceName || !chosenServerId) {
                showStatus('Preencha instância e servidor para gerar o link.', true);
                return;
            }

            try {
                const response = await fetch('/api/admin/client-binding', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...adminHeaders()
                    },
                    body: JSON.stringify({
                        clientId: chosenClientId || null,
                        instanceName: instanceName,
                        serverId: chosenServerId
                    })
                });

                const data = await response.json();
                if (!response.ok || !data.success) {
                    throw new Error(data.message || data.error || 'Falha ao gerar link');
                }

                const encodedInstance = encodeURIComponent(instanceName);
                const encodedServerId = encodeURIComponent(chosenServerId);
                const encodedClientId = encodeURIComponent(chosenClientId || '');
                const encodedToken = encodeURIComponent(data.accessToken);
                const link = window.location.origin
                    + '/?instance=' + encodedInstance
                    + '&serverId=' + encodedServerId
                    + '&clientId=' + encodedClientId
                    + '&token=' + encodedToken;

                await navigator.clipboard.writeText(link);
                showStatus('Link do cliente copiado para a área de transferência.', false);
            } catch (error) {
                showStatus('Erro ao gerar link: ' + error.message, true);
            }
        }

        async function checkConnectionStatus(instanceName) {
            if (isConnected) return;

            try {
                const response = await fetch('/api/connection-state', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        instanceName: instanceName,
                        serverId: activeServerId || null,
                        clientId: clientId || null,
                        accessToken: accessToken || null
                    }),
                });

                const data = await response.json();

                if (data.success && data.state === 'open') {
                    showConnectedScreen(instanceName);
                }
            } catch (error) {
                console.error('Erro ao verificar status:', error);
                // Não mostrar erro para o usuário, apenas logar
            }
        }

        async function generateQRCode() {
            const instanceName = document.getElementById('instanceName').value.trim();
            const selectedServerId = document.getElementById('serverId') ? document.getElementById('serverId').value : '';
            const selectedClientId = document.getElementById('clientId') ? document.getElementById('clientId').value.trim() : '';

            if (!instanceName) {
                showStatus('Por favor, insira o nome da instância.', true);
                return;
            }

            // Limpar nome da instância (remover espaços e caracteres especiais)
            currentInstanceName = instanceName.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
            activeServerId = selectedServerId || urlParams.get('serverId') || '';
            clientId = selectedClientId || urlParams.get('clientId') || '';
            isConnected = false;

            // Resetar interface
            document.getElementById('qrcode').style.display = 'flex';
            document.getElementById('timer').style.display = 'block';
            document.getElementById('status').style.display = 'none';
            document.getElementById('connected-screen').style.display = 'none';
            document.getElementById('generateButton').style.display = 'block';

            hideStatus();
            await fetchAndDisplayQRCode(currentInstanceName, true);

            // Iniciar verificação de status a cada 3 segundos
            clearInterval(statusCheckInterval);
            statusCheckInterval = setInterval(() => {
                checkConnectionStatus(currentInstanceName);
            }, 3000);

            // Reset e iniciar timer
            clearInterval(timerInterval);
            timeLeft = 30;
            updateTimer();
            timerInterval = setInterval(updateTimer, 1000);
        }

        async function fetchAndDisplayQRCode(instanceName, isInitial = false) {
            const loader = document.getElementById('loader');
            const generateButton = document.getElementById('generateButton');
            const qrcodeElement = document.getElementById('qrcode');

            loader.style.display = 'block';
            generateButton.disabled = true;
            qrcodeElement.innerHTML = '';

            try {
                // Usar caminhos relativos (serão resolvidos pelo Vercel)
                const endpoint = isInitial
                    ? '/api/criar-instancia'
                    : '/api/atualizar-qr-code';

                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...adminHeaders()
                    },
                    body: JSON.stringify({
                        instanceName: instanceName,
                        serverId: activeServerId || null,
                        clientId: clientId || null,
                        accessToken: accessToken || null
                    }),
                });

                const data = await response.json();
                if (data.server && data.server.id) {
                    activeServerId = data.server.id;
                }

                if (!response.ok) {
                    throw new Error(data.message || data.error || 'Erro na resposta do servidor');
                }

                // Exibir QR code
                const imgSrc = 'data:image/png;base64,' + data.qrCodeBase64;
                qrcodeElement.innerHTML = '<img src="' + imgSrc + '" alt="QR Code WhatsApp">';

                if (isInitial) {
                    showStatus('QR Code gerado! Escaneie com seu WhatsApp.', false);
                }

            } catch (error) {
                console.error('Erro ao gerar QR code:', error);
                showStatus('Erro: ' + error.message, true);
            } finally {
                loader.style.display = 'none';
                generateButton.disabled = false;
            }
        }

        async function updateQRCode() {
            if (currentInstanceName && !isConnected) {
                await fetchAndDisplayQRCode(currentInstanceName, false);
            }
        }

        function updateTimer() {
            if (isConnected) return;

            const timerElement = document.getElementById('timer');

            if (timeLeft > 0) {
                timerElement.textContent = 'Atualizando em: ' + timeLeft + 's';
                timeLeft--;
            } else {
                clearInterval(timerInterval);
                updateQRCode();
                timeLeft = 30;
                timerInterval = setInterval(updateTimer, 1000);
            }
        }

        // Enter para gerar QR code
        document.getElementById('instanceName').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                generateQRCode();
            }
        });

        if (adminMode) {
            document.getElementById('adminPanel').style.display = 'block';
        }

        if (urlParams.get('clientId')) {
            document.getElementById('clientId').value = urlParams.get('clientId');
            clientId = urlParams.get('clientId');
        }

        // Auto-preencher nome da instância via URL (?instance=nome)
        const instanceParam = urlParams.get('instance');
        if (instanceParam) {
            const cleanedName = instanceParam.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
            document.getElementById('instanceName').value = cleanedName;
            document.getElementById('instanceName').readOnly = true;
            document.getElementById('instanceName').style.backgroundColor = '#f5f5f5';
        }

        if (accessToken) {
            const serverFromQuery = urlParams.get('serverId');
            if (serverFromQuery) {
                activeServerId = serverFromQuery;
            }
            showStatus('Link seguro carregado. Você já está vinculado ao servidor correto.', false);
        }

        loadServersForAdmin();
    </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
};