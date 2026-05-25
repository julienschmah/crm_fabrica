import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../server.js';

export async function getUsers(req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany({
      include: {
        role: true
      },
      orderBy: { name: 'asc' }
    });

    // Remover senhas por segurança
    const sanitized = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role.name,
      roleId: u.roleId,
      status: u.status,
      lastLogin: u.lastLogin,
      createdAt: u.createdAt
    }));

    return res.json(sanitized);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
}

export async function createUser(req: Request, res: Response) {
  const { name, email, password, roleId, status } = req.body;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Já existe um usuário com este e-mail' });
    }

    const hashedPassword = await bcrypt.hash(password || 'molho123', 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        roleId,
        status: status || 'ACTIVE'
      }
    });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.roleId,
      status: user.status
    });
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao criar usuário' });
  }
}

export async function updateUserStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status, roleId } = req.body;

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: { status, roleId }
    });

    return res.json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      status: updated.status,
      roleId: updated.roleId
    });
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
}

export async function getRoles(req: Request, res: Response) {
  try {
    const roles = await prisma.role.findMany({
      include: {
        permissions: {
          include: { permission: true }
        }
      }
    });

    return res.json(roles);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar cargos' });
  }
}

export async function createRole(req: Request, res: Response) {
  const { name, description, permissionIds } = req.body;

  try {
    const existing = await prisma.role.findUnique({ where: { name: name.toUpperCase() } });
    if (existing) {
      return res.status(400).json({ error: 'Já existe um cargo com este nome' });
    }

    const role = await prisma.role.create({
      data: {
        name: name.toUpperCase(),
        description
      }
    });

    if (permissionIds && Array.isArray(permissionIds)) {
      for (const pId of permissionIds) {
        await prisma.rolePermission.create({
          data: {
            roleId: role.id,
            permissionId: pId
          }
        });
      }
    }

    const createdWithPerms = await prisma.role.findUnique({
      where: { id: role.id },
      include: {
        permissions: {
          include: { permission: true }
        }
      }
    });

    return res.status(201).json(createdWithPerms);
  } catch (error) {
    console.error('Error creating role:', error);
    return res.status(500).json({ error: 'Erro ao criar cargo' });
  }
}

export async function updateRole(req: Request, res: Response) {
  const { id } = req.params;
  const { name, description, permissionIds } = req.body;

  try {
    const existing = await prisma.role.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Cargo não encontrado' });
    }

    if (existing.name === 'ADMIN') {
      return res.status(400).json({ error: 'O cargo de ADMIN não pode ser modificado' });
    }

    const updated = await prisma.role.update({
      where: { id },
      data: {
        name: name.toUpperCase(),
        description
      }
    });

    if (permissionIds && Array.isArray(permissionIds)) {
      await prisma.rolePermission.deleteMany({
        where: { roleId: id }
      });

      for (const pId of permissionIds) {
        await prisma.rolePermission.create({
          data: {
            roleId: id,
            permissionId: pId
          }
        });
      }
    }

    const updatedWithPerms = await prisma.role.findUnique({
      where: { id },
      include: {
        permissions: {
          include: { permission: true }
        }
      }
    });

    return res.json(updatedWithPerms);
  } catch (error) {
    console.error('Error updating role:', error);
    return res.status(500).json({ error: 'Erro ao atualizar cargo' });
  }
}

export async function getPermissions(req: Request, res: Response) {
  try {
    const permissions = await prisma.permission.findMany({
      orderBy: { name: 'asc' }
    });
    return res.json(permissions);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar permissões' });
  }
}

