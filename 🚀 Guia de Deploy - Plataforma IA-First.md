# 🚀 Guia de Deploy - Plataforma IA-First

## 📋 Visão Geral

Esta é uma plataforma completa para criação de sites e webapps usando IA, com sistema multi-usuário, múltiplos provedores de IA e roteamento inteligente.

## 🏗️ Arquitetura

- **Frontend**: React + TailwindCSS + Monaco Editor
- **Backend**: Node.js + TypeScript + Express
- **Banco de Dados**: SQLite (desenvolvimento) / PostgreSQL (produção)
- **Autenticação**: JWT
- **IA**: OpenAI, Groq, OpenRouter, Google Gemini

## 🔧 Configuração das APIs de IA

### 1. OpenAI GPT
```bash
OPENAI_API_KEY="sk-..."
```

### 2. Groq (Llama 3) - GRATUITO
```bash
GROQ_API_KEY="gsk_..."
```
- Acesse: https://console.groq.com/
- Crie uma conta gratuita
- Gere uma API key

### 3. OpenRouter - GRATUITO
```bash
OPENROUTER_API_KEY="sk-or-..."
```
- Acesse: https://openrouter.ai/
- Crie uma conta
- Gere uma API key
- Modelos gratuitos disponíveis

### 4. Google Gemini - GRATUITO
```bash
GEMINI_API_KEY="AIza..."
```
- Acesse: https://makersuite.google.com/app/apikey
- Crie uma conta Google
- Gere uma API key

## 🚀 Deploy no Vercel

### 1. Preparar o projeto
```bash
# Instalar dependências
cd frontend && npm install
cd ../backend && npm install

# Build do frontend
cd ../frontend && npm run build
```

### 2. Configurar variáveis de ambiente no Vercel
```bash
NODE_ENV=production
JWT_SECRET="sua-chave-jwt-super-segura-aqui"
ENCRYPTION_KEY="sua-chave-de-32-caracteres-aqui!!"
DATABASE_URL="postgresql://..."
OPENAI_API_KEY="sk-..."
GROQ_API_KEY="gsk_..."
OPENROUTER_API_KEY="sk-or-..."
GEMINI_API_KEY="AIza..."
```

### 3. Deploy
```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

## 🗄️ Configuração do Banco de Dados

### Desenvolvimento (SQLite)
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### Produção (PostgreSQL)
1. Crie um banco PostgreSQL (Supabase, Railway, etc.)
2. Configure a `DATABASE_URL`
3. Execute as migrações:
```bash
npx prisma migrate deploy
npx prisma generate
```

## 🔐 Segurança

### Chaves Importantes
- `JWT_SECRET`: Chave para assinar tokens JWT
- `ENCRYPTION_KEY`: Chave para criptografar API keys dos usuários
- **IMPORTANTE**: Mude essas chaves em produção!

### Recomendações
- Use HTTPS em produção
- Configure CORS adequadamente
- Monitore logs de segurança
- Implemente rate limiting

## 📊 Monitoramento

### Métricas Disponíveis
- Performance de cada provedor de IA
- Taxa de sucesso/falha
- Tempo de resposta médio
- Logs de requisições por usuário

### Endpoints de Monitoramento
- `GET /api/providers/status` - Status dos provedores
- `GET /api/health` - Health check da API

## 🔄 Sistema de Roteamento Inteligente

A plataforma automaticamente:
1. **Seleciona o melhor provedor** baseado em métricas
2. **Faz fallback** se um provedor falhar
3. **Aprende com o uso** e ajusta prioridades
4. **Balanceia carga** entre provedores

### Ordem de Prioridade (padrão)
1. OpenAI GPT (mais confiável)
2. Groq Llama 3 (mais rápido)
3. OpenRouter (gratuito)
4. Google Gemini (backup)

## 👥 Sistema Multi-usuário

### Funcionalidades
- **Registro/Login** com JWT
- **Workspaces individuais** para cada usuário
- **Projetos privados** por usuário
- **Configurações personalizadas**
- **Métricas de uso** por usuário

### Fluxo do Usuário
1. Usuário se registra/faz login
2. Recebe um workspace pessoal
3. Cria projetos via comandos de IA
4. Projetos são salvos no seu workspace
5. Pode fazer download/deploy dos projetos

## 🛠️ Desenvolvimento Local

### 1. Clonar e instalar
```bash
git clone <repo>
cd plataforma-ia-first

# Backend
cd backend
npm install
npx prisma migrate dev
npm run dev

# Frontend (nova aba)
cd ../frontend
npm install
npm run dev
```

### 2. Acessar
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## 🐛 Troubleshooting

### Erro: "Nenhum provedor de IA disponível"
- Verifique se pelo menos uma API key está configurada
- Teste as APIs individualmente
- Verifique logs do servidor

### Erro de autenticação
- Verifique se o JWT_SECRET está configurado
- Confirme se o token está sendo enviado no header
- Verifique se o usuário existe no banco

### Erro de banco de dados
- Execute `npx prisma migrate dev`
- Verifique a DATABASE_URL
- Confirme se o banco está acessível

## 📈 Próximos Passos

### Melhorias Sugeridas
1. **Cache Redis** para melhor performance
2. **Rate limiting** por usuário
3. **Webhooks** para notificações
4. **Integração com GitHub** para deploy automático
5. **Marketplace** de templates
6. **Colaboração em tempo real**
7. **Analytics avançados**

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique os logs do servidor
2. Consulte a documentação das APIs
3. Teste as rotas individualmente
4. Verifique as variáveis de ambiente

---

**🎯 A plataforma está pronta para uso em produção!**

Recursos implementados:
- ✅ Sistema multi-usuário completo
- ✅ 4 provedores de IA com fallback
- ✅ Roteamento inteligente
- ✅ Banco de dados robusto
- ✅ Interface moderna e responsiva
- ✅ Sistema de métricas
- ✅ Segurança JWT
- ✅ Deploy-ready para Vercel

