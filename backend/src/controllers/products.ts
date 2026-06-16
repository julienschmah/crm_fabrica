import { Request, Response } from 'express';
import { prisma } from '../server.js';

export async function getProducts(req: Request, res: Response) {
  try {
    const products = await prisma.product.findMany({
      orderBy: { name: 'asc' }
    });
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
}

export async function getProductById(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    return res.json(product);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar produto' });
  }
}

export async function createProduct(req: Request, res: Response) {
  const {
    name, category, flavor, size, packaging, internalCode, barcode,
    saleUnit, qtyPerBox, costPrice, salePrice, targetMargin,
    description, technicalSheet, mainIngredients, standardValidityDays,
    grossWeight, netWeight
  } = req.body;

  try {
    const existing = await prisma.product.findUnique({
      where: { internalCode }
    });

    if (existing) {
      return res.status(400).json({ error: 'Código interno de produto já cadastrado' });
    }

    const product = await prisma.product.create({
      data: {
        name, category, flavor, size, packaging, internalCode, barcode,
        saleUnit,
        qtyPerBox: qtyPerBox ? parseInt(qtyPerBox) : 1,
        costPrice: parseFloat(costPrice),
        salePrice: parseFloat(salePrice),
        targetMargin: targetMargin ? parseFloat(targetMargin) : ((parseFloat(salePrice) - parseFloat(costPrice)) / parseFloat(salePrice)) * 100,
        description, technicalSheet, mainIngredients,
        standardValidityDays: standardValidityDays ? parseInt(standardValidityDays) : 365,
        grossWeight: grossWeight ? parseFloat(grossWeight) : null,
        netWeight: netWeight ? parseFloat(netWeight) : null,
      }
    });

    return res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    return res.status(500).json({ error: 'Erro ao cadastrar produto' });
  }
}

export async function updateProduct(req: Request, res: Response) {
  const { id } = req.params;
  const data = req.body;

  try {
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...data,
        qtyPerBox: data.qtyPerBox ? parseInt(data.qtyPerBox) : undefined,
        costPrice: data.costPrice ? parseFloat(data.costPrice) : undefined,
        salePrice: data.salePrice ? parseFloat(data.salePrice) : undefined,
        targetMargin: data.targetMargin ? parseFloat(data.targetMargin) : undefined,
        standardValidityDays: data.standardValidityDays ? parseInt(data.standardValidityDays) : undefined,
        grossWeight: data.grossWeight ? parseFloat(data.grossWeight) : undefined,
        netWeight: data.netWeight ? parseFloat(data.netWeight) : undefined,
      }
    });

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
}

export async function getRecipe(req: Request, res: Response) {
  const { id } = req.params;
  try {
    const recipe = await prisma.recipeItem.findMany({
      where: { productId: id },
      include: { stockItem: true }
    });
    return res.json(recipe);
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao buscar ficha técnica' });
  }
}

export async function updateRecipe(req: Request, res: Response) {
  const { id } = req.params;
  const { ingredients } = req.body; // array de { stockItemId, quantity, unit }

  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    await prisma.$transaction(async (tx) => {
      // Deletar itens antigos
      await tx.recipeItem.deleteMany({
        where: { productId: id }
      });

      // Inserir novos itens
      if (Array.isArray(ingredients) && ingredients.length > 0) {
        await tx.recipeItem.createMany({
          data: ingredients.map((item: any) => ({
            productId: id,
            stockItemId: item.stockItemId,
            quantity: parseFloat(item.quantity),
            unit: item.unit
          }))
        });
      }
    });

    const updatedRecipe = await prisma.recipeItem.findMany({
      where: { productId: id },
      include: { stockItem: true }
    });

    return res.json(updatedRecipe);
  } catch (error) {
    console.error('Update recipe error:', error);
    return res.status(500).json({ error: 'Erro ao atualizar ficha técnica' });
  }
}

