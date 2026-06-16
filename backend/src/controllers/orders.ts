import { Response } from 'express';
import { prisma } from '../server.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

export async function getOrders(req: AuthenticatedRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Não autorizado' });

  try {
    const isSeller = req.user.role === 'VENDEDOR';
    const where: any = {};

    if (isSeller) {
      where.sellerId = req.user.id;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        customer: { select: { id: true, name: true, tradeName: true, status: true, creditLimit: true } },
        seller: { select: { id: true, name: true } },
        items: {
          include: {
            product: { select: { name: true, internalCode: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
}

export async function getOrderById(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        seller: { select: { name: true, email: true } },
        approvedBy: { select: { name: true } },
        items: {
          include: {
            product: true
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    if (req.user?.role === 'VENDEDOR' && order.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Não autorizado a acessar este pedido' });
    }

    return res.json(order);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar detalhe do pedido' });
  }
}

export async function createOrder(req: AuthenticatedRequest, res: Response) {
  const { customerId, paymentMethod, paymentTerm, items, notes, discountAmount } = req.body;

  if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Parâmetros inválidos para criação do pedido' });
  }

  try {
    const sellerId = req.user!.id;

    // 1. Validar Cliente
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    // Pedido com cliente bloqueado não pode ser aprovado diretamente
    const isCustomerBlocked = customer.status === 'BLOCKED';

    // 2. Calcular valores dos itens
    let calculatedTotal = 0;
    const orderItemsToCreate = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        return res.status(404).json({ error: `Produto com ID ${item.productId} não encontrado` });
      }

      const quantity = parseInt(item.quantity);
      const unitPrice = product.salePrice; // Tabela padrão
      const itemDiscount = item.discountAmount ? parseFloat(item.discountAmount) : 0;
      const totalAmount = (unitPrice - itemDiscount) * quantity;

      calculatedTotal += totalAmount;

      orderItemsToCreate.push({
        productId: product.id,
        quantity,
        unitPrice,
        discountAmount: itemDiscount,
        totalAmount
      });
    }

    const discountValue = discountAmount ? parseFloat(discountAmount) : 0;
    const finalTotal = calculatedTotal - discountValue;

    // 3. Regra de aprovação automática ou manual
    // Condições que forçam aprovação manual pelo gerente:
    // - Cliente bloqueado
    // - Desconto total acima de 10% do valor dos itens
    // - O valor do pedido ultrapassa o limite de crédito do cliente
    const discountPercentage = calculatedTotal > 0 ? (discountValue / calculatedTotal) : 0;
    const exceedsCreditLimit = finalTotal > customer.creditLimit;

    let initialStatus = 'APPROVED';
    let approvalReason = null;

    if (isCustomerBlocked) {
      initialStatus = 'AWAITING_APPROVAL';
      approvalReason = 'Cliente com cadastro BLOQUEADO.';
    } else if (discountPercentage > 0.10) {
      initialStatus = 'AWAITING_APPROVAL';
      approvalReason = `Desconto total (${(discountPercentage * 100).toFixed(1)}%) superior ao limite padrão de 10%.`;
    } else if (exceedsCreditLimit) {
      initialStatus = 'AWAITING_APPROVAL';
      approvalReason = `Valor total do pedido (R$ ${finalTotal.toFixed(2)}) excede o limite de crédito do cliente (R$ ${customer.creditLimit.toFixed(2)}).`;
    }

    // 4. Gerar Código Sequencial (PED-000X)
    const count = await prisma.order.count();
    const sequentialCode = `PED-${String(count + 1).padStart(4, '0')}`;

    // 5. Criar Pedido com Transação
    const newOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          code: sequentialCode,
          customerId,
          sellerId,
          paymentMethod,
          paymentTerm,
          status: initialStatus,
          totalAmount: finalTotal,
          discountAmount: discountValue,
          notes,
          approvalReason
        },
        include: {
          customer: true
        }
      });

      // Criar itens do pedido
      for (const orderItem of orderItemsToCreate) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: orderItem.productId,
            quantity: orderItem.quantity,
            unitPrice: orderItem.unitPrice,
            discountAmount: orderItem.discountAmount,
            totalAmount: orderItem.totalAmount
          }
        });
      }

      // Se aprovado automaticamente, gera o contas a receber
      if (initialStatus === 'APPROVED') {
        const dueDate = new Date();
        if (paymentTerm === 'D30') {
          dueDate.setDate(dueDate.getDate() + 30);
        } else if (paymentTerm === 'D15') {
          dueDate.setDate(dueDate.getDate() + 15);
        } else {
          dueDate.setDate(dueDate.getDate() + 7); // Padrão
        }

        await tx.accountsReceivable.create({
          data: {
            customerId,
            orderId: order.id,
            amount: finalTotal,
            dueDate,
            paymentMethod,
            status: 'OPEN'
          }
        });
      }

      return order;
    });

    return res.status(201).json(newOrder);
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({ error: 'Erro ao gerar pedido' });
  }
}

