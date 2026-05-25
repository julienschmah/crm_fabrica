import { Request, Response } from 'express';
import { prisma } from '../server.js';

export async function getReceivables(req: Request, res: Response) {
  try {
    const receivables = await prisma.accountsReceivable.findMany({
      include: {
        customer: { select: { name: true, tradeName: true } },
        order: { select: { code: true } }
      },
      orderBy: { dueDate: 'asc' }
    });
    return res.json(receivables);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar contas a receber' });
  }
}

export async function receivePayment(req: Request, res: Response) {
  const { id } = req.params;
  const { interestAmount } = req.body;

  try {
    const receivable = await prisma.accountsReceivable.findUnique({ where: { id } });

    if (!receivable) {
      return res.status(404).json({ error: 'Título financeiro não encontrado' });
    }

    const updated = await prisma.accountsReceivable.update({
      where: { id },
      data: {
        status: 'PAID',
        paidAt: new Date(),
        interestAmount: interestAmount ? parseFloat(interestAmount) : 0
      }
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao registrar liquidação' });
  }
}

export async function getCommissions(req: Request, res: Response) {
  try {
    // Buscar todos os vendedores com seus pedidos faturados / aprovados
    const sellers = await prisma.user.findMany({
      where: { role: { name: 'VENDEDOR' } },
      include: {
        orders: {
          where: { status: { in: ['APPROVED', 'DELIVERED'] } }
        }
      }
    });

    const commissions = sellers.map(seller => {
      const totalSales = seller.orders.reduce((sum, order) => sum + order.totalAmount, 0);
      const commissionRate = 0.05; // 5% de taxa padrão
      const earned = totalSales * commissionRate;

      return {
        sellerId: seller.id,
        sellerName: seller.name,
        totalSales,
        commissionEarned: earned,
        ordersCount: seller.orders.length
      };
    });

    return res.json(commissions);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar comissões dos vendedores' });
  }
}
