import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../server.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    permissions: string[];
  };
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const [, token] = authHeader.split(' ');

  try {
    const secret = process.env.JWT_SECRET || 'fabrica_de_molho_secreta';
    const decoded = jwt.verify(token, secret) as any;

    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      permissions: decoded.permissions || [],
    };

    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
}

// Middleware para verificar se o usuário possui determinada permissão
export function requirePermission(permissionName: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const { role, permissions } = req.user;

    // Admin sempre tem acesso total
    if (role === 'ADMIN') {
      return next();
    }

    if (permissions.includes(permissionName)) {
      return next();
    }

    return res.status(403).json({ error: 'Acesso negado: permissão insuficiente' });
  };
}

// Middleware para verificar se o usuário pertence a cargos específicos
export function requireRole(roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    if (roles.includes(req.user.role) || req.user.role === 'ADMIN') {
      return next();
    }

    return res.status(403).json({ error: 'Acesso negado: cargo sem acesso a este módulo' });
  };
}
