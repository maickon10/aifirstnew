import OpenAI from 'openai';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

export interface AIProvider {
  name: string;
  available: boolean;
  priority: number;
  avgResponseTime: number;
  successRate: number;
}

export class AIService {
  private providers: Map<string, any> = new Map();
  private providerStatus: Map<string, AIProvider> = new Map();

  constructor() {
    this.initializeProviders();
  }

  private async initializeProviders() {
    // Carregar chaves de API do banco de dados ou variáveis de ambiente
    await this.loadApiKeys();
    
    // Carregar métricas dos provedores
    await this.loadProviderMetrics();
  }

  private async loadApiKeys() {
    // Primeiro, tentar carregar das variáveis de ambiente (fallback)
    const envKeys = {
      openai: process.env.OPENAI_API_KEY,
      groq: process.env.GROQ_API_KEY,
      openrouter: process.env.OPENROUTER_API_KEY,
      gemini: process.env.GEMINI_API_KEY
    };

    // Configurar provedores com chaves disponíveis
    for (const [provider, key] of Object.entries(envKeys)) {
      if (key) {
        await this.configureProvider(provider, key);
      }
    }
  }

  private async configureProvider(provider: string, apiKey: string) {
    try {
      switch (provider) {
        case 'openai':
          this.providers.set('openai', new OpenAI({ apiKey }));
          break;
        case 'groq':
          this.providers.set('groq', new OpenAI({
            apiKey,
            baseURL: 'https://api.groq.com/openai/v1',
          }));
          break;
        case 'openrouter':
          this.providers.set('openrouter', new OpenAI({
            apiKey,
            baseURL: 'https://openrouter.ai/api/v1',
            defaultHeaders: {
              'HTTP-Referer': 'https://plataforma-ia-first.com',
              'X-Title': 'Plataforma IA-First',
            }
          }));
          break;
      }

      // Atualizar status do provedor
      const metrics = await this.getProviderMetrics(provider);
      this.providerStatus.set(provider, {
        name: this.getProviderDisplayName(provider),
        available: true,
        priority: this.getProviderPriority(provider, metrics),
        avgResponseTime: metrics?.avgResponseTime || 0,
        successRate: metrics ? (metrics.successRequests / Math.max(metrics.totalRequests, 1)) * 100 : 0
      });

    } catch (error) {
      console.error(`Erro ao configurar provedor ${provider}:`, error);
    }
  }

  private async loadProviderMetrics() {
    const metrics = await prisma.aiProviderMetrics.findMany();
    
    for (const metric of metrics) {
      const existing = this.providerStatus.get(metric.provider);
      if (existing) {
        existing.avgResponseTime = metric.avgResponseTime;
        existing.successRate = (metric.successRequests / Math.max(metric.totalRequests, 1)) * 100;
        existing.priority = this.getProviderPriority(metric.provider, metric);
      }
    }
  }

  private getProviderDisplayName(provider: string): string {
    const names: { [key: string]: string } = {
      'openai': 'OpenAI GPT',
      'groq': 'Groq Llama 3',
      'openrouter': 'OpenRouter',
      'gemini': 'Google Gemini'
    };
    return names[provider] || provider;
  }

  private getProviderPriority(provider: string, metrics?: any): number {
    // Calcular prioridade baseada em performance e disponibilidade
    const basePriority: { [key: string]: number } = {
      'openai': 1,
      'groq': 2,
      'openrouter': 3,
      'gemini': 4
    };

    let priority = basePriority[provider] || 5;

    if (metrics) {
      const successRate = metrics.successRequests / Math.max(metrics.totalRequests, 1);
      const responseTime = metrics.avgResponseTime;

      // Ajustar prioridade baseado na performance
      if (successRate < 0.8) priority += 2; // Penalizar baixa taxa de sucesso
      if (responseTime > 5000) priority += 1; // Penalizar alta latência
      if (!metrics.isHealthy) priority += 3; // Penalizar se não está saudável
    }

    return priority;
  }

