import { Response } from 'express';
import { prisma } from '../server.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

export async function getDashboardData(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Não autorizado' });

  const { role, id: userId } = req.user;

  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. DASHBOARD PARA ADMINISTRADORES E GERENTES
    if (role === 'ADMIN' || role === 'GERENTE') {
      // Faturamento Mensal (Pedidos Aprovados/Entregues criados este mês)
      const monthlySales = await prisma.order.aggregate({
        where: {
          status: { in: ['APPROVED', 'IN_PRODUCTION', 'PRODUCTION_DONE', 'DISPATCH', 'OUT_FOR_DELIVERY', 'DELIVERED'] },
          createdAt: { gte: firstDayOfMonth }
        },
        _sum: { totalAmount: true }
      });

      // Contadores de Pedidos
      const pendingApprovalCount = await prisma.order.count({ where: { status: 'AWAITING_APPROVAL' } });
      const inProductionCount = await prisma.order.count({ where: { status: 'IN_PRODUCTION' } });
      const deliveredCount = await prisma.order.count({ where: { status: 'DELIVERED' } });

      // Contadores de Clientes
      const activeCustomersCount = await prisma.customer.count({ where: { status: 'ACTIVE' } });
      const blockedCustomersCount = await prisma.customer.count({ where: { status: 'BLOCKED' } });

      // Estoque Baixo (Itens com estoque abaixo do mínimo)
      const lowStockItems = await prisma.stockItem.findMany({
        where: {
          quantity: { lte: prisma.stockItem.fields.minStock }
        },
        take: 5
      });

      // Desempenho dos Vendedores (Pedidos agrupados por vendedor)
      const sellers = await prisma.user.findMany({
        where: { role: { name: 'VENDEDOR' } },
        include: {
          orders: {
            where: {
              status: { in: ['APPROVED', 'DELIVERED'] },
              createdAt: { gte: firstDayOfMonth }
            }
          }
        }
      });

      const sellerPerformance = sellers.map(seller => {
        const total = seller.orders.reduce((sum, order) => sum + order.totalAmount, 0);
        return {
          id: seller.id,
          name: seller.name,
          salesAmount: total,
          ordersCount: seller.orders.length
        };
      }).sort((a, b) => b.salesAmount - a.salesAmount);

      return res.json({
        type: 'ADMIN_GERENTE',
        metrics: {
          monthlyRevenue: monthlySales._sum.totalAmount || 0,
          pendingApproval: pendingApprovalCount,
          inProduction: inProductionCount,
          delivered: deliveredCount,
          activeCustomers: activeCustomersCount,
          blockedCustomers: blockedCustomersCount,
        },
        lowStockItems,
        sellerPerformance
      });
    }

    // 2. DASHBOARD PARA VENDEDORES
    if (role === 'VENDEDOR') {
      // Minhas Vendas no Mês
      const sellerSales = await prisma.order.aggregate({
        where: {
          sellerId: userId,
          status: { in: ['APPROVED', 'DELIVERED'] },
          createdAt: { gte: firstDayOfMonth }
        },
        _sum: { totalAmount: true }
      });

      // Meus Contadores
      const myCustomersCount = await prisma.customer.count({ where: { sellerId: userId } });
      const myPendingOrdersCount = await prisma.order.count({
        where: {
          sellerId: userId,
          status: { in: ['AWAITING_APPROVAL', 'AWAITING_PAYMENT'] }
        }
      });

      // Comissão Prevista (Simulada em 5% das vendas concluídas/aprovadas)
      const commissionForecast = (sellerSales._sum.totalAmount || 0) * 0.05;

      // Follow-ups do dia (Interações agendadas para hoje ou pendentes)
      const followUps = await prisma.customerInteraction.findMany({
        where: {
          createdById: userId,
          nextActionDate: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            lte: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
          }
        },
        include: {
          customer: { select: { name: true } }
        }
      });

      return res.json({
        type: 'VENDEDOR',
        metrics: {
          myMonthlyRevenue: sellerSales._sum.totalAmount || 0,
          myCustomers: myCustomersCount,
          myPendingOrders: myPendingOrdersCount,
          commissionForecast: commissionForecast,
        },
        followUps: followUps.map(fu => ({
          id: fu.id,
          customerName: fu.customer.name,
          notes: fu.nextActionNotes,
          time: fu.nextActionDate
        }))
      });
    }

    // 3. DASHBOARD PARA PRODUÇÃO E ESTOQUE
    if (role === 'PRODUCAO' || role === 'ESTOQUE') {
      // Pedidos aguardando produção
      const waitingProductionCount = await prisma.productionOrder.count({ where: { status: 'AWAITING' } });
      const inProductionCount = await prisma.productionOrder.count({ where: { status: 'IN_PRODUCTION' } });

      // Alertas de estoque crítico
      const criticalMaterials = await prisma.stockItem.findMany({
        where: {
          type: { in: ['RAW_MATERIAL', 'PACKAGING'] },
          quantity: { lte: prisma.stockItem.fields.minStock }
        }
      });

      // Lotes recentes finalizados
      const recentBatches = await prisma.productionBatch.findMany({
        orderBy: { mfgDate: 'desc' },
        take: 5
      });

      return res.json({
        type: 'PRODUCAO_ESTOQUE',
        metrics: {
          waitingProduction: waitingProductionCount,
          inProduction: inProductionCount,
          criticalMaterialsCount: criticalMaterials.length
        },
        criticalMaterials,
        recentBatches
      });
    }

    // Default
    return res.json({ type: 'DEFAULT', message: 'Nenhum painel específico para este cargo.' });
  } catch (error) {
    console.error('Dashboard error:', error);
    return res.status(500).json({ error: 'Erro ao gerar dados do painel' });
  }
}