export async function approveOrder(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { status, remarks } = req.body; // status: APPROVED ou REJECTED

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    if (order.status !== 'AWAITING_APPROVAL') {
      return res.status(400).json({ error: 'Este pedido não está aguardando aprovação' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const orderUpdated = await tx.order.update({
        where: { id },
        data: {
          status: status === 'APPROVED' ? 'APPROVED' : 'REJECTED',
          approvedById: req.user!.id,
          approvedAt: new Date(),
          notes: order.notes ? `${order.notes}\n[Aprovação]: ${remarks || 'Aprovado pelo gerente.'}` : `[Aprovação]: ${remarks || 'Aprovado pelo gerente.'}`
        }
      });

      // Se aprovado, gerar contas a receber correspondente
      if (status === 'APPROVED') {
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30); // 30 dias padrão após aprovação

        await tx.accountsReceivable.create({
          data: {
            customerId: order.customerId,
            orderId: order.id,
            amount: order.totalAmount,
            dueDate,
            paymentMethod: order.paymentMethod,
            status: 'OPEN'
          }
        });
      }

      return orderUpdated;
    });

    return res.json(updated);
  } catch (error) {
    console.error('Approve order error:', error);
    return res.status(500).json({ error: 'Erro ao processar aprovação do pedido' });
  }
}

export async function updateOrderStatus(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { status } = req.body; // e.g. IN_PRODUCTION, DELIVERED, CANCELLED

  try {
    const order = await prisma.order.findUnique({ where: { id } });

    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status }
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao atualizar status do pedido' });
  }
}

export async function dispatchOrder(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { driverName, vehiclePlate, deliveryRoute } = req.body;

  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        driverName,
        vehiclePlate,
        deliveryRoute,
        dispatchedAt: new Date(),
        deliveryStatus: 'DISPATCHED',
        status: 'OUT_FOR_DELIVERY' // Sincroniza o status principal do pedido
      }
    });

    return res.json(updated);
  } catch (error) {
    console.error('Dispatch order error:', error);
    return res.status(500).json({ error: 'Erro ao despachar pedido' });
  }
}

export async function updateDeliveryStatus(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { deliveryStatus } = req.body; // PENDING, READY_TO_DISPATCH, DISPATCHED, DELIVERED, RETURNED

  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    let status = order.status;
    if (deliveryStatus === 'DELIVERED') {
      status = 'DELIVERED';
    } else if (deliveryStatus === 'DISPATCHED') {
      status = 'OUT_FOR_DELIVERY';
    } else if (deliveryStatus === 'READY_TO_DISPATCH') {
      status = 'DISPATCH';
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        deliveryStatus,
        status
      }
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update delivery status error:', error);
    return res.status(500).json({ error: 'Erro ao atualizar status de entrega' });
  }
}

