import { Response } from 'express';
import { prisma } from '../server.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

// 1. CLIENTES
export async function getCustomers(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Não autorizado' });

  try {
    const isSeller = req.user.role === 'VENDEDOR';
    const where: any = {};

    // Vendedor vê apenas seus próprios clientes
    if (isSeller) {
      where.sellerId = req.user.id;
    }

    const customers = await prisma.customer.findMany({
      where,
      include: {
        seller: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    return res.json(customers);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
}

export async function getCustomerById(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        seller: { select: { name: true } },
        interactions: {
          orderBy: { date: 'desc' }
        },
        orders: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!customer) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    // Validar se o vendedor é dono desse cliente
    if (req.user?.role === 'VENDEDOR' && customer.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    return res.json(customer);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar cliente' });
  }
}

export async function createCustomer(req: AuthenticatedRequest, res: Response) {
  const {
    type, name, tradeName, docNumber, stateRegistration,
    email, phone, whatsapp, address, city, state, zipCode,
    segment, paymentCondition, creditLimit, status, notes
  } = req.body;

  try {
    const sellerId = req.user?.role === 'VENDEDOR' ? req.user.id : req.body.sellerId || req.user?.id;

    // Verificar se já existe CNPJ/CPF cadastrado
    const existing = await prisma.customer.findUnique({
      where: { docNumber }
    });

    if (existing) {
      return res.status(400).json({ error: 'Já existe um cliente cadastrado com este documento' });
    }

    const customer = await prisma.customer.create({
      data: {
        type, name, tradeName, docNumber, stateRegistration,
        email, phone, whatsapp, address, city, state, zipCode,
        segment, sellerId, paymentCondition,
        creditLimit: creditLimit ? parseFloat(creditLimit) : 0,
        status: status || 'PROSPECT',
        notes
      }
    });

    return res.status(201).json(customer);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao cadastrar cliente' });
  }
}

export async function updateCustomer(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const data = req.body;

  try {
    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    if (req.user?.role === 'VENDEDOR' && customer.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Não autorizado a editar este cliente' });
    }

    const updated = await prisma.customer.update({
      where: { id },
      data: {
        ...data,
        creditLimit: data.creditLimit ? parseFloat(data.creditLimit) : undefined
      }
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao atualizar cliente' });
  }
}

// Interações (Histórico do Cliente / Linha do Tempo)
export async function addInteraction(req: AuthenticatedRequest, res: Response) {
  const { id: customerId } = req.params;
  const { type, notes, nextActionDate, nextActionNotes } = req.body;

  try {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });

    if (!customer) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    if (req.user?.role === 'VENDEDOR' && customer.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Não autorizado' });
    }

    const interaction = await prisma.customerInteraction.create({
      data: {
        customerId,
        type,
        notes,
        nextActionDate: nextActionDate ? new Date(nextActionDate) : null,
        nextActionNotes,
        createdById: req.user!.id
      }
    });

    return res.status(201).json(interaction);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao registrar interação' });
  }
}


// 2. LEADS & OPORTUNIDADES (Funil de Vendas)
export async function getLeads(req: AuthenticatedRequest, res: Response) {
  try {
    const isSeller = req.user?.role === 'VENDEDOR';
    const where: any = {};

    if (isSeller) {
      where.sellerId = req.user!.id;
    }

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    return res.json(leads);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar leads' });
  }
}

export async function createLead(req: AuthenticatedRequest, res: Response) {
  const { name, company, phone, email, city, source, interest, notes } = req.body;

  try {
    const sellerId = req.user?.role === 'VENDEDOR' ? req.user.id : req.body.sellerId || req.user?.id;

    const lead = await prisma.lead.create({
      data: {
        name, company, phone, email, city, source, interest, sellerId,
        stage: 'NEW',
        notes
      }
    });

    return res.status(201).json(lead);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao criar lead' });
  }
}

export async function updateLead(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { stage, lostReason, nextAction, notes } = req.body;

  try {
    const lead = await prisma.lead.findUnique({ where: { id } });

    if (!lead) {
      return res.status(404).json({ error: 'Lead não encontrado' });
    }

    if (req.user?.role === 'VENDEDOR' && lead.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Não autorizado' });
    }

    const updated = await prisma.lead.update({
      where: { id },
      data: { stage, lostReason, nextAction, notes }
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao atualizar lead' });
  }
}

// Converter Lead em Cliente
export async function convertLead(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { type, docNumber, tradeName, segment, phone, email, address, city, state, zipCode } = req.body;

  try {
    const lead = await prisma.lead.findUnique({ where: { id } });

    if (!lead) {
      return res.status(404).json({ error: 'Lead não encontrado' });
    }

    // Criar Cliente
    const customer = await prisma.customer.create({
      data: {
        type: type || 'PJ',
        name: lead.name,
        tradeName: tradeName || lead.company,
        docNumber,
        phone: phone || lead.phone,
        email: email || lead.email,
        city: city || lead.city,
        address, state, zipCode, segment: segment || 'RETAIL',
        sellerId: lead.sellerId,
        status: 'ACTIVE',
        notes: `Convertido a partir de lead em ${new Date().toLocaleDateString()}. Original notes: ${lead.notes || ''}`
      }
    });

    // Atualizar Lead como Convertido
    await prisma.lead.update({
      where: { id },
      data: { stage: 'CONVERTED' }
    });

    // Criar uma primeira interação de boas-vindas
    await prisma.customerInteraction.create({
      data: {
        customerId: customer.id,
        type: 'FOLLOWUP',
        notes: `Cliente convertido a partir de lead com sucesso comercial.`,
        createdById: req.user!.id
      }
    });

    return res.status(201).json({ customer, leadStage: 'CONVERTED' });
  } catch (error) {
    console.error('Convert lead error:', error);
    return res.status(500).json({ error: 'Erro ao converter lead em cliente' });
  }
}
