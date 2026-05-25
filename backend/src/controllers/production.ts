import { Request, Response } from 'express';
import { prisma } from '../server.js';

export async function getProductionOrders(req: Request, res: Response) {
  try {
    const orders = await prisma.productionOrder.findMany({
      include: {
        product: true,
        order: { select: { code: true, customer: { select: { name: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar ordens de produção' });
  }
}

export async function createProductionOrder(req: Request, res: Response) {
  const { productId, quantity, orderId, notes } = req.body;

  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    const count = await prisma.productionOrder.count();
    const code = `OP-${String(count + 1).padStart(4, '0')}`;

    const prodOrder = await prisma.productionOrder.create({
      data: {
        code,
        productId,
        quantity: parseInt(quantity),
        orderId: orderId || null,
        status: 'AWAITING',
        notes
      }
    });

    return res.status(201).json(prodOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao criar ordem de produção' });
  }
}

export async function updateProductionStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status, batchCode, notes } = req.body;

  try {
    const prodOrder = await prisma.productionOrder.findUnique({ where: { id } });

    if (!prodOrder) {
      return res.status(404).json({ error: 'Ordem de produção não encontrada' });
    }

    const updated = await prisma.productionOrder.update({
      where: { id },
      data: {
        status,
        batchCode: batchCode || prodOrder.batchCode,
        notes: notes || prodOrder.notes
      }
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao atualizar status da produção' });
  }
}

// Criar Lotes de Produção Finalizados (Rastreabilidade)
export async function getProductionBatches(req: Request, res: Response) {
  try {
    const batches = await prisma.productionBatch.findMany({
      orderBy: { mfgDate: 'desc' }
    });
    return res.json(batches);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar lotes' });
  }
}

export async function createProductionBatch(req: Request, res: Response) {
  const { batchCode, productName, quantityProduced, losses, mfgDate, expDate, responsibleName, notes } = req.body;

  try {
    const batch = await prisma.productionBatch.create({
      data: {
        batchCode,
        productName,
        quantityProduced: parseInt(quantityProduced),
        losses: losses ? parseInt(losses) : 0,
        mfgDate: mfgDate ? new Date(mfgDate) : new Date(),
        expDate: new Date(expDate),
        responsibleName,
        notes
      }
    });

    return res.status(201).json(batch);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao registrar lote' });
  }
}
