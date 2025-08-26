import { Router } from 'express';
import { IAController } from './controllers/iaController';
import { ProjectController } from './controllers/projectController';
import { AuthController } from './controllers/authController';

const router = Router();
const iaController = new IAController();
const projectController = new ProjectController();
const authController = new AuthController();

// Rotas públicas (sem autenticação)
router.post('/api/auth/register', authController.register);
router.post('/api/auth/login', authController.login);
router.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'API da Plataforma IA-First funcionando!',
    timestamp: new Date().toISOString()
  });
});

// Rotas que requerem autenticação
router.get('/api/auth/me', authController.me);

// Rotas para IA (com autenticação opcional para métricas)
router.post('/api/generate-project', authController.authenticate, iaController.generateProject);
router.post('/api/modify-project', authController.authenticate, iaController.modifyProject);
router.post('/api/generate-database', authController.authenticate, iaController.generateDatabase);
router.get('/api/providers/status', iaController.getProvidersStatus);

// Rotas para gerenciamento de projetos (requerem autenticação)
router.post('/api/projects/save', authController.authenticate, projectController.saveProject);
router.get('/api/projects', authController.authenticate, projectController.listProjects);
router.get('/api/projects/:projectName/download', authController.authenticate, projectController.downloadProject);
router.post('/api/projects/deploy', authController.authenticate, projectController.deployProject);

export default router;

