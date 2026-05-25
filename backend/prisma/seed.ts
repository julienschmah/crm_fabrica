import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando semeação do banco de dados (seeding)...');

  // 1. Limpar banco de dados existente
  await prisma.auditLog.deleteMany();
  await prisma.accountsReceivable.deleteMany();
  await prisma.productionBatch.deleteMany();
  await prisma.productionOrder.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.stockItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.customerInteraction.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.product.deleteMany();

  console.log('Banco de dados limpo com sucesso.');

  // 2. Criar Cargos (Roles)
  const roleAdmin = await prisma.role.create({
    data: { name: 'ADMIN', description: 'Administrador Geral - Acesso Total' },
  });
  const roleGerente = await prisma.role.create({
    data: { name: 'GERENTE', description: 'Gerente Comercial - Acesso a Vendas, Equipe e Descontos' },
  });
  const roleVendedor = await prisma.role.create({
    data: { name: 'VENDEDOR', description: 'Vendedor / Representante Comercial' },
  });
  const roleProducao = await prisma.role.create({
    data: { name: 'PRODUCAO', description: 'Equipe de Produção da Fábrica' },
  });
  const roleEstoque = await prisma.role.create({
    data: { name: 'ESTOQUE', description: 'Responsável pelo Almoxarifado e Estoque' },
  });
  const roleFinanceiro = await prisma.role.create({
    data: { name: 'FINANCEIRO', description: 'Responsável pelas Finanças e Comissões' },
  });
  const roleLogistica = await prisma.role.create({
    data: { name: 'LOGISTICA', description: 'Responsável pela Logística e Expedição' },
  });

  console.log('Cargos criados com sucesso.');

  // 3. Criar Permissões (Permissions)
  const permissionsList = [
    { name: 'users.view', module: 'users', action: 'view', description: 'Visualizar usuários' },
    { name: 'users.create', module: 'users', action: 'create', description: 'Criar usuários' },
    { name: 'users.update', module: 'users', action: 'update', description: 'Editar usuários' },
    { name: 'users.delete', module: 'users', action: 'delete', description: 'Excluir/Inativar usuários' },
    { name: 'customers.view', module: 'customers', action: 'view', description: 'Visualizar clientes' },
    { name: 'customers.create', module: 'customers', action: 'create', description: 'Cadastrar clientes' },
    { name: 'customers.update', module: 'customers', action: 'update', description: 'Editar clientes' },
    { name: 'customers.export', module: 'customers', action: 'export', description: 'Exportar dados de clientes' },
    { name: 'leads.view', module: 'leads', action: 'view', description: 'Visualizar leads' },
    { name: 'leads.create', module: 'leads', action: 'create', description: 'Criar leads' },
    { name: 'leads.update', module: 'leads', action: 'update', description: 'Editar/Avançar leads' },
    { name: 'orders.view', module: 'orders', action: 'view', description: 'Visualizar pedidos' },
    { name: 'orders.create', module: 'orders', action: 'create', description: 'Criar novos pedidos' },
    { name: 'orders.update', module: 'orders', action: 'update', description: 'Editar pedidos' },
    { name: 'orders.approve', module: 'orders', action: 'approve', description: 'Aprovar descontos/crédito em pedidos' },
    { name: 'orders.cancel', module: 'orders', action: 'cancel', description: 'Cancelar pedidos' },
    { name: 'products.view', module: 'products', action: 'view', description: 'Visualizar produtos' },
    { name: 'products.create', module: 'products', action: 'create', description: 'Cadastrar novos produtos' },
    { name: 'products.update', module: 'products', action: 'update', description: 'Editar produtos' },
    { name: 'stock.view', module: 'stock', action: 'view', description: 'Visualizar estoque' },
    { name: 'stock.adjust', module: 'stock', action: 'adjust', description: 'Ajustar níveis de estoque' },
    { name: 'production.view', module: 'production', action: 'view', description: 'Visualizar ordens de produção' },
    { name: 'production.create', module: 'production', action: 'create', description: 'Criar ordens de produção' },
    { name: 'production.update', module: 'production', action: 'update', description: 'Atualizar etapas e finalizar lotes' },
    { name: 'financial.view', module: 'financial', action: 'view', description: 'Visualizar financeiro' },
    { name: 'financial.update', module: 'financial', action: 'update', description: 'Registrar pagamentos e comissões' },
    { name: 'reports.view', module: 'reports', action: 'view', description: 'Visualizar relatórios gerenciais' },
    { name: 'settings.update', module: 'settings', action: 'update', description: 'Editar configurações gerais do sistema' },
  ];

  const dbPermissions: { [key: string]: string } = {};

  for (const perm of permissionsList) {
    const createdPerm = await prisma.permission.create({ data: perm });
    dbPermissions[perm.name] = createdPerm.id;
  }

  console.log('Permissões criadas com sucesso.');

  // 4. Vincular Permissões aos Cargos
  const associatePermissions = async (roleId: string, permNames: string[]) => {
    for (const name of permNames) {
      if (dbPermissions[name]) {
        await prisma.rolePermission.create({
          data: {
            roleId,
            permissionId: dbPermissions[name],
          },
        });
      }
    }
  };

  // ADMIN: Todas as permissões
  await associatePermissions(roleAdmin.id, permissionsList.map(p => p.name));

  // GERENTE: Vendas total, clientes total, aprovações, produtos, relatórios comerciais
  await associatePermissions(roleGerente.id, [
    'customers.view', 'customers.create', 'customers.update', 'customers.export',
    'leads.view', 'leads.create', 'leads.update',
    'orders.view', 'orders.create', 'orders.update', 'orders.approve', 'orders.cancel',
    'products.view', 'stock.view', 'production.view', 'reports.view'
  ]);

  // VENDEDOR: Seus clientes, seus leads, seus pedidos, visualização de produtos
  await associatePermissions(roleVendedor.id, [
    'customers.view', 'customers.create', 'customers.update',
    'leads.view', 'leads.create', 'leads.update',
    'orders.view', 'orders.create', 'orders.update',
    'products.view'
  ]);

  // PRODUCAO: Ordens de produção, lotes, ver ingredientes no estoque
  await associatePermissions(roleProducao.id, [
    'products.view', 'stock.view',
    'production.view', 'production.update'
  ]);

  // ESTOQUE: Controle total do estoque e movimentações
  await associatePermissions(roleEstoque.id, [
    'products.view', 'stock.view', 'stock.adjust',
    'production.view'
  ]);

  // FINANCEIRO: Financeiro, contas a receber, faturamento, comissões
  await associatePermissions(roleFinanceiro.id, [
    'customers.view', 'orders.view', 'products.view',
    'financial.view', 'financial.update', 'reports.view'
  ]);

  // LOGISTICA: Entregas, romaneio, separação
  await associatePermissions(roleLogistica.id, [
    'customers.view', 'orders.view', 'products.view',
    'production.view'
  ]);

  console.log('Mapeamento de cargos e permissões finalizado.');

  // 5. Criar Usuários Fictícios (Senha padronizada: "molho123")
  const passwordHash = await bcrypt.hash('molho123', 10);

  const userAdmin = await prisma.user.create({
    data: { name: 'Julien Administrador', email: 'admin@molho.com', password: passwordHash, roleId: roleAdmin.id, status: 'ACTIVE' }
  });
  const userGerente = await prisma.user.create({
    data: { name: 'Mariana Santos', email: 'gerente@molho.com', password: passwordHash, roleId: roleGerente.id, status: 'ACTIVE' }
  });
  const userVendedor = await prisma.user.create({
    data: { name: 'Carlos Vendedor', email: 'vendedor@molho.com', password: passwordHash, roleId: roleVendedor.id, status: 'ACTIVE' }
  });
  const userProducao = await prisma.user.create({
    data: { name: 'Roberto Chefe', email: 'producao@molho.com', password: passwordHash, roleId: roleProducao.id, status: 'ACTIVE' }
  });
  const userEstoque = await prisma.user.create({
    data: { name: 'Alvaro Almoxarife', email: 'estoque@molho.com', password: passwordHash, roleId: roleEstoque.id, status: 'ACTIVE' }
  });
  const userFinanceiro = await prisma.user.create({
    data: { name: 'Renata Caixa', email: 'financeiro@molho.com', password: passwordHash, roleId: roleFinanceiro.id, status: 'ACTIVE' }
  });
  const userLogistica = await prisma.user.create({
    data: { name: 'Marcos Logística', email: 'logistica@molho.com', password: passwordHash, roleId: roleLogistica.id, status: 'ACTIVE' }
  });

  console.log('Usuários padrão criados.');

  // 6. Criar Produtos (Molhos da fábrica)
  const productsData = [
    { name: 'Molho de Pimenta Extra Forte', category: 'HOT_SAUCE', flavor: 'Pimenta Habanero', size: '150ML', packaging: 'GLASS', internalCode: 'MOL-PIM-150', salePrice: 14.90, costPrice: 4.50, targetMargin: 69.0, description: 'Molho de pimenta artesanal extra forte feito com pimentas habanero selecionadas.', standardValidityDays: 360, qtyPerBox: 12 },
    { name: 'Molho de Pimenta Suave', category: 'HOT_SAUCE', flavor: 'Pimenta Dedo de Moça', size: '150ML', packaging: 'GLASS', internalCode: 'MOL-PIM-150-S', salePrice: 10.90, costPrice: 3.20, targetMargin: 70.0, description: 'Molho suave de pimenta dedo de moça, ideal para o dia a dia.', standardValidityDays: 360, qtyPerBox: 12 },
    { name: 'Molho Barbecue Original', category: 'BARBECUE', flavor: 'Fumê Defumado', size: '250ML', packaging: 'PET', internalCode: 'MOL-BAR-250', salePrice: 16.50, costPrice: 5.10, targetMargin: 69.0, description: 'Molho barbecue encorpado com sabor defumado tradicional norte-americano.', standardValidityDays: 180, qtyPerBox: 12 },
    { name: 'Molho Barbecue Premium de Cerveja', category: 'PREMIUM', flavor: 'Cerveja Stout', size: '250ML', packaging: 'GLASS', internalCode: 'MOL-BAR-啤酒', salePrice: 22.90, costPrice: 7.50, targetMargin: 67.0, description: 'Molho barbecue gourmet reduzido com cerveja preta artesanal tipo Stout.', standardValidityDays: 180, qtyPerBox: 12 },
    { name: 'Molho Cremoso de Alho', category: 'GARLIC', flavor: 'Alho e Ervas', size: '250ML', packaging: 'PET', internalCode: 'MOL-ALH-250', salePrice: 12.50, costPrice: 3.80, targetMargin: 69.0, description: 'Maionese cremosa temperada com alho assado e ervas finas.', standardValidityDays: 90, qtyPerBox: 12 },
    { name: 'Ketchup Premium Rústico', category: 'KETCHUP', flavor: 'Tomate e Especiarias', size: '500ML', packaging: 'PET', internalCode: 'MOL-KET-500', salePrice: 15.90, costPrice: 4.80, targetMargin: 69.0, description: 'Ketchup com pedaços rústicos de tomate e toque leve de canela e cravo.', standardValidityDays: 240, qtyPerBox: 6 },
    { name: 'Mostarda Escura Stout', category: 'MUSTARD', flavor: 'Mostarda Forte', size: '250ML', packaging: 'GLASS', internalCode: 'MOL-MOS-250', salePrice: 17.80, costPrice: 5.60, targetMargin: 68.0, description: 'Mostarda escura fabricada com grãos selecionados e vinagre balsâmico.', standardValidityDays: 240, qtyPerBox: 12 },
    { name: 'Molho de Pimenta Industrial', category: 'FOOD_SERVICE', flavor: 'Pimenta de Cheiro', size: 'GALLON', packaging: 'GALLON', internalCode: 'MOL-PIM-GALON', salePrice: 79.90, costPrice: 24.50, targetMargin: 69.0, description: 'Galão de 5 litros de molho de pimenta vermelha, ideal para restaurantes e cozinhas industriais.', standardValidityDays: 360, qtyPerBox: 1 }
  ];

  const dbProducts = [];
  for (const prod of productsData) {
    const createdProd = await prisma.product.create({ data: prod });
    dbProducts.push(createdProd);
  }

  console.log('Produtos criados com sucesso.');

  // 7. Criar Clientes (Customers)
  const customersData = [
    { name: 'Supermercado São Lucas Ltda', tradeName: 'Supermercado São Lucas', type: 'PJ', docNumber: '12.345.678/0001-90', email: 'compras@saolucas.com.br', phone: '(11) 4567-8910', whatsapp: '(11) 98765-4321', address: 'Av. Paulista, 1000 - Bela Vista', city: 'São Paulo', state: 'SP', zipCode: '01310-100', segment: 'DISTRIBUTOR', sellerId: userVendedor.id, paymentCondition: '30 dias', creditLimit: 5000.00, status: 'ACTIVE', notes: 'Cliente prioritário de atacado. Entrega às terças-feiras de manhã.' },
    { name: 'Restaurante Pampa & Brasa', tradeName: 'Pampa & Brasa Churrascaria', type: 'PJ', docNumber: '98.765.432/0001-10', email: 'financeiro@pampa.com.br', phone: '(11) 2233-4455', whatsapp: '(11) 97777-6666', address: 'Rua das Figueiras, 450 - Jardim', city: 'Santo André', state: 'SP', zipCode: '09080-300', segment: 'RESTAURANT', sellerId: userVendedor.id, paymentCondition: 'À Vista', creditLimit: 1500.00, status: 'ACTIVE', notes: 'Compra galões de barbecue e molho de alho regularmente.' },
    { name: 'Distribuidora de Alimentos Sabor do Sul', tradeName: 'Sabor do Sul Distribuidora', type: 'PJ', docNumber: '44.555.666/0001-22', email: 'contato@sabordosul.com', phone: '(51) 3211-5500', whatsapp: '(51) 95555-4433', address: 'Av. Ipiranga, 3000 - Partenon', city: 'Porto Alegre', state: 'RS', zipCode: '90160-090', segment: 'DISTRIBUTOR', sellerId: userVendedor.id, paymentCondition: '30/60 dias', creditLimit: 25000.00, status: 'ACTIVE', notes: 'Grande distribuidor regional. Sempre tentar vender paletes fechados.' },
    { name: 'Hamburgueria do Chef Joe', tradeName: 'Chef Joe Burgers', type: 'PJ', docNumber: '11.222.333/0001-44', email: 'joe@chefjoe.com', phone: '(11) 3344-5566', whatsapp: '(11) 91111-2222', address: 'Rua Augusta, 120 - Consolação', city: 'São Paulo', state: 'SP', zipCode: '01305-000', segment: 'SNACKBAR', sellerId: userVendedor.id, paymentCondition: 'À Vista', creditLimit: 2000.00, status: 'PROSPECT', notes: 'Lead qualificado que acaba de assinar a primeira compra teste.' },
    { name: 'Julio Cesar de Oliveira', tradeName: 'Mercadinho do Julio', type: 'PF', docNumber: '123.456.789-00', email: 'julio@gmail.com', phone: '(11) 99999-8888', whatsapp: '(11) 99999-8888', address: 'Rua do Bosque, 12 - Centro', city: 'Campinas', state: 'SP', zipCode: '13010-000', segment: 'MARKET', sellerId: userVendedor.id, paymentCondition: 'À Vista', creditLimit: 800.00, status: 'BLOCKED', notes: 'Cliente com histórico de atrasos de faturas. Bloqueado para vendas faturadas no boleto.' }
  ];

  const dbCustomers = [];
  for (const cust of customersData) {
    const createdCust = await prisma.customer.create({ data: cust });
    dbCustomers.push(createdCust);
  }

  console.log('Clientes criados.');

  // 8. Criar Leads e Funil Comercial
  const leadsData = [
    { name: 'Roberto da Lanchonete Central', company: 'Burgers & Cia', phone: '(19) 98888-2233', email: 'centralburgers@outlook.com', city: 'Limeira', source: 'INSTAGRAM', interest: 'FOODSERVICE', sellerId: userVendedor.id, stage: 'NEW', notes: 'Entrou em contato perguntando se fazemos embalagens customizadas ou galões.' },
    { name: 'Paula Silva - Compras', company: 'Grupo Pão de Mel Supermercados', phone: '(21) 3333-5566', email: 'paula.compras@paodemel.com.br', city: 'Rio de Janeiro', source: 'WEBSITE', interest: 'WHOLESALE', sellerId: userVendedor.id, stage: 'TABLE_SENT', nextAction: 'Ligar para confirmar recebimento da tabela e feedbacks das amostras enviadas.', notes: 'Enviamos amostras de Molho de Pimenta Extra Forte e Barbecue Stout.' },
    { name: 'Fernando Lima', company: 'Distribuidora Sabor Global', phone: '(31) 97766-5544', email: 'fernando@saborglobal.com', city: 'Belo Horizonte', source: 'REPRESENTATIVE', interest: 'DISTRIBUTION', sellerId: userVendedor.id, stage: 'NEGOTIATION', nextAction: 'Reunião via Google Meet na quarta-feira para acertar tabelas de volume.', notes: 'Interessado em revender toda a linha premium no estado de MG.' },
    { name: 'Beatriz Costa', company: 'Restaurante Tempero Baiano', phone: '(71) 3322-1100', email: 'beatriz@temperobaiano.com.br', city: 'Salvador', source: 'PAID_TRAFFIC', interest: 'FOODSERVICE', sellerId: userVendedor.id, stage: 'LOST', lostReason: 'Preço do frete para o Nordeste inviabilizou a compra.', notes: 'Gostou dos molhos, mas o volume mínimo de frete grátis era muito alto.' }
  ];

  for (const ld of leadsData) {
    await prisma.lead.create({ data: ld });
  }

  console.log('Leads criados com sucesso.');

  // 9. Criar Interações com Clientes (CustomerTimeline)
  await prisma.customerInteraction.create({
    data: {
      customerId: dbCustomers[0].id,
      type: 'CALL',
      notes: 'Ligação para apresentar nova linha de ketchup premium. Cliente interessado, solicitou envio de cotação com desconto para 5 caixas.',
      nextActionDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // daqui a 2 dias
      nextActionNotes: 'Enviar proposta comercial formal por email e formalizar o pedido.',
      createdById: userVendedor.id
    }
  });

  await prisma.customerInteraction.create({
    data: {
      customerId: dbCustomers[0].id,
      type: 'VISIT',
      notes: 'Visita presencial no estabelecimento. Apresentamos amostras físicas dos molhos gourmet. Reunião muito produtiva com o gerente de compras Paula.',
      createdById: userVendedor.id
    }
  });

  await prisma.customerInteraction.create({
    data: {
      customerId: dbCustomers[1].id,
      type: 'WHATSAPP',
      notes: 'Mensagem enviada com link da fatura a receber. Cliente respondeu informando que o agendamento de pagamento está feito para amanhã.',
      createdById: userVendedor.id
    }
  });

  console.log('Histórico de relacionamento e interações semeados.');

  // 10. Controle de Estoque (Matéria-prima e embalagens)
  const stockItemsData = [
    { name: 'Pimenta Habanero Fresca', type: 'RAW_MATERIAL', quantity: 150.0, unit: 'KG', minStock: 30.0 },
    { name: 'Tomate Italiano Maduro', type: 'RAW_MATERIAL', quantity: 450.0, unit: 'KG', minStock: 100.0 },
    { name: 'Alho Triturado Conserva', type: 'RAW_MATERIAL', quantity: 80.0, unit: 'KG', minStock: 20.0 },
    { name: 'Vinagre de Álcool', type: 'RAW_MATERIAL', quantity: 300.0, unit: 'L', minStock: 50.0 },
    { name: 'Frasco de Vidro 150ml (Pimenta)', type: 'PACKAGING', quantity: 1200.0, unit: 'UNIT', minStock: 300.0 },
    { name: 'Frasco de PET 250ml (Barbecue)', type: 'PACKAGING', quantity: 800.0, unit: 'UNIT', minStock: 200.0 },
    { name: 'Tampas Pretas de Rosca', type: 'PACKAGING', quantity: 2000.0, unit: 'UNIT', minStock: 500.0 },
    { name: 'Rótulo Pimenta Extra Forte 150ml', type: 'PACKAGING', quantity: 1500.0, unit: 'UNIT', minStock: 500.0 },
    { name: 'Caixas de Papelão (Capacidade 12 unid)', type: 'PACKAGING', quantity: 250.0, unit: 'UNIT', minStock: 50.0 }
  ];

  const dbStockItems = [];
  for (const stItem of stockItemsData) {
    const createdStItem = await prisma.stockItem.create({ data: stItem });
    dbStockItems.push(createdStItem);
  }

  // Lançar algumas movimentações de estoque
  await prisma.stockMovement.create({
    data: { stockItemId: dbStockItems[0].id, quantity: 200.0, type: 'INPUT', userId: userEstoque.id, reason: 'COMPRA', notes: 'Compra recebida do Fornecedor Agro SP, NF 44321.' }
  });
  await prisma.stockMovement.create({
    data: { stockItemId: dbStockItems[0].id, quantity: -50.0, type: 'PRODUCTION', userId: userEstoque.id, reason: 'PERDA_FABRICACAO', notes: 'Consumido na Ordem de Produção OP-0001.' }
  });
  await prisma.stockMovement.create({
    data: { stockItemId: dbStockItems[4].id, quantity: 1000.0, type: 'INPUT', userId: userEstoque.id, reason: 'COMPRA', notes: 'Compra de potes de vidro, NF 8872.' }
  });

  console.log('Estoque inicial e movimentações cadastrados.');

  // 11. Criar Pedidos de Venda (Orders)
  // Pedido 1: Concluído e faturado
  const order1 = await prisma.order.create({
    data: {
      code: 'PED-0001',
      customerId: dbCustomers[0].id,
      sellerId: userVendedor.id,
      paymentMethod: 'BOLETO',
      paymentTerm: 'D30',
      status: 'DELIVERED',
      totalAmount: 310.80,
      discountAmount: 10.00,
      deliveryDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // entregue há 3 dias
      notes: 'Favor entregar no almoxarifado de recebimento nos fundos.'
    }
  });

  await prisma.orderItem.create({
    data: { orderId: order1.id, productId: dbProducts[0].id, quantity: 12, unitPrice: 14.90, totalAmount: 178.80 } // 1 caixa pimenta forte
  });
  await prisma.orderItem.create({
    data: { orderId: order1.id, productId: dbProducts[2].id, quantity: 8, unitPrice: 16.50, totalAmount: 132.00 } // 8 barbecue
  });

  // Pedido 2: Em análise de desconto (Gerente precisa aprovar)
  const order2 = await prisma.order.create({
    data: {
      code: 'PED-0002',
      customerId: dbCustomers[2].id,
      sellerId: userVendedor.id,
      paymentMethod: 'BOLETO',
      paymentTerm: 'D30_60',
      status: 'AWAITING_APPROVAL',
      totalAmount: 1650.00,
      discountAmount: 200.00, // desconto alto (acima de 10%)
      notes: 'Cliente de grande volume solicitou desconto extra de R$ 200 no boleto para fechar 100 frascos de Barbecue.'
    }
  });

  await prisma.orderItem.create({
    data: { orderId: order2.id, productId: dbProducts[2].id, quantity: 100, unitPrice: 16.50, totalAmount: 1650.00 }
  });

  // Pedido 3: Aprovado, Aguardando produção
  const order3 = await prisma.order.create({
    data: {
      code: 'PED-0003',
      customerId: dbCustomers[1].id,
      sellerId: userVendedor.id,
      paymentMethod: 'PIX',
      paymentTerm: 'A_VISTA',
      status: 'IN_PRODUCTION',
      totalAmount: 159.00,
      discountAmount: 0.00,
      notes: 'Urgente para o final de semana da churrascaria.'
    }
  });

  await prisma.orderItem.create({
    data: { orderId: order3.id, productId: dbProducts[7].id, quantity: 2, unitPrice: 79.90, totalAmount: 159.80 } // 2 Galões
  });

  console.log('Pedidos de venda simulados.');

  // 12. Ordens de Produção (ProductionOrders)
  await prisma.productionOrder.create({
    data: {
      code: 'OP-0001',
      productId: dbProducts[0].id,
      quantity: 500, // produzir 500 unidades de pimenta extra forte
      orderId: order3.id,
      status: 'IN_PRODUCTION',
      batchCode: 'LOTE-2026-PIM-01',
      notes: 'Ordem disparada automaticamente por estoque zerado de galões/produtos finalizados de pimenta.'
    }
  });

  await prisma.productionOrder.create({
    data: {
      code: 'OP-0002',
      productId: dbProducts[2].id,
      quantity: 1000,
      status: 'AWAITING',
      notes: 'Produção preventiva para atender demanda mensal projetada.'
    }
  });

  // Lote de Produção Finalizado
  await prisma.productionBatch.create({
    data: {
      batchCode: 'LOTE-2026-BAR-12',
      productName: 'Molho Barbecue Original',
      quantityProduced: 980,
      losses: 20,
      mfgDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      expDate: new Date(Date.now() + 175 * 24 * 60 * 60 * 1000),
      responsibleName: 'Roberto Chefe',
      notes: 'Envase e rotulagem perfeitos. Perdas de 20 unidades devido a ajuste na máquina de envase.'
    }
  });

  console.log('Ordens de produção e lotes semeados.');

  // 13. Contas a Receber (Financeiro)
  // Conta liquidada
  await prisma.accountsReceivable.create({
    data: {
      customerId: dbCustomers[0].id,
      orderId: order1.id,
      amount: 300.80,
      dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      paymentMethod: 'BOLETO',
      status: 'PAID',
      paidAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
    }
  });

  // Conta vencida (Inadimplente)
  await prisma.accountsReceivable.create({
    data: {
      customerId: dbCustomers[4].id, // Julio Cesar de Oliveira (bloqueado)
      amount: 550.00,
      dueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // vencida há 15 dias
      paymentMethod: 'BOLETO',
      status: 'OVERDUE',
      notes: 'Boleto de compra teste do mercadinho. Julio não atende chamadas.'
    }
  });

  // Conta em aberto futura
  await prisma.accountsReceivable.create({
    data: {
      customerId: dbCustomers[2].id,
      orderId: order2.id,
      amount: 1450.00,
      dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // vencimento em 20 dias
      paymentMethod: 'BOLETO',
      status: 'OPEN'
    }
  });

  console.log('Contas a receber financeiras semeadas.');

  // 14. Logs de Auditoria Fictícios
  await prisma.auditLog.create({
    data: {
      userId: userAdmin.id,
      module: 'products',
      action: 'create',
      affectedRecordId: dbProducts[0].id,
      newData: JSON.stringify(dbProducts[0])
    }
  });

  await prisma.auditLog.create({
    data: {
      userId: userGerente.id,
      module: 'orders',
      action: 'approve',
      affectedRecordId: order1.id,
      newData: 'Aprovação de pedido faturado para cliente de atacado.'
    }
  });

  console.log('Logs de auditoria iniciais registrados.');
  console.log('Seeding concluído com sucesso total!');
}

main()
  .catch((e) => {
    console.error('Erro durante o seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
