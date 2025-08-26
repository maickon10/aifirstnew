import { Request, Response } from 'express';
import { AuthService } from '../services/authService';

const authService = new AuthService();

export class AuthController {
  // Registrar novo usuário
  async register(req: Request, res: Response) {
    try {
      const { email, name, password } = req.body;

      if (!email || !name || !password) {
        return res.status(400).json({ 
          error: 'Email, nome e senha são obrigatórios' 
        });
      }

      if (password.length < 6) {
        return res.status(400).json({ 
          error: 'Senha deve ter pelo menos 6 caracteres' 
        });
      }

      const result = await authService.register(email, name, password);

      res.status(201).json({
        success: true,
        message: 'Usuário registrado com sucesso',
        ...result
      });

    } catch (error) {
      console.error('Erro no registro:', error);
      res.status(400).json({ 
        error: error instanceof Error ? error.message : 'Erro interno do servidor'
      });
    }
  }

  // Login do usuário
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          error: 'Email e senha são obrigatórios' 
        });
      }

      const result = await authService.login(email, password);

      res.json({
        success: true,
        message: 'Login realizado com sucesso',
        ...result
      });

    } catch (error) {
      console.error('Erro no login:', error);
      res.status(401).json({ 
        error: error instanceof Error ? error.message : 'Erro interno do servidor'
      });
    }
  }

  // Verificar token e obter dados do usuário
  async me(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;
      const user = await authService.authenticateRequest(authHeader);

      res.json({
        success: true,
        user
      });

    } catch (error) {
      console.error('Erro na verificação do token:', error);
      res.status(401).json({ 
        error: error instanceof Error ? error.message : 'Token inválido'
      });
    }
  }

  // Middleware de autenticação
  async authenticate(req: Request, res: Response, next: any) {
    try {
      const authHeader = req.headers.authorization;
      const user = await authService.authenticateRequest(authHeader);
      
      // Adicionar usuário ao request
      (req as any).user = user;
      next();

    } catch (error) {
      res.status(401).json({ 
        error: error instanceof Error ? error.message : 'Token inválido'
      });
    }
  }
}

