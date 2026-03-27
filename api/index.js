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
    <title>Gerador de QR Code - Evolution API</title>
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
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
        input {
            width: 100%;
            padding: 0.875rem 1rem;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 1rem;
            transition: border-color 0.3s, box-shadow 0.3s;
        }
        input:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2);
        }
        input::placeholder {
            color: #999;
        }
        button {
            width: 100%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 0.875rem 1.5rem;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        button:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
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
            border-top: 4px solid #667eea;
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
                <circle cx="50" cy="50" r="45" fill="#25D366"/>
                <path d="M25 50 Q50 25 75 50 Q50 75 25 50" fill="white"/>
                <circle cx="50" cy="50" r="10" fill="#25D366"/>
            </svg>
        </div>
        <h1>Gerador de QR Code</h1>
        <p class="subtitle">Conecte seu WhatsApp à Evolution API</p>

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

        <div class="footer">
            Powered by Evolution API
        </div>
    </div>

    <script>
        let timerInterval;
        let timeLeft = 30;
        let currentInstanceName = '';

        function showStatus(message, isError = false) {
            const statusEl = document.getElementById('status');
            statusEl.textContent = message;
            statusEl.className = 'status ' + (isError ? 'error' : 'success');
        }

        function hideStatus() {
            const statusEl = document.getElementById('status');
            statusEl.className = 'status';
        }

        async function generateQRCode() {
            const instanceName = document.getElementById('instanceName').value.trim();

            if (!instanceName) {
                showStatus('Por favor, insira o nome da instância.', true);
                return;
            }

            // Limpar nome da instância (remover espaços e caracteres especiais)
            currentInstanceName = instanceName.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();

            hideStatus();
            await fetchAndDisplayQRCode(currentInstanceName, true);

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
                    },
                    body: JSON.stringify({ instanceName: instanceName }),
                });

                const data = await response.json();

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
            if (currentInstanceName) {
                await fetchAndDisplayQRCode(currentInstanceName, false);
            }
        }

        function updateTimer() {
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
    </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
};