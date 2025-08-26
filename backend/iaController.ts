import { Request, Response } from 'express';
import { AIService } from '../services/aiService';

const aiService = new AIService();

export class IAController {
  // Processar comando em linguagem natural e gerar código
  async generateProject(req: Request, res: Response) {
    try {
      const { command } = req.body;
      const user = (req as any).user; // Usuário autenticado

      if (!command) {
        return res.status(400).json({ error: 'Comando é obrigatório' });
      }

      // Prompt para a IA gerar estrutura de projeto
      const prompt = `
        Você é um assistente especializado em gerar código para projetos web.
        
        Comando do usuário: "${command}"
        
        Gere um projeto completo baseado neste comando, incluindo:
        1. Estrutura de arquivos e pastas
        2. Código React para o frontend (com TailwindCSS)
        3. Código Node.js/Express para o backend (se necessário)
        4. Esquema de banco de dados (se necessário)
        
        Retorne a resposta em formato JSON com a seguinte estrutura:
        {
          "projectName": "nome-do-projeto",
          "description": "Descrição do projeto",
          "structure": {
            "frontend": {
              "files": {
                "src/App.js": "código do componente principal",
                "src/index.js": "código do index",
                "src/index.css": "estilos CSS/TailwindCSS"
              }
            },
            "backend": {
              "files": {
                "src/server.js": "código do servidor",
                "src/routes.js": "rotas da API"
              }
            },
            "database": {
              "schema": "CREATE TABLE statements SQL"
            }
          }
        }
      `;

      const messages = [
        {
          role: "system",
          content: "Você é um assistente especializado em gerar código para projetos web completos."
        },
        {
          role: "user",
          content: prompt
        }
      ];

      const completion = await aiService.generateCompletion(messages, {
        temperature: 0.7,
        max_tokens: 4000
      }, user?.id);

      const generatedContent = completion.choices[0].message.content;
      
      // Tentar fazer parse do JSON retornado pela IA
      let projectData;
      try {
        projectData = JSON.parse(generatedContent || '{}');
      } catch (parseError) {
        // Se não conseguir fazer parse, retornar o conteúdo bruto
        projectData = {
          projectName: "projeto-gerado",
          description: "Projeto gerado pela IA",
          rawContent: generatedContent
        };
      }

      res.json({
        success: true,
        project: projectData,
        provider: completion.provider,
        responseTime: completion.responseTime,
        usage: completion.usage
      });

    } catch (error) {
      console.error('Erro ao gerar projeto:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  // Modificar código existente baseado em solicitação
  async modifyProject(req: Request, res: Response) {
    try {
      const { projectId, modification, currentCode } = req.body;

      if (!modification || !currentCode) {
        return res.status(400).json({ error: 'Modificação e código atual são obrigatórios' });
      }

      const prompt = `
        Você é um assistente especializado em modificar código existente.
        
        Solicitação de modificação: "${modification}"
        
        Código atual:
        ${JSON.stringify(currentCode, null, 2)}
        
        Modifique o código conforme solicitado e retorne apenas o código modificado em formato JSON,
        mantendo a mesma estrutura do código original.
      `;

      const messages = [
        {
          role: "system",
          content: "Você é um assistente especializado em modificar código existente de forma precisa."
        },
        {
          role: "user",
          content: prompt
        }
      ];

      const completion = await aiService.generateCompletion(messages, {
        temperature: 0.3,
        max_tokens: 4000
      });

      const modifiedContent = completion.choices[0].message.content;
      
      let modifiedCode;
      try {
        modifiedCode = JSON.parse(modifiedContent || '{}');
      } catch (parseError) {
        modifiedCode = {
          rawContent: modifiedContent
        };
      }

      res.json({
        success: true,
        modifiedCode: modifiedCode,
        provider: completion.provider,
        usage: completion.usage
      });

    } catch (error) {
      console.error('Erro ao modificar projeto:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  // Gerar esquema de banco de dados
  async generateDatabase(req: Request, res: Response) {
    try {
      const { description } = req.body;

      if (!description) {
        return res.status(400).json({ error: 'Descrição é obrigatória' });
      }

      const prompt = `
        Gere um esquema de banco de dados PostgreSQL para: "${description}"
        
        Retorne apenas as declarações SQL CREATE TABLE necessárias,
        incluindo chaves primárias, chaves estrangeiras e índices apropriados.
        
        Formato de resposta:
        {
          "schema": "declarações SQL aqui",
          "tables": ["lista", "de", "tabelas", "criadas"]
        }
      `;

      const messages = [
        {
          role: "system",
          content: "Você é um especialista em design de banco de dados PostgreSQL."
        },
        {
          role: "user",
          content: prompt
        }
      ];

      const completion = await aiService.generateCompletion(messages, {
        temperature: 0.3,
        max_tokens: 2000
      });

      const generatedContent = completion.choices[0].message.content;
      
      let databaseSchema;
      try {
        databaseSchema = JSON.parse(generatedContent || '{}');
      } catch (parseError) {
        databaseSchema = {
          schema: generatedContent,
          tables: []
        };
      }

      res.json({
        success: true,
        database: databaseSchema,
        provider: completion.provider,
        usage: completion.usage
      });

    } catch (error) {
      console.error('Erro ao gerar esquema de banco:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  // Verificar status dos provedores de IA
  async getProvidersStatus(req: Request, res: Response) {
    try {
      const providers = aiService.getAvailableProviders();
      const health = await aiService.healthCheck();

      res.json({
        success: true,
        providers: providers,
        health: health
      });

    } catch (error) {
      console.error('Erro ao verificar status dos provedores:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }
}

