# Conect Evolution API Front

Frontend para gerenciamento de instâncias Evolution API, desenvolvido para rodar no Vercel.

## Estrutura do Projeto

```
conect-evolution-api-front/
├── api/
│   ├── index.js              # Página HTML principal
│   ├── criar-instancia.js    # API: Cria nova instância
│   └── atualizar-qr-code.js  # API: Atualiza QR code
├── lib/
│   └── evolution-api.js      # Helper para Evolution API
├── public/                    # Arquivos estáticos (opcional)
├── package.json
├── vercel.json
├── .env.example
└── README.md
```

## Configuração no Vercel

### 1. Variáveis de Ambiente

Configure as seguintes variáveis no Vercel Dashboard (Settings > Environment Variables):

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `EVOLUTION_API_URL` | URL do servidor Evolution API | `https://evolution.seuservidor.com` |
| `EVOLUTION_API_KEY` | API Key da Evolution API | `sua-api-key` |

### 2. Deploy

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## Uso

1. Acesse a URL do seu deploy
2. Digite o nome da instância
3. Clique em "Gerar QR Code"
4. Escaneie o QR Code com o WhatsApp
5. O QR Code é atualizado automaticamente a cada 30 segundos

## Endpoints da API

### POST /api/criar-instancia

Cria uma nova instância na Evolution API.

**Request:**
```json
{
  "instanceName": "minha-instancia"
}
```

**Response:**
```json
{
  "success": true,
  "instance": {
    "instanceName": "minha-instancia",
    "instanceId": "uuid",
    "status": "connecting"
  },
  "qrCodeBase64": "base64string"
}
```

### POST /api/atualizar-qr-code

Atualiza o QR code de uma instância existente.

**Request:**
```json
{
  "instanceName": "minha-instancia"
}
```

**Response:**
```json
{
  "success": true,
  "qrCodeBase64": "base64string"
}
```

## Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
vercel dev
```

## Comparação com o Workflow n8n

| n8n Workflow | Node.js/Vercel |
|--------------|----------------|
| Webhook HTML | `api/index.js` |
| Webhook criar-instancia | `api/criar-instancia.js` |
| Webhook atualizar-qr-code | `api/atualizar-qr-code.js` |
| HTTP Request nodes | `lib/evolution-api.js` |
| Convert to File | Processado internamente |
| Respond to Webhook | Responses JSON |

## Licença

MIT