import { Request, Response } from 'express';
import { prisma } from '../server.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

export async function getStockItems(req: Request, res: Response) {
  try {
    const items = await prisma.stockItem.findMany({
      orderBy: { name: 'asc' }
    });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar itens de estoque' });
  }
}

export async function createStockItem(req: Request, res: Response) {
  const { name, type, quantity, unit, minStock, standardValidityDays } = req.body;

  try {
    const item = await prisma.stockItem.create({
      data: {
        name,
        type, // RAW_MATERIAL, PACKAGING, FINISHED_PRODUCT
        quantity: quantity ? parseFloat(quantity) : 0,
        unit,
        minStock: minStock ? parseFloat(minStock) : 10,
        standardValidityDays: standardValidityDays ? parseInt(standardValidityDays) : null
      }
    });

    return res.status(201).json(item);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao criar item de estoque' });
  }
}

export async function addStockMovement(req: AuthenticatedRequest, res: Response) {
  const { stockItemId, quantity, type, reason, notes } = req.body;

  try {
    const item = await prisma.stockItem.findUnique({ where: { id: stockItemId } });

    if (!item) {
      return res.status(404).json({ error: 'Item de estoque não encontrado' });
    }

    const qtyChange = parseFloat(quantity);
    const finalQuantity = item.quantity + qtyChange;

    const movement = await prisma.$transaction(async (tx) => {
      // 1. Atualizar saldo do estoque
      await tx.stockItem.update({
        where: { id: stockItemId },
        data: { quantity: finalQuantity }
      });

      // 2. Registrar movimento de estoque
      const mov = await tx.stockMovement.create({
        data: {
          stockItemId,
          quantity: qtyChange,
          type, // INPUT, OUTPUT, LOSS, ADJUSTMENT
          userId: req.user!.id,
          reason,
          notes
        }
      });

      return mov;
    });

    return res.status(201).json(movement);
  } catch (error) {
    console.error('Movement error:', error);
    return res.status(500).json({ error: 'Erro ao registrar movimentação de estoque' });
  }
}

export async function getStockMovements(req: Request, res: Response) {
  try {
    const movements = await prisma.stockMovement.findMany({
      include: {
        stockItem: true,
        user: { select: { name: true } }
      },
      orderBy: { date: 'desc' }
    });
    return res.json(movements);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar movimentações' });
  }
}
