import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export class AuthService {
  // Registrar novo usuário
  async register(email: string, name: string, password: string) {
    try {
      // Verificar se usuário já existe
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        throw new Error('Usuário já existe com este email');
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(password, 12);

      // Criar usuário
      const user = await prisma.user.create({
        data: {
          email,
          name,
          password: hashedPassword,
        }
      });

      // Criar workspace padrão para o usuário
      await prisma.workspace.create({
        data: {
          name: `${name}'s Workspace`,
          description: 'Workspace pessoal',
          userId: user.id,
          settings: {
            theme: 'light',
            defaultProvider: 'openai'
          }
        }
      });

      // Gerar token
      const token = this.generateToken(user.id, user.email, user.name);

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        },
        token
      };

    } catch (error) {
      throw error;
    }
  }

  // Login do usuário
  async login(email: string, password: string) {
    try {
      // Buscar usuário
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          workspace: true
        }
      });

      if (!user) {
        throw new Error('Credenciais inválidas');
      }

      // Verificar senha
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        throw new Error('Credenciais inválidas');
      }

      // Gerar token
      const token = this.generateToken(user.id, user.email, user.name);

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          workspace: user.workspace
        },
        token
      };

    } catch (error) {
      throw error;
    }
  }

  // Verificar token
  async verifyToken(token: string): Promise<AuthUser> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId }
      });

      if (!user) {
        throw new Error('Usuário não encontrado');
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name
      };

    } catch (error) {
      throw new Error('Token inválido');
    }
  }

  // Gerar token JWT
  private generateToken(userId: string, email: string, name: string): string {
    return jwt.sign(
      { userId, email, name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  // Middleware de autenticação
  async authenticateRequest(authHeader?: string): Promise<AuthUser> {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Token de autenticação necessário');
    }

    const token = authHeader.substring(7);
    return await this.verifyToken(token);
  }
}

