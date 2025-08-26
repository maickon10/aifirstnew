import { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import archiver from 'archiver';

export class ProjectController {
  private projectsDir = path.join(__dirname, '../../generated-projects');

  constructor() {
    // Criar diretório de projetos se não existir
    if (!fs.existsSync(this.projectsDir)) {
      fs.mkdirSync(this.projectsDir, { recursive: true });
    }
  }

  // Salvar projeto gerado
  async saveProject(req: Request, res: Response) {
    try {
      const { projectName, projectData } = req.body;

      if (!projectName || !projectData) {
        return res.status(400).json({ error: 'Nome do projeto e dados são obrigatórios' });
      }

      const projectPath = path.join(this.projectsDir, projectName);
      
      // Criar diretório do projeto
      if (!fs.existsSync(projectPath)) {
        fs.mkdirSync(projectPath, { recursive: true });
      }

      // Salvar estrutura do projeto
      if (projectData.structure) {
        await this.createProjectFiles(projectPath, projectData.structure);
      }

      // Salvar metadados do projeto
      const metadata = {
        name: projectName,
        description: projectData.description,
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString()
      };

      fs.writeFileSync(
        path.join(projectPath, 'project.json'),
        JSON.stringify(metadata, null, 2)
      );

      res.json({
        success: true,
        message: 'Projeto salvo com sucesso',
        projectPath: projectPath
      });

    } catch (error) {
      console.error('Erro ao salvar projeto:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  // Listar projetos salvos
  async listProjects(req: Request, res: Response) {
    try {
      const projects = [];
      const projectDirs = fs.readdirSync(this.projectsDir);

      for (const dir of projectDirs) {
        const projectPath = path.join(this.projectsDir, dir);
        const metadataPath = path.join(projectPath, 'project.json');

        if (fs.existsSync(metadataPath)) {
          const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
          projects.push(metadata);
        }
      }

      res.json({
        success: true,
        projects: projects
      });

    } catch (error) {
      console.error('Erro ao listar projetos:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  // Download do projeto em ZIP
  async downloadProject(req: Request, res: Response) {
    try {
      const { projectName } = req.params;
      const projectPath = path.join(this.projectsDir, projectName);

      if (!fs.existsSync(projectPath)) {
        return res.status(404).json({ error: 'Projeto não encontrado' });
      }

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${projectName}.zip"`);

      const archive = archiver('zip', {
        zlib: { level: 9 }
      });

      archive.on('error', (err) => {
        throw err;
      });

      archive.pipe(res);
      archive.directory(projectPath, false);
      archive.finalize();

    } catch (error) {
      console.error('Erro ao fazer download do projeto:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  // Simular deploy do projeto
  async deployProject(req: Request, res: Response) {
    try {
      const { projectName } = req.body;

      if (!projectName) {
        return res.status(400).json({ error: 'Nome do projeto é obrigatório' });
      }

      const projectPath = path.join(this.projectsDir, projectName);

      if (!fs.existsSync(projectPath)) {
        return res.status(404).json({ error: 'Projeto não encontrado' });
      }

      // Simular processo de deploy
      const deployUrl = `https://${projectName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.plataforma-ia.vercel.app`;

      // Atualizar metadados com URL de deploy
      const metadataPath = path.join(projectPath, 'project.json');
      if (fs.existsSync(metadataPath)) {
        const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        metadata.deployUrl = deployUrl;
        metadata.deployedAt = new Date().toISOString();
        fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
      }

      res.json({
        success: true,
        message: 'Deploy realizado com sucesso',
        deployUrl: deployUrl,
        status: 'deployed'
      });

    } catch (error) {
      console.error('Erro ao fazer deploy do projeto:', error);
      res.status(500).json({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  // Função auxiliar para criar arquivos do projeto
  private async createProjectFiles(projectPath: string, structure: any) {
    for (const [category, categoryData] of Object.entries(structure)) {
      if (categoryData && typeof categoryData === 'object' && 'files' in categoryData) {
        const categoryPath = path.join(projectPath, category);
        
        if (!fs.existsSync(categoryPath)) {
          fs.mkdirSync(categoryPath, { recursive: true });
        }

        const files = (categoryData as any).files;
        for (const [filename, content] of Object.entries(files)) {
          const filePath = path.join(categoryPath, filename);
          const fileDir = path.dirname(filePath);
          
          if (!fs.existsSync(fileDir)) {
            fs.mkdirSync(fileDir, { recursive: true });
          }

          fs.writeFileSync(filePath, content as string);
        }
      }
    }
  }
}

