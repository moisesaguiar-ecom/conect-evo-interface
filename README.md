# Conect Evolution API Front

Frontend para gerenciamento de instâncias Evolution API, desenvolvido para rodar no Vercel.

## Estrutura do Projeto

```
conect-evolution-api-front/
├── api/
│   ├── index.js                # Página HTML principal (cliente + modo admin)
│   ├── criar-instancia.js      # API: Cria nova instância
│   ├── atualizar-qr-code.js    # API: Atualiza QR code
│   ├── connection-state.js     # API: Verifica estado da conexão
│   ├── servers.js              # API: Lista servidores (admin)
│   ├── admin-client-binding.js # API: Vincula cliente -> servidor (admin)
│   └── observability.js        # API: Métricas, health e auditoria (admin)
├── lib/
│   ├── evolution-api.js        # Client Evolution com roteamento por serverId
│   ├── domain-store.js         # Modelo de domínio (servers, bindings, audit)
│   ├── auth.js                 # RBAC simples + token assinado de cliente
│   ├── observability.js        # Métricas e health-check
│   └── http.js                 # CORS e parse de body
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
| `EVOLUTION_API_URL` | URL do servidor padrão Evolution API | `https://evolution.seuservidor.com` |
| `EVOLUTION_API_KEY` | API Key do servidor padrão | `sua-api-key` |
| `EVOLUTION_SERVERS_JSON` | Lista de servidores para modo multi-servidor | `[{"id":"srv-1","baseUrl":"https://...","apiKey":"..."}]` |
| `ADMIN_API_TOKEN` | Token Bearer para endpoints admin | `token-super-seguro` |
| `CLIENT_LINK_SIGNING_SECRET` | Segredo para assinar links do cliente | `segredo-longo` |
| `CLIENT_LINK_EXP_SECONDS` | Expiração do token de link do cliente | `86400` |

### 2. Deploy

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## Uso

1. Acesse a URL do seu deploy.
2. No fluxo padrão, informe apenas o nome da instância e gere o QR.
3. No fluxo admin, abra com `?admin=1&adminToken=SEU_TOKEN` para selecionar servidor e vincular cliente.
4. Escaneie o QR Code com o WhatsApp.
5. Aguarde a confirmação de conexão (tela verde com "WhatsApp Conectado!").



## http://localhost:3000/?admin=1&adminToken=45f4a65ds4s54f56as4agfas45a6f



### Link com Nome Pré-preenchido

Você pode enviar um link com o nome da instância já preenchido via parâmetro URL:


```
https://seu-site.vercel.app/?instance=nome-do-cliente
```


Exemplo: `https://seu-site.vercel.app/?instance=loja-joao`

O campo será preenchido automaticamente e **bloqueado para edição**, garantindo que o cliente use exatamente o nome definido por você.

### Link seguro por cliente (admin)

No modo admin (`?admin=1&adminToken=...`), após escolher `instanceName` + `serverId`, use o botão **Gerar link para cliente**.  
Esse link inclui token assinado (`token`) e mantém o cliente preso ao servidor escolhido.

## Endpoints da API

### POST /api/criar-instancia

Cria uma nova instância na Evolution API.

**Request:**
```json
{
  "instanceName": "minha-instancia",
  "clientId": "cliente-123",
  "serverId": "srv-1",
  "accessToken": "token-assinado-opcional"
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
  "instanceName": "minha-instancia",
  "clientId": "cliente-123",
  "serverId": "srv-1",
  "accessToken": "token-assinado-opcional"
}
```

**Response:**
```json
{
  "success": true,
  "qrCodeBase64": "base64string"
}
```

### GET /api/servers (admin)

Lista servidores ativos configurados.

Header obrigatório:
`Authorization: Bearer <ADMIN_API_TOKEN>`

### POST /api/admin/client-binding (admin)

Cria/atualiza vínculo do cliente com servidor e retorna token assinado para link.

### GET /api/observability (admin)

Retorna métricas em memória, health-check por servidor e últimos logs de auditoria.

## Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# (opcional) Rodar com Vercel CLI, se preferir
# npm run dev:vercel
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