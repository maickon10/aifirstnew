# 🚀 Plataforma IA-First

> **Crie sites e webapps completos apenas descrevendo em linguagem natural**

Uma plataforma revolucionária que permite criar projetos web completos usando inteligência artificial. Basta descrever o que você quer e nossa IA gera automaticamente o código frontend, backend e banco de dados.

![Plataforma IA-First](https://img.shields.io/badge/Status-Pronto%20para%20Produção-brightgreen)
![React](https://img.shields.io/badge/Frontend-React-blue)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue)
![Multi-User](https://img.shields.io/badge/Sistema-Multi--usuário-purple)

## ✨ Funcionalidades

### 🤖 **IA-First**
- **4 provedores de IA** com fallback automático (OpenAI, Groq, OpenRouter, Gemini)
- **Roteamento inteligente** baseado em performance
- **Geração automática** de código completo
- **Múltiplas linguagens** suportadas

### 👥 **Multi-usuário**
- **Sistema de autenticação** JWT
- **Workspaces individuais** para cada usuário
- **Projetos privados** e organizados
- **Métricas personalizadas** de uso

### 🛠️ **Tecnologias Suportadas**

#### Frontend:
- **React** + TailwindCSS (padrão)
- **Next.js** para SSR/SSG
- **Vue.js** quando solicitado
- **HTML/CSS/JS** vanilla
- **TypeScript** automático

#### Backend:
- **Node.js + Express** (padrão)
- **Next.js API Routes**
- **Python + Flask**
- **PHP** para casos específicos

#### Banco de Dados:
- **PostgreSQL** (padrão)
- **MySQL** quando necessário
- **MongoDB** para NoSQL
- **SQLite** para projetos simples

## 🎯 Como Funciona

### 1. **Descreva seu projeto**
```
"Crie um e-commerce com carrinho e checkout"
"Monte um app de controle financeiro com gráficos"
"Gere um blog pessoal com sistema de comentários"
```

### 2. **IA gera automaticamente**
- ✅ Estrutura completa do projeto
- ✅ Código frontend responsivo
- ✅ API backend funcional
- ✅ Esquema de banco de dados
- ✅ Configurações de deploy

### 3. **Deploy instantâneo**
- ✅ Preview em tempo real
- ✅ Download em ZIP
- ✅ Deploy automático
- ✅ URL pública

## 🚀 Exemplo Prático

**Comando:** *"Crie um site de portfólio pessoal em React"*

**Resultado em 27 segundos:**
- 📁 6 arquivos React com componentes
- 🎨 Design moderno com TailwindCSS
- 📱 Totalmente responsivo
- 🔧 API backend integrada
- 💾 Schema de banco incluído

## 🔧 Instalação

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Pelo menos 1 API key de IA

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/plataforma-ia-first.git
cd plataforma-ia-first
```

### 2. Configure o backend
```bash
cd backend
npm install
cp .env.example .env
# Configure suas API keys no .env
npx prisma migrate dev
npm run dev
```

### 3. Configure o frontend
```bash
cd ../frontend
npm install
npm run dev
```

### 4. Acesse a plataforma
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## 🔑 Configuração das APIs

### OpenAI (Pago)
```env
OPENAI_API_KEY="sk-..."
```

### Groq - Llama 3 (GRATUITO) ⭐
```env
GROQ_API_KEY="gsk_..."
```
- Acesse: https://console.groq.com/
- Crie conta gratuita
- Gere API key

### OpenRouter (GRATUITO) ⭐
```env
OPENROUTER_API_KEY="sk-or-..."
```
- Acesse: https://openrouter.ai/
- Modelos gratuitos disponíveis

### Google Gemini (GRATUITO) ⭐
```env
GEMINI_API_KEY="AIza..."
```
- Acesse: https://makersuite.google.com/app/apikey

## 📊 Sistema Inteligente

### Roteamento Automático
A plataforma automaticamente:
1. **Seleciona o melhor provedor** baseado em métricas
2. **Faz fallback** se um provedor falhar
3. **Aprende com o uso** e otimiza performance
4. **Balanceia carga** entre provedores

### Métricas em Tempo Real
- Taxa de sucesso por provedor
- Tempo de resposta médio
- Logs detalhados de requisições
- Performance histórica

## 🏗️ Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Banco de      │
│   React +       │◄──►│   Node.js +     │◄──►│   Dados         │
│   TailwindCSS   │    │   TypeScript    │    │   SQLite/       │
│   Monaco Editor │    │   Express       │    │   PostgreSQL    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │  Provedores IA  │
                       │  • OpenAI GPT   │
                       │  • Groq Llama   │
                       │  • OpenRouter   │
                       │  • Google Gemini│
                       └─────────────────┘
```

## 🚀 Deploy

### Vercel (Recomendado)
```bash
npm i -g vercel
vercel --prod
```

Consulte o [Guia de Deploy](./DEPLOYMENT_GUIDE.md) completo para instruções detalhadas.

## 📈 Status do Projeto

### ✅ Implementado
- [x] Sistema multi-usuário completo
- [x] 4 provedores de IA com fallback
- [x] Roteamento inteligente
- [x] Editor Monaco integrado
- [x] Métricas em tempo real
- [x] Autenticação JWT
- [x] Banco de dados SQLite/PostgreSQL
- [x] Interface React moderna

### 🎯 Funcionalidades Principais
- Geração de projetos via comando de texto
- Editor online com preview em tempo real
- Chat para ajustes incrementais
- Sistema de download em ZIP
- Deploy automático simulado
- Workspaces individuais por usuário

---

<div align="center">

**🚀 Transforme suas ideias em código em segundos!**

[📖 Guia de Deploy](./DEPLOYMENT_GUIDE.md) | [🤝 Contribua](CONTRIBUTING.md)

</div>



