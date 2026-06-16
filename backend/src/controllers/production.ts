import { Request, Response } from 'express';
import { prisma } from '../server.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';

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
      include: { qualityCheck: true },
      orderBy: { mfgDate: 'desc' }
    });
    return res.json(batches);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar lotes' });
  }
}

export async function createProductionBatch(req: AuthenticatedRequest, res: Response) {
  const { batchCode, productName, productId, quantityProduced, losses, mfgDate, expDate, responsibleName, notes } = req.body;

  try {
    const qty = parseInt(quantityProduced) || 0;
    const lossQty = losses ? parseInt(losses) : 0;
    const totalQty = qty + lossQty;

    // Tentar achar o produto por id ou por nome
    let product = null;
    if (productId) {
      product = await prisma.product.findUnique({ where: { id: productId } });
    } else if (productName) {
      product = await prisma.product.findFirst({ where: { name: productName } });
    }

    const batch = await prisma.$transaction(async (tx) => {
      // 1. Criar o lote de produção
      const createdBatch = await tx.productionBatch.create({
        data: {
          batchCode,
          productName: product ? product.name : productName,
          quantityProduced: qty,
          losses: lossQty,
          mfgDate: mfgDate ? new Date(mfgDate) : new Date(),
          expDate: new Date(expDate),
          responsibleName,
          notes
        }
      });

      // 2. Se o produto existe, buscar sua ficha técnica (BOM) e dar baixa no estoque
      if (product) {
        const recipeItems = await tx.recipeItem.findMany({
          where: { productId: product.id }
        });

        for (const recipeItem of recipeItems) {
          const qtyToDeduct = recipeItem.quantity * totalQty;

          // Buscar item de estoque
          const stockItem = await tx.stockItem.findUnique({
            where: { id: recipeItem.stockItemId }
          });

          if (stockItem) {
            // Atualizar quantidade do estoque
            await tx.stockItem.update({
              where: { id: stockItem.id },
              data: {
                quantity: {
                  decrement: qtyToDeduct
                }
              }
            });

            // Criar movimentação de estoque de tipo PRODUCTION (saída)
            await tx.stockMovement.create({
              data: {
                stockItemId: stockItem.id,
                quantity: -qtyToDeduct, // valor negativo representando saída
                type: 'PRODUCTION',
                userId: req.user!.id,
                reason: `Consumo na fabricação do lote ${batchCode}`,
                notes: `Produto: ${product.name}, Qtde Produzida: ${qty}, Perda: ${lossQty}`
              }
            });
          }
        }
      }

      return createdBatch;
    });

    return res.status(201).json(batch);
  } catch (error) {
    console.error('Create production batch error:', error);
    return res.status(500).json({ error: 'Erro ao registrar lote e dar baixa no estoque' });
  }
}

export async function getQualityCheck(req: Request, res: Response) {
  const { batchId } = req.params;
  try {
    const check = await prisma.qualityCheck.findUnique({
      where: { batchId }
    });
    return res.json(check);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar laudo de qualidade' });
  }
}

export async function createQualityCheck(req: Request, res: Response) {
  const { batchId } = req.params;
  const { phLevel, brixLevel, fillingTemp, vacuumPassed, status, analystName, notes } = req.body;

  try {
    const batch = await prisma.productionBatch.findUnique({ where: { id: batchId } });
    if (!batch) {
      return res.status(404).json({ error: 'Lote de produção não encontrado' });
    }

    const check = await prisma.qualityCheck.upsert({
      where: { batchId },
      update: {
        phLevel: parseFloat(phLevel),
        brixLevel: brixLevel ? parseFloat(brixLevel) : null,
        fillingTemp: fillingTemp ? parseFloat(fillingTemp) : null,
        vacuumPassed: vacuumPassed === true || vacuumPassed === 'true',
        status, // APPROVED, REJECTED
        analystName,
        notes
      },
      create: {
        batchId,
        phLevel: parseFloat(phLevel),
        brixLevel: brixLevel ? parseFloat(brixLevel) : null,
        fillingTemp: fillingTemp ? parseFloat(fillingTemp) : null,
        vacuumPassed: vacuumPassed === true || vacuumPassed === 'true',
        status,
        analystName,
        notes
      }
    });

    return res.status(201).json(check);
  } catch (error) {
    console.error('QC error:', error);
    return res.status(500).json({ error: 'Erro ao registrar laudo de controle de qualidade' });
  }
}