  private getModelForProvider(provider: string): string {
    const models: { [key: string]: string } = {
      'openai': 'gpt-4.1-mini',
      'groq': 'llama-3.1-70b-versatile',
      'openrouter': 'meta-llama/llama-3.1-8b-instruct:free',
      'gemini': 'gemini-1.5-flash'
    };
    return models[provider] || 'gpt-4.1-mini';
  }

  private async callOpenAICompatible(provider: string, messages: any[], options: any = {}) {
    const client = this.providers.get(provider);
    if (!client) throw new Error(`Provider ${provider} not available`);

    const model = this.getModelForProvider(provider);
    
    return await client.chat.completions.create({
      model,
      messages,
      temperature: options.temperature || 0.7,
      max_tokens: options.max_tokens || 4000,
      ...options
    });
  }

  private async callGemini(messages: any[], options: any = {}) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('Gemini API key not available');

    // Converter mensagens para formato do Gemini
    const prompt = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n\n');

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
      {
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: options.temperature || 0.7,
          maxOutputTokens: options.max_tokens || 4000,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );

    // Converter resposta para formato OpenAI
    return {
      choices: [{
        message: {
          content: response.data.candidates[0]?.content?.parts[0]?.text || 'Erro na resposta'
        }
      }],
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0
      }
    };
  }

  // Sistema inteligente de roteamento de IA
  async generateCompletion(messages: any[], options: any = {}, userId?: string) {
    const startTime = Date.now();
    
    // Ordenar provedores por prioridade (menor número = maior prioridade)
    const availableProviders = Array.from(this.providerStatus.entries())
      .filter(([_, status]) => status.available)
      .sort(([_, a], [__, b]) => a.priority - b.priority);

    if (availableProviders.length === 0) {
      throw new Error('Nenhum provedor de IA disponível');
    }

    let lastError: Error | null = null;
    let selectedProvider: string | null = null;

    // Tentar cada provedor em ordem de prioridade
    for (const [providerName, status] of availableProviders) {
      try {
        console.log(`Tentando provedor: ${status.name} (prioridade: ${status.priority})`);
        selectedProvider = providerName;

        let response;
        if (providerName === 'gemini') {
          response = await this.callGemini(messages, options);
        } else {
          response = await this.callOpenAICompatible(providerName, messages, options);
        }

        const responseTime = Date.now() - startTime;

        // Registrar sucesso
        await this.logRequest(userId, providerName, response.usage, responseTime, true);
        await this.updateProviderMetrics(providerName, responseTime, true);

        console.log(`Sucesso com provedor: ${status.name} (${responseTime}ms)`);
        
        return {
          ...response,
          provider: status.name,
          responseTime
        };

      } catch (error) {
        const responseTime = Date.now() - startTime;
        console.error(`Erro com provedor ${status.name}:`, error);
        lastError = error as Error;
        
        // Registrar falha
        await this.logRequest(userId, providerName, null, responseTime, false, lastError.message);
        await this.updateProviderMetrics(providerName, responseTime, false);

        // Marcar provedor como indisponível temporariamente
        this.providerStatus.set(providerName, {
          ...status,
          available: false
        });

        // Reativar após 5 minutos
        setTimeout(() => {
          this.providerStatus.set(providerName, {
            ...status,
            available: true
          });
        }, 5 * 60 * 1000);

        continue;
      }
    }

    throw lastError || new Error('Nenhum provedor de IA disponível');
  }

  private async logRequest(
    userId: string | undefined,
    provider: string,
    usage: any,
    responseTime: number,
    success: boolean,
    errorMessage?: string
  ) {
    try {
      await prisma.requestLog.create({
        data: {
          userId,
          provider,
          model: this.getModelForProvider(provider),
          promptTokens: usage?.prompt_tokens,
          responseTokens: usage?.completion_tokens,
          totalTokens: usage?.total_tokens,
          responseTime,
          success,
          errorMessage
        }
      });
    } catch (error) {
      console.error('Erro ao registrar log de request:', error);
    }
  }

  private async updateProviderMetrics(provider: string, responseTime: number, success: boolean) {
    try {
      const existing = await prisma.aiProviderMetrics.findUnique({
        where: { provider }
      });

      if (existing) {
        const newTotalRequests = existing.totalRequests + 1;
        const newSuccessRequests = existing.successRequests + (success ? 1 : 0);
        const newFailedRequests = existing.failedRequests + (success ? 0 : 1);
        const newAvgResponseTime = (existing.avgResponseTime * existing.totalRequests + responseTime) / newTotalRequests;

        await prisma.aiProviderMetrics.update({
          where: { provider },
          data: {
            totalRequests: newTotalRequests,
            successRequests: newSuccessRequests,
            failedRequests: newFailedRequests,
            avgResponseTime: newAvgResponseTime,
            lastUsed: new Date(),
            isHealthy: success || (newSuccessRequests / newTotalRequests) > 0.7
          }
        });
      } else {
        await prisma.aiProviderMetrics.create({
          data: {
            provider,
            totalRequests: 1,
            successRequests: success ? 1 : 0,
            failedRequests: success ? 0 : 1,
            avgResponseTime: responseTime,
            lastUsed: new Date(),
            isHealthy: success
          }
        });
      }

      // Atualizar cache local
      await this.loadProviderMetrics();

    } catch (error) {
      console.error('Erro ao atualizar métricas do provedor:', error);
    }
  }

  private async getProviderMetrics(provider: string) {
    return await prisma.aiProviderMetrics.findUnique({
      where: { provider }
    });
  }

  getAvailableProviders(): AIProvider[] {
    return Array.from(this.providerStatus.values());
  }

  async healthCheck(): Promise<{ [key: string]: boolean }> {
    const health: { [key: string]: boolean } = {};

    for (const [providerName, status] of this.providerStatus.entries()) {
      try {
        if (providerName === 'gemini') {
          await this.callGemini([{ role: 'user', content: 'test' }], { max_tokens: 10 });
        } else {
          await this.callOpenAICompatible(providerName, [{ role: 'user', content: 'test' }], { max_tokens: 10 });
        }
        health[status.name] = true;
      } catch (error) {
        health[status.name] = false;
      }
    }

    return health;
  }

  // Configurar chaves de API do usuário
  async configureUserApiKey(userId: string, provider: string, keyName: string, keyValue: string) {
    try {
      // Criptografar a chave
      const encryptedKey = this.encryptApiKey(keyValue);

      // Salvar no banco
      await prisma.apiKey.upsert({
        where: {
          userId_provider_keyName: {
            userId,
            provider,
            keyName
          }
        },
        update: {
          keyValue: encryptedKey,
          isActive: true
        },
        create: {
          userId,
          provider,
          keyName,
          keyValue: encryptedKey,
          isActive: true
        }
      });

      // Reconfigurar provedor se necessário
      const decryptedKey = this.decryptApiKey(encryptedKey);
      await this.configureProvider(provider, decryptedKey);

      return { success: true };

    } catch (error) {
      throw new Error(`Erro ao configurar chave de API: ${error}`);
    }
  }

  private encryptApiKey(key: string): string {
    const algorithm = 'aes-256-cbc';
    const secretKey = process.env.ENCRYPTION_KEY || 'your-32-char-secret-key-here!!';
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipher(algorithm, secretKey);
    let encrypted = cipher.update(key, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  }

  private decryptApiKey(encryptedKey: string): string {
    const algorithm = 'aes-256-cbc';
    const secretKey = process.env.ENCRYPTION_KEY || 'your-32-char-secret-key-here!!';
    
    const parts = encryptedKey.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    const decipher = crypto.createDecipher(algorithm, secretKey);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

