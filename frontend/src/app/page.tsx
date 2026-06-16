'use client';

import React, { useState, useEffect } from 'react';
import { 
  Flame, Users, DollarSign, Package, ShoppingBag, 
  Settings, ClipboardList, LogOut, Check, X, AlertTriangle, 
  Plus, Search, TrendingUp, Calendar, MapPin, Tag, Briefcase, 
  Trash2, UserPlus, FileText, ArrowRight, Activity, Filter, Eye, Shield, Bell
} from 'lucide-react';

const API_BASE = 'http://localhost:4500/api';

export default function Home() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  // Autenticação
  const [user, setUser] = useState<any>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  // Navegação
  const [activeTab, setActiveTab] = useState('dashboard');
  const [subTab, setSubTab] = useState(''); // Usado para comercial (leads, clientes, pedidos)
  const [adminSubTab, setAdminSubTab] = useState('usuarios'); // Usado para admin (usuarios, cargos)
  
  // Dados do Sistema
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [productionOrders, setProductionOrders] = useState<any[]>([]);
  const [productionBatches, setProductionBatches] = useState<any[]>([]);
  const [receivables, setReceivables] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<any[]>([]);
  const [systemRoles, setSystemRoles] = useState<any[]>([]);

  // Filtros e Selecionados
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Carrinho de Pedidos
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [orderDiscount, setOrderDiscount] = useState('0');
  const [orderPaymentMethod, setOrderPaymentMethod] = useState('BOLETO');
  const [orderPaymentTerm, setOrderPaymentTerm] = useState('D30');
  const [selectedOrderCustomerId, setSelectedOrderCustomerId] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderStatusMsg, setOrderStatusMsg] = useState({ type: '', text: '' });

  // Formulários
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustData, setNewCustData] = useState({
    type: 'PJ', name: '', tradeName: '', docNumber: '', email: '', phone: '', whatsapp: '',
    address: '', city: '', state: '', zipCode: '', segment: 'RETAIL', creditLimit: '2000', notes: ''
  });

  const [showAddLead, setShowAddLead] = useState(false);
  const [newLeadData, setNewLeadData] = useState({
    name: '', company: '', phone: '', email: '', city: '', source: 'INSTAGRAM', interest: 'FOODSERVICE', notes: ''
  });

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdData, setNewProdData] = useState({
    name: '', category: 'HOT_SAUCE', flavor: '', size: '150ML', packaging: 'GLASS',
    internalCode: '', salePrice: '', costPrice: '', description: '', standardValidityDays: '360'
  });

  const [showAddStockMovement, setShowAddStockMovement] = useState(false);
  const [newMovementData, setNewMovementData] = useState({
    stockItemId: '', quantity: '', type: 'INPUT', reason: 'COMPRA', notes: ''
  });

  const [showAddProductionOrder, setShowAddProductionOrder] = useState(false);
  const [newProductionOrderData, setNewProductionOrderData] = useState({
    productId: '', quantity: '', notes: ''
  });

  const [showAddBatch, setShowAddBatch] = useState(false);
  const [newBatchData, setNewBatchData] = useState({
    batchCode: '', productName: '', quantityProduced: '', losses: '0', expDate: '', responsibleName: '', notes: ''
  });

  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '', email: '', password: '', roleId: '', status: 'ACTIVE'
  });

  // Gestão de Cargos e Permissões
  const [systemPermissions, setSystemPermissions] = useState<any[]>([]);
  const [showAddRole, setShowAddRole] = useState(false);
  const [showEditRole, setShowEditRole] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [newRoleData, setNewRoleData] = useState<any>({
    name: '', description: '', permissionIds: []
  });

  // Timeline / Interações
  const [newInteractionNotes, setNewInteractionNotes] = useState('');
  const [newInteractionType, setNewInteractionType] = useState('CALL');

  // Contas de teste para facilitar o Login
  const testAccounts = [
    { name: 'Administrador (Julien)', email: 'admin@molho.com', role: 'ADMIN' },
    { name: 'Gerente (Mariana)', email: 'gerente@molho.com', role: 'GERENTE' },
    { name: 'Vendedor (Carlos)', email: 'vendedor@molho.com', role: 'VENDEDOR' },
    { name: 'Produção (Roberto)', email: 'producao@molho.com', role: 'PRODUCAO' },
    { name: 'Estoque (Alvaro)', email: 'estoque@molho.com', role: 'ESTOQUE' },
    { name: 'Financeiro (Renata)', email: 'financeiro@molho.com', role: 'FINANCEIRO' },
  ];

  // Ficha Técnica (BOM)
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [selectedProductForRecipe, setSelectedProductForRecipe] = useState<any>(null);
  const [recipeIngredients, setRecipeIngredients] = useState<any[]>([]);
  const [newRecipeItem, setNewRecipeItem] = useState({ stockItemId: '', quantity: '', unit: 'KG' });

  // Controle de Qualidade (QC)
  const [showQCModal, setShowQCModal] = useState(false);
  const [selectedBatchForQC, setSelectedBatchForQC] = useState<any>(null);
  const [qcData, setQcData] = useState<any>({
    phLevel: '', brixLevel: '', fillingTemp: '', vacuumPassed: true, status: 'APPROVED', analystName: '', notes: ''
  });

  // Logística
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [selectedOrderForDispatch, setSelectedOrderForDispatch] = useState<any>(null);
  const [dispatchData, setDispatchData] = useState({
    driverName: '', vehiclePlate: '', deliveryRoute: ''
  });

  // Alertas
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);

  // Restauração da sessão
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Recarregar dados sempre que a aba ou usuário mudar
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, activeTab, subTab]);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

      // Dashboard
      if (activeTab === 'dashboard') {
        const res = await fetch(`${API_BASE}/dashboard`, { headers });
        if (res.ok) setDashboardData(await res.json());
      }

      // Clientes & Leads
      if (activeTab === 'comercial') {
        const resCust = await fetch(`${API_BASE}/customers`, { headers });
        if (resCust.ok) setCustomers(await resCust.json());

        const resLeads = await fetch(`${API_BASE}/customers/leads/funnel`, { headers });
        if (resLeads.ok) setLeads(await resLeads.json());

        const resOrders = await fetch(`${API_BASE}/orders`, { headers });
        if (resOrders.ok) setOrders(await resOrders.json());
      }

      // Produtos
      if (activeTab === 'produtos') {
        const res = await fetch(`${API_BASE}/products`, { headers });
        if (res.ok) setProducts(await res.json());
      }

      // Estoque
      if (activeTab === 'estoque') {
        const res = await fetch(`${API_BASE}/stock`, { headers });
        if (res.ok) setStockItems(await res.json());
      }

      // Produção
      if (activeTab === 'producao') {
        const resOrders = await fetch(`${API_BASE}/production/orders`, { headers });
        if (resOrders.ok) setProductionOrders(await resOrders.json());

        const resBatches = await fetch(`${API_BASE}/production/batches`, { headers });
        if (resBatches.ok) setProductionBatches(await resBatches.json());

        const resProd = await fetch(`${API_BASE}/products`, { headers });
        if (resProd.ok) setProducts(await resProd.json());
      }

      // Financeiro
      if (activeTab === 'financeiro') {
        const resRec = await fetch(`${API_BASE}/financial/receivables`, { headers });
        if (resRec.ok) setReceivables(await resRec.json());
      }

      // Administração
      if (activeTab === 'admin') {
        const resUsers = await fetch(`${API_BASE}/admin/users`, { headers });
        if (resUsers.ok) setSystemUsers(await resUsers.json());

        const resRoles = await fetch(`${API_BASE}/admin/roles`, { headers });
        if (resRoles.ok) setSystemRoles(await resRoles.json());

        const resPermissions = await fetch(`${API_BASE}/admin/permissions`, { headers });
        if (resPermissions.ok) setSystemPermissions(await resPermissions.json());
      }

    } catch (err) {
      console.warn('Erro ao conectar à API do backend. Rodando em modo demonstrativo isolado.', err);
    }
  };

  // Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        setActiveTab('dashboard');
      } else {
        setLoginError(data.error || 'Credenciais incorretas.');
      }
    } catch (err) {
      // Fallback Mock se o servidor offline
      const matchedAccount = testAccounts.find(acc => acc.email === loginEmail);
      if (matchedAccount) {
        const mockUser = {
          id: 'mock-id',
          name: matchedAccount.name,
          email: matchedAccount.email,
          role: matchedAccount.role,
          permissions: matchedAccount.role === 'ADMIN' ? ['users.view', 'users.create', 'customers.create', 'orders.create', 'orders.approve', 'stock.adjust', 'production.create', 'production.update', 'financial.view'] : ['customers.view', 'orders.view', 'products.view']
        };
        localStorage.setItem('token', 'mock-token');
        localStorage.setItem('user', JSON.stringify(mockUser));
        setUser(mockUser);
        setActiveTab('dashboard');
      } else {
        setLoginError('Servidor de API offline. Use um dos e-mails de teste para logar.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setSelectedCustomer(null);
    setCartItems([]);
  };

  // Funções de Cadastro (com Fallback Mock integrado)
  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustData)
      });
      if (res.ok) {
        fetchData();
        setShowAddCustomer(false);
      }
    } catch {
      // Mock local fallback
      const mockNewCust = { ...newCustData, id: String(Date.now()), seller: { name: user.name } };
      setCustomers([mockNewCust, ...customers]);
      setShowAddCustomer(false);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/customers/leads`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newLeadData)
      });
      if (res.ok) {
        fetchData();
        setShowAddLead(false);
      }
    } catch {
      const mockLead = { ...newLeadData, id: String(Date.now()), stage: 'NEW', createdAt: new Date().toISOString() };
      setLeads([mockLead, ...leads]);
      setShowAddLead(false);
    }
  };

  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/customers/${selectedCustomer.id}/interactions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: newInteractionType, notes: newInteractionNotes })
      });
      if (res.ok) {
        setNewInteractionNotes('');
        const updated = await fetch(`${API_BASE}/customers/${selectedCustomer.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setSelectedCustomer(await updated.json());
      }
    } catch {
      const mockInt = { id: String(Date.now()), type: newInteractionType, notes: newInteractionNotes, date: new Date().toISOString() };
      setSelectedCustomer({
        ...selectedCustomer,
        interactions: [mockInt, ...(selectedCustomer.interactions || [])]
      });
      setNewInteractionNotes('');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newProdData)
      });
      if (res.ok) {
        fetchData();
        setShowAddProduct(false);
      }
    } catch {
      const mockProd = { ...newProdData, id: String(Date.now()), salePrice: parseFloat(newProdData.salePrice), costPrice: parseFloat(newProdData.costPrice) };
      setProducts([mockProd, ...products]);
      setShowAddProduct(false);
    }
  };

  const handleAddStockMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/stock/movement`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovementData)
      });
      if (res.ok) {
        fetchData();
        setShowAddStockMovement(false);
      }
    } catch {
      const item = stockItems.find(st => st.id === newMovementData.stockItemId);
      if (item) {
        const qtyChange = parseFloat(newMovementData.quantity);
        item.quantity += qtyChange;
      }
      setShowAddStockMovement(false);
    }
  };

  const handleCreateProductionOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/production/orders`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductionOrderData)
      });
      if (res.ok) {
        fetchData();
        setShowAddProductionOrder(false);
      }
    } catch {
      const product = products.find(p => p.id === newProductionOrderData.productId);
      const mockOP = {
        id: String(Date.now()),
        code: `OP-${productionOrders.length + 1}`,
        product: { name: product?.name || 'Molho Especial' },
        quantity: parseInt(newProductionOrderData.quantity),
        status: 'AWAITING',
        createdAt: new Date().toISOString()
      };
      setProductionOrders([mockOP, ...productionOrders]);
      setShowAddProductionOrder(false);
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/production/batches`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newBatchData)
      });
      if (res.ok) {
        fetchData();
        setShowAddBatch(false);
      }
    } catch {
      const mockBatch = {
        id: String(Date.now()),
        batchCode: newBatchData.batchCode,
        productName: newBatchData.productName,
        quantityProduced: parseInt(newBatchData.quantityProduced),
        losses: parseInt(newBatchData.losses),
        mfgDate: new Date().toISOString(),
        expDate: new Date(newBatchData.expDate).toISOString(),
        responsibleName: newBatchData.responsibleName,
        notes: newBatchData.notes
      };
      setProductionBatches([mockBatch, ...productionBatches]);
      setShowAddBatch(false);
    }
  };

  // HANDLERS PARA FICHA TÉCNICA (BOM)
  const handleOpenRecipeModal = async (product: any) => {
    setSelectedProductForRecipe(product);
    setShowRecipeModal(true);
    setRecipeIngredients([]);
    setNewRecipeItem({ stockItemId: '', quantity: '', unit: 'KG' });
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/products/${product.id}/recipe`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRecipeIngredients(data);
      }
    } catch (err) {
      console.error('Erro ao buscar receita:', err);
    }
  };

  const handleAddRecipeIngredient = () => {
    if (!newRecipeItem.stockItemId || !newRecipeItem.quantity) {
      alert('Selecione um insumo e informe a quantidade.');
      return;
    }
    const stockItem = stockItems.find(st => st.id === newRecipeItem.stockItemId);
    if (!stockItem) return;
    if (recipeIngredients.some(ri => ri.stockItemId === newRecipeItem.stockItemId)) {
      alert('Este insumo já foi adicionado.');
      return;
    }

    setRecipeIngredients([
      ...recipeIngredients,
      {
        stockItemId: newRecipeItem.stockItemId,
        quantity: parseFloat(newRecipeItem.quantity),
        unit: newRecipeItem.unit,
        stockItem
      }
    ]);
    setNewRecipeItem({ stockItemId: '', quantity: '', unit: 'KG' });
  };

  const handleRemoveRecipeIngredient = (stockItemId: string) => {
    setRecipeIngredients(recipeIngredients.filter(ri => ri.stockItemId !== stockItemId));
  };

  const handleSaveRecipe = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/products/${selectedProductForRecipe.id}/recipe`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ingredients: recipeIngredients.map(ri => ({
            stockItemId: ri.stockItemId,
            quantity: ri.quantity,
            unit: ri.unit
          }))
        })
      });
      if (res.ok) {
        alert('Ficha técnica atualizada com sucesso!');
        setShowRecipeModal(false);
      } else {
        alert('Erro ao salvar ficha técnica.');
      }
    } catch (err) {
      console.error('Erro ao salvar receita:', err);
      alert('Erro ao salvar ficha técnica.');
    }
  };

  // HANDLERS PARA CONTROLE DE QUALIDADE (QC)
  const handleOpenQCModal = async (batch: any) => {
    setSelectedBatchForQC(batch);
    setShowQCModal(true);
    setQcData({
      phLevel: '',
      brixLevel: '',
      fillingTemp: '',
      vacuumPassed: true,
      status: 'APPROVED',
      analystName: user.name || '',
      notes: ''
    });

    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/production/batches/${batch.id}/quality`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setQcData({
            phLevel: String(data.phLevel),
            brixLevel: data.brixLevel ? String(data.brixLevel) : '',
            fillingTemp: data.fillingTemp ? String(data.fillingTemp) : '',
            vacuumPassed: data.vacuumPassed,
            status: data.status,
            analystName: data.analystName,
            notes: data.notes || ''
          });
        }
      }
    } catch (err) {
      console.error('Erro ao buscar CQ:', err);
    }
  };

  const handleSaveQC = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/production/batches/${selectedBatchForQC.id}/quality`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phLevel: parseFloat(qcData.phLevel),
          brixLevel: qcData.brixLevel ? parseFloat(qcData.brixLevel) : null,
          fillingTemp: qcData.fillingTemp ? parseFloat(qcData.fillingTemp) : null,
          vacuumPassed: qcData.vacuumPassed,
          status: qcData.status,
          analystName: qcData.analystName,
          notes: qcData.notes
        })
      });
      if (res.ok) {
        alert('Laudo de controle de qualidade registrado!');
        setShowQCModal(false);
        fetchData();
      } else {
        alert('Erro ao salvar laudo de qualidade.');
      }
    } catch (err) {
      console.error('Erro ao salvar CQ:', err);
      alert('Erro ao salvar laudo de qualidade.');
    }
  };

  // HANDLERS PARA LOGÍSTICA
  const handleOpenDispatchModal = (order: any) => {
    setSelectedOrderForDispatch(order);
    setShowDispatchModal(true);
    setDispatchData({
      driverName: '',
      vehiclePlate: '',
      deliveryRoute: ''
    });
  };

  const handleDispatchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/orders/${selectedOrderForDispatch.id}/dispatch`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dispatchData)
      });
      if (res.ok) {
        alert('Pedido despachado com sucesso!');
        setShowDispatchModal(false);
        fetchData();
      } else {
        alert('Erro ao despachar pedido.');
      }
    } catch (err) {
      console.error('Erro ao despachar pedido:', err);
      alert('Erro ao despachar pedido.');
    }
  };

  const handleUpdateDeliveryStatus = async (orderId: string, status: string) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/delivery-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ deliveryStatus: status })
      });
      if (res.ok) {
        alert(`Status de entrega atualizado para: ${status}`);
        fetchData();
      } else {
        alert('Erro ao atualizar status de entrega.');
      }
    } catch (err) {
      console.error('Erro ao atualizar entrega:', err);
      alert('Erro ao atualizar status de entrega.');
    }
  };

  // SISTEMA DE ALERTAS (ESTOQUE, VALIDADE E PEDIDOS)
  const getAlerts = () => {
    const alerts: any[] = [];

    // 1. Estoque Mínimo
    stockItems.forEach((item: any) => {
      if (item.quantity < item.minStock) {
        alerts.push({
          id: `stock-${item.id}`,
          type: 'STOCK',
          title: 'Estoque Baixo',
          message: `${item.name} está com ${item.quantity} ${item.unit} (Mínimo: ${item.minStock})`,
          severity: 'danger'
        });
      }
    });

    // 2. Validade Shelf-Life (Lotes a vencer em 45 dias)
    const fortyFiveDaysMs = 45 * 24 * 60 * 60 * 1000;
    productionBatches.forEach((batch: any) => {
      const expTime = new Date(batch.expDate).getTime();
      const nowTime = Date.now();
      const diff = expTime - nowTime;
      if (diff > 0 && diff < fortyFiveDaysMs) {
        const daysLeft = Math.ceil(diff / (24 * 60 * 60 * 1000));
        alerts.push({
          id: `batch-${batch.id}`,
          type: 'EXPIRY',
          title: 'Vencimento Próximo',
          message: `Lote ${batch.batchCode} (${batch.productName}) vence em ${daysLeft} dias!`,
          severity: 'warning'
        });
      }
    });

    // 3. Pedidos Aguardando Aprovação (Para Gerentes/Admins)
    if (user.role === 'ADMIN' || user.role === 'GERENTE') {
      orders.forEach((order: any) => {
        if (order.status === 'AWAITING_APPROVAL') {
          alerts.push({
            id: `order-${order.id}`,
            type: 'APPROVAL',
            title: 'Pedido Pendente',
            message: `Pedido ${order.code} (${order.customer?.name}) aguarda aprovação de desconto/crédito.`,
            severity: 'info'
          });
        }
      });
    }

    return alerts;
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newUserData)
      });
      if (res.ok) {
        fetchData();
        setShowAddUser(false);
      }
    } catch {
      const selectedRole = systemRoles.find(r => r.id === newUserData.roleId);
      const mockUser = {
        id: String(Date.now()),
        name: newUserData.name,
        email: newUserData.email,
        role: selectedRole?.name || 'VENDEDOR',
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      };
      setSystemUsers([...systemUsers, mockUser]);
      setShowAddUser(false);
    }
  };

  const togglePermission = (permIdOrName: string) => {
    const current = [...newRoleData.permissionIds];
    const index = current.indexOf(permIdOrName);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(permIdOrName);
    }
    setNewRoleData({ ...newRoleData, permissionIds: current });
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/admin/roles`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newRoleData)
      });
      if (res.ok) {
        const resRoles = await fetch(`${API_BASE}/admin/roles`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (resRoles.ok) setSystemRoles(await resRoles.json());
        setShowAddRole(false);
        setNewRoleData({ name: '', description: '', permissionIds: [] });
      } else {
        const errData = await res.json();
        alert(errData.error || 'Erro ao criar cargo');
      }
    } catch (err) {
      const mockRole = {
        id: 'mock-role-' + Date.now(),
        name: newRoleData.name.toUpperCase(),
        description: newRoleData.description,
        permissions: newRoleData.permissionIds.map((pId: string) => {
          const perm = systemPermissions.find(p => p.id === pId);
          return { permission: perm || { id: pId, name: pId, description: pId } };
        })
      };
      setSystemRoles([...systemRoles, mockRole]);
      setShowAddRole(false);
      setNewRoleData({ name: '', description: '', permissionIds: [] });
    }
  };

  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/admin/roles/${editingRole.id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newRoleData)
      });
      if (res.ok) {
        const resRoles = await fetch(`${API_BASE}/admin/roles`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (resRoles.ok) setSystemRoles(await resRoles.json());
        setShowEditRole(false);
        setEditingRole(null);
        setNewRoleData({ name: '', description: '', permissionIds: [] });
      } else {
        const errData = await res.json();
        alert(errData.error || 'Erro ao salvar alterações');
      }
    } catch (err) {
      const updatedRoles = systemRoles.map(r => {
        if (r.id === editingRole.id) {
          return {
            ...r,
            name: newRoleData.name.toUpperCase(),
            description: newRoleData.description,
            permissions: newRoleData.permissionIds.map((pId: string) => {
              const perm = systemPermissions.find(p => p.id === pId);
              return { permission: perm || { id: pId, name: pId, description: pId } };
            })
          };
        }
        return r;
      });
      setSystemRoles(updatedRoles);
      setShowEditRole(false);
      setEditingRole(null);
      setNewRoleData({ name: '', description: '', permissionIds: [] });
    }
  };

  // Funções do Carrinho de Pedido
  const addToCart = (product: any) => {
    const existing = cartItems.find(item => item.id === product.id);
    if (existing) {
      setCartItems(cartItems.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1, discountAmount: 0 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCartItems(cartItems.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) return removeFromCart(productId);
    setCartItems(cartItems.map(item => item.id === productId ? { ...item, quantity: qty } : item));
  };

  const updateCartItemDiscount = (productId: string, disc: number) => {
    setCartItems(cartItems.map(item => item.id === productId ? { ...item, discountAmount: disc } : item));
  };

  const getCartSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.salePrice - (item.discountAmount || 0)) * item.quantity, 0);
  };

  const getCartTotal = () => {
    const sub = getCartSubtotal();
    const disc = parseFloat(orderDiscount) || 0;
    return Math.max(0, sub - disc);
  };

  const handleCheckoutOrder = async () => {
    if (!selectedOrderCustomerId) {
      setOrderStatusMsg({ type: 'error', text: 'Selecione um cliente para vincular o pedido.' });
      return;
    }

    const token = localStorage.getItem('token');
    const orderPayload = {
      customerId: selectedOrderCustomerId,
      paymentMethod: orderPaymentMethod,
      paymentTerm: orderPaymentTerm,
      discountAmount: parseFloat(orderDiscount) || 0,
      notes: orderNotes,
      items: cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        discountAmount: item.discountAmount || 0
      }))
    };

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();
      if (res.ok) {
        setOrderStatusMsg({ type: 'success', text: `Pedido ${data.code} gerado com sucesso! Status: ${data.status}` });
        setCartItems([]);
        setOrderDiscount('0');
        setOrderNotes('');
        fetchData();
      } else {
        setOrderStatusMsg({ type: 'error', text: data.error || 'Erro ao gerar pedido.' });
      }
    } catch {
      // Mock Checkout
      const customer = customers.find(c => c.id === selectedOrderCustomerId);
      const subTotal = getCartSubtotal();
      const disc = parseFloat(orderDiscount) || 0;
      const finalTotal = subTotal - disc;
      
      const exceeds = finalTotal > (customer?.creditLimit || 0);
      const isBlocked = customer?.status === 'BLOCKED';
      const initialStatus = (isBlocked || exceeds || (disc / subTotal > 0.10)) ? 'AWAITING_APPROVAL' : 'APPROVED';

      const mockOrder = {
        id: String(Date.now()),
        code: `PED-${orders.length + 1}`,
        customer: { name: customer?.name || 'Cliente Geral' },
        totalAmount: finalTotal,
        discountAmount: disc,
        status: initialStatus,
        createdAt: new Date().toISOString(),
        items: cartItems.map(item => ({
          product: { name: item.name },
          quantity: item.quantity,
          unitPrice: item.salePrice,
          totalAmount: (item.salePrice - (item.discountAmount || 0)) * item.quantity
        }))
      };

      setOrders([mockOrder, ...orders]);
      setOrderStatusMsg({ type: 'success', text: `Pedido ${mockOrder.code} gerado via demonstrador local! Status: ${mockOrder.status}` });
      setCartItems([]);
      setOrderDiscount('0');
      setOrderNotes('');
    }
  };

  const handleApproveOrder = async (orderId: string, status: 'APPROVED' | 'REJECTED') => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, remarks: 'Processado pelo portal gerencial.' })
      });
      if (res.ok) {
        fetchData();
      }
    } catch {
      // Mock Local update
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: status === 'APPROVED' ? 'APPROVED' : 'REJECTED' } : o));
    }
  };

  // Se não estiver logado, renderiza tela de Login Fiery Red
  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 p-6 relative overflow-hidden font-sans">
        {/* Elemento de background decorativo */}
        <div className="absolute w-[500px] h-[500px] rounded-full bg-red-900/10 blur-3xl -top-40 -left-40"></div>
        <div className="absolute w-[500px] h-[500px] rounded-full bg-amber-900/10 blur-3xl -bottom-40 -right-40"></div>

        <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl p-8 relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="p-4 bg-gradient-to-br from-amber-500 to-red-600 rounded-2xl shadow-lg shadow-red-500/20 mb-4 animate-bounce">
              <Flame className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white mb-1">CRM Molho</h1>
            <p className="text-slate-400 text-sm text-center">Fábrica de Sabores — Comercial & Operacional</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">E-mail Corporativo</label>
              <input 
                type="email" 
                placeholder="exemplo@molho.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                className="w-full bg-slate-950/80 border border-slate-800 focus:border-red-500 text-white rounded-lg px-4 py-3 text-sm focus:outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Senha de Acesso</label>
                <span className="text-[10px] text-slate-500">Padrão teste: molho123</span>
              </div>
              <input 
                type="password" 
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                className="w-full bg-slate-950/80 border border-slate-800 focus:border-red-500 text-white rounded-lg px-4 py-3 text-sm focus:outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            {loginError && (
              <div className="bg-red-950/50 border border-red-800 rounded-lg p-3 text-xs text-red-400 flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-red-500/10 transition-all text-sm flex items-center justify-center space-x-2 cursor-pointer"
            >
              {loading ? 'Validando...' : 'Entrar no Sistema'}
            </button>
          </form>

          {/* Atalhos Rápidos para Teste */}
          <div className="mt-8 pt-6 border-t border-slate-800/80">
            <p className="text-center text-xs font-medium text-slate-400 mb-3">Clique para preencher uma conta de teste:</p>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {testAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => {
                    setLoginEmail(acc.email);
                    setLoginPassword('molho123');
                  }}
                  className="bg-slate-950/50 hover:bg-slate-950 border border-slate-800/50 text-slate-300 hover:text-white px-2.5 py-2 rounded-lg text-left transition-all cursor-pointer truncate"
                >
                  <span className="block font-bold text-red-400">{acc.role}</span>
                  <span>{acc.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Dashboard Fallbacks se API offline
  const getMockMetrics = () => {
    if (user.role === 'ADMIN' || user.role === 'GERENTE') {
      return {
        monthlyRevenue: 34850.90, pendingApproval: 2, inProduction: 1, delivered: 4, activeCustomers: 18, blockedCustomers: 1
      };
    } else if (user.role === 'VENDEDOR') {
      return {
        myMonthlyRevenue: 15420.50, myCustomers: 5, myPendingOrders: 1, commissionForecast: 771.02
      };
    } else {
      return {
        waitingProduction: 1, inProduction: 1, criticalMaterialsCount: 2
      };
    }
  };

  const getActiveMetrics = () => {
    if (dashboardData?.metrics) return dashboardData.metrics;
    return getMockMetrics();
  };

  const metrics = getActiveMetrics();

  // Helper de Permissão
  const hasPermission = (perm: string) => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return user.permissions?.includes(perm) || false;
  };

  // Menu Principal dinâmico baseado em Permissões
  const sidebarItems = [
    { id: 'dashboard', label: 'Painel Geral', icon: Flame, permission: '' },
    { id: 'comercial', label: 'Comercial', icon: Users, permission: 'comercial' },
    { id: 'produtos', label: 'Produtos', icon: Tag, permission: 'products.view' },
    { id: 'estoque', label: 'Estoque', icon: Package, permission: 'stock.view' },
    { id: 'producao', label: 'Produção', icon: ClipboardList, permission: 'production.view' },
    { id: 'financeiro', label: 'Financeiro', icon: DollarSign, permission: 'financial.view' },
    { id: 'admin', label: 'Configurações', icon: Settings, permission: 'users.view' },
  ];

  const allowedTabs = sidebarItems.filter(item => {
    if (!item.permission) return true;
    if (item.permission === 'comercial') {
      return hasPermission('customers.view') || hasPermission('leads.view');
    }
    return hasPermission(item.permission);
  });

  return (
    <div className={`theme-${theme} min-h-screen flex bg-slate-950 text-slate-100 font-sans transition-all duration-300`}>
      <style>{`
        .theme-light {
          --background: #f8fafc;
          --foreground: #0f172a;
        }
        .theme-light, .theme-light main {
          background-color: #f8fafc !important;
          color: #0f172a !important;
        }
        .theme-light .bg-slate-950 {
          background-color: #f8fafc !important;
        }
        .theme-light .bg-slate-950\\/90 {
          background-color: #f1f5f9 !important;
        }
        .theme-light .bg-slate-950\\/80 {
          background-color: rgba(255, 255, 255, 0.8) !important;
        }
        .theme-light .bg-slate-950\\/50 {
          background-color: #e2e8f0 !important;
        }
        .theme-light .bg-slate-950\\/40 {
          background-color: #f8fafc !important;
        }
        .theme-light .bg-slate-900 {
          background-color: #ffffff !important;
        }
        .theme-light .bg-slate-900\\/60 {
          background-color: #ffffff !important;
        }
        .theme-light .bg-slate-900\\/50 {
          background-color: #f8fafc !important;
        }
        .theme-light .bg-slate-900\\/40 {
          background-color: #ffffff !important;
        }
        .theme-light .border-slate-800 {
          border-color: #e2e8f0 !important;
        }
        .theme-light .border-slate-800\\/80 {
          border-color: #cbd5e1 !important;
        }
        .theme-light .border-slate-800\\/50 {
          border-color: #e2e8f0 !important;
        }
        .theme-light .border-slate-800\\/40 {
          border-color: #cbd5e1 !important;
        }
        .theme-light .text-slate-100 {
          color: #0f172a !important;
        }
        .theme-light .text-slate-300 {
          color: #334155 !important;
        }
        .theme-light .text-slate-400 {
          color: #475569 !important;
        }
        .theme-light .text-slate-500 {
          color: #64748b !important;
        }
        .theme-light .text-white {
          color: #0f172a !important;
        }
        .theme-light .bg-slate-800 {
          background-color: #e2e8f0 !important;
        }
        .theme-light .bg-slate-800\\/50 {
          background-color: #f1f5f9 !important;
        }
        .theme-light .hover\\:bg-slate-800\\/50:hover {
          background-color: #f1f5f9 !important;
        }
        .theme-light .hover\\:text-white:hover {
          color: #0f172a !important;
        }
        .theme-light input, .theme-light select, .theme-light textarea {
          background-color: #ffffff !important;
          color: #0f172a !important;
          border-color: #cbd5e1 !important;
        }
        .theme-light h1, .theme-light h2, .theme-light h3, .theme-light h4 {
          color: #0f172a !important;
        }
        .theme-light table tr:hover {
          background-color: #f1f5f9 !important;
        }
        .theme-light .text-amber-400 {
          color: #d97706 !important;
        }
        .theme-light .bg-amber-500\\/10 {
          background-color: #fef3c7 !important;
        }
        .theme-light .text-amber-500 {
          color: #d97706 !important;
        }
        .theme-light table tr th {
          background-color: #f1f5f9 !important;
          color: #475569 !important;
        }
        .theme-light aside {
          background-color: #ffffff !important;
          border-right-color: #e2e8f0 !important;
        }
        .theme-light aside h2 {
          color: #0f172a !important;
        }
        .theme-light aside header, .theme-light header {
          background-color: #ffffff !important;
          border-bottom-color: #e2e8f0 !important;
        }
        .theme-light aside .bg-slate-900\\/50 {
          background-color: #f8fafc !important;
          border-top-color: #e2e8f0 !important;
        }
      `}</style>
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo */}
          <div className="p-6 border-b border-slate-800 flex items-center space-x-3 bg-gradient-to-r from-red-950/20 to-transparent">
            <div className="p-2 bg-gradient-to-br from-amber-500 to-red-600 rounded-lg shadow-md shadow-red-500/10">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-extrabold text-white text-md tracking-tight">CRM Molho</h2>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{user.role}</span>
            </div>
          </div>

          {/* Menus */}
          <nav className="p-4 space-y-1.5">
            {allowedTabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSubTab(item.id === 'comercial' ? 'funil' : '');
                    setSelectedCustomer(null);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-gradient-to-r from-amber-500/20 to-red-500/5 text-amber-400 border-l-4 border-amber-500 font-bold' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex flex-col space-y-3.5">
          {/* Alternador de Tema */}
          <div className="flex items-center justify-between bg-slate-950/80 p-2 rounded-lg border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Modo Claro</span>
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none bg-slate-800"
            >
              <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-amber-500 shadow ring-0 transition duration-200 ease-in-out ${theme === 'light' ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="truncate pr-2">
              <h4 className="text-xs font-bold text-white truncate">{user.name}</h4>
              <span className="text-[9px] text-slate-500 truncate">{user.email}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 bg-slate-950 hover:bg-red-950/20 hover:text-red-400 text-slate-500 rounded-lg transition-all cursor-pointer"
              title="Sair do Sistema"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* PAINEL CENTRAL / CONTEÚDO */}
      <section className="flex-1 flex flex-col min-w-0 bg-slate-950/90 overflow-y-auto">
        <header className="h-16 border-b border-slate-800 bg-slate-900/40 px-8 flex items-center justify-between sticky top-0 backdrop-blur-md z-40">
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white capitalize">{activeTab}</h1>
            {subTab && (
              <>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-xs text-amber-500 font-bold uppercase">{subTab}</span>
              </>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {/* Bell Icon & Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
                className="p-2 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/50 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer relative"
              >
                <Bell className="w-4 h-4" />
                {getAlerts().length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center animate-pulse">
                    {getAlerts().length}
                  </span>
                )}
              </button>

              {showAlertsDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="p-3 border-b border-slate-800 bg-slate-950/60 flex justify-between items-center">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Alertas do Sistema</span>
                    <span className="text-[10px] text-slate-400 font-bold bg-slate-800 px-2 py-0.5 rounded">
                      {getAlerts().length} ativo(s)
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                    {getAlerts().length === 0 ? (
                      <div className="p-4 text-center text-slate-500 text-xs italic">
                        Nenhum alerta ativo no momento.
                      </div>
                    ) : (
                      getAlerts().map((alert) => (
                        <div key={alert.id} className="p-3 flex items-start space-x-2.5 hover:bg-slate-800/30 transition-colors">
                          <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            alert.severity === 'danger' ? 'bg-red-500 shadow-md shadow-red-500/40' :
                            alert.severity === 'warning' ? 'bg-amber-500 shadow-md shadow-amber-500/40' :
                            'bg-blue-500 shadow-md shadow-blue-500/40'
                          }`} />
                          <div className="space-y-0.5 text-left">
                            <h4 className="text-xs font-extrabold text-slate-200">{alert.title}</h4>
                            <p className="text-[11px] text-slate-400 leading-normal">{alert.message}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <span className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-bold text-slate-400 border border-slate-700/50">
              Ambiente: Local
            </span>
          </div>
        </header>

        <main className="p-8 flex-1">

          {/* TAB 1: PAINEL DE CONTROLE / DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Resumos Gerais */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Admin/Manager Metrics */}
                {(user.role === 'ADMIN' || user.role === 'GERENTE') && (
                  <>
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Faturamento do Mês</span>
                        <div className="p-2 bg-green-500/10 text-green-400 rounded-lg"><DollarSign className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">R$ {metrics.monthlyRevenue?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                      <p className="text-[10px] text-green-400 flex items-center space-x-1 mt-2">
                        <TrendingUp className="w-3 h-3" />
                        <span>Comissão simulada inclusa</span>
                      </p>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pedidos Sob Análise</span>
                        <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><ShoppingBag className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">{metrics.pendingApproval}</h2>
                      <p className="text-[10px] text-slate-500 mt-2">Requer aprovação de gerência</p>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Fábrica em Produção</span>
                        <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg"><ClipboardList className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">{metrics.inProduction}</h2>
                      <p className="text-[10px] text-slate-500 mt-2">Ordem de Produção ativa</p>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Clientes Ativos</span>
                        <div className="p-2 bg-red-500/10 text-red-400 rounded-lg"><Users className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">{metrics.activeCustomers}</h2>
                      <p className="text-[10px] text-red-400 flex items-center space-x-1 mt-2">
                        <AlertTriangle className="w-3 h-3 text-red-500" />
                        <span>{metrics.blockedCustomers || 0} bloqueados</span>
                      </p>
                    </div>
                  </>
                )}

                {/* Vendedor Metrics */}
                {user.role === 'VENDEDOR' && (
                  <>
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Minhas Vendas (Mês)</span>
                        <div className="p-2 bg-green-500/10 text-green-400 rounded-lg"><DollarSign className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">R$ {metrics.myMonthlyRevenue?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Meus Clientes Atendidos</span>
                        <div className="p-2 bg-red-500/10 text-red-400 rounded-lg"><Users className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">{metrics.myCustomers}</h2>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pedidos em Análise</span>
                        <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><ShoppingBag className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">{metrics.myPendingOrders}</h2>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm animate-pulse">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Minha Comissão Prevista</span>
                        <div className="p-2 bg-yellow-500/10 text-yellow-400 rounded-lg"><TrendingUp className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-yellow-400">R$ {metrics.commissionForecast?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                      <p className="text-[9px] text-slate-500 mt-2">Taxa: 5% das vendas</p>
                    </div>
                  </>
                )}

                {/* Producao/Estoque Metrics */}
                {(user.role === 'PRODUCAO' || user.role === 'ESTOQUE') && (
                  <>
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">OPs Aguardando Produção</span>
                        <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><ClipboardList className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">{metrics.waitingProduction}</h2>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">OPs Em Processamento</span>
                        <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg"><Activity className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-white">{metrics.inProduction}</h2>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Matérias Críticas de Estoque</span>
                        <div className="p-2 bg-red-500/10 text-red-400 rounded-lg"><Package className="w-5 h-5" /></div>
                      </div>
                      <h2 className="text-3xl font-extrabold text-red-500">{metrics.criticalMaterialsCount}</h2>
                      <p className="text-[10px] text-slate-500 mt-2">Abaixo do nível mínimo seguro</p>
                    </div>
                  </>
                )}

              </div>

              {/* Informações detalhadas */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Ranking Vendedores / Estoque Baixo */}
                {(user.role === 'ADMIN' || user.role === 'GERENTE') && (
                  <>
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
                      <h3 className="text-md font-bold text-white mb-4">Performance dos Vendedores</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 border-b border-slate-800 pb-2">
                          <span>Vendedor</span>
                          <span>Vendas no Mês</span>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white font-medium">Carlos Vendedor</span>
                            <span className="font-bold text-green-400">R$ 15.420,50</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">Ana Representações</span>
                            <span className="font-bold text-slate-300">R$ 10.250,00</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
                      <h3 className="text-md font-bold text-white mb-4">Alerta de Estoque Crítico</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 border-b border-slate-800 pb-2">
                          <span>Item de Insumo</span>
                          <span>Estoque Atual</span>
                          <span>Estoque Mín.</span>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white">Pimenta Habanero Fresca</span>
                            <span className="font-bold text-red-500">12 KG</span>
                            <span className="text-slate-500">30 KG</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white">Frasco de Vidro 150ml (Pimenta)</span>
                            <span className="font-bold text-red-500">180 UN</span>
                            <span className="text-slate-500">300 UN</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Vendedor Timeline / Follow-ups */}
                {user.role === 'VENDEDOR' && (
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 lg:col-span-2">
                    <h3 className="text-md font-bold text-white mb-4">Minhas Tarefas & Follow-ups Agendados</h3>
                    <div className="space-y-4">
                      <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4 flex justify-between items-start">
                        <div>
                          <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 text-[10px] font-bold rounded">Hoje</span>
                          <h4 className="text-sm font-bold text-white mt-2">Supermercado São Lucas</h4>
                          <p className="text-xs text-slate-400 mt-1">Enviar cotação com desconto para 5 caixas.</p>
                        </div>
                        <button className="px-2 py-1 bg-green-500/10 text-green-400 hover:bg-green-500/20 text-xs rounded transition-all cursor-pointer">Concluir</button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Produção Lotes */}
                {(user.role === 'PRODUCAO' || user.role === 'ESTOQUE') && (
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 lg:col-span-2">
                    <h3 className="text-md font-bold text-white mb-4">Lotes Recentes de Molho Produzidos</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-2.5">Lote</th>
                            <th className="py-2.5">Molho</th>
                            <th className="py-2.5">Quantidade</th>
                            <th className="py-2.5">Perda Registrada</th>
                            <th className="py-2.5">Validade</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-slate-800/50 hover:bg-slate-900/30">
                            <td className="py-3 font-bold text-white">LOTE-2026-BAR-12</td>
                            <td className="py-3">Molho Barbecue Original</td>
                            <td className="py-3 text-slate-300">980 UN</td>
                            <td className="py-3 text-red-400">20 UN</td>
                            <td className="py-3 text-slate-400">18/11/2026</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

          {/* TAB 2: COMERCIAL */}
          {activeTab === 'comercial' && (
            <div className="space-y-6 animate-fade-in">
              {/* Sub-Navegação Comercial */}
              <div className="flex border-b border-slate-800 pb-px mb-6">
                {[
                  { id: 'funil', label: 'Funil Comercial (Leads)' },
                  { id: 'clientes', label: 'Lista de Clientes' },
                  { id: 'novo-pedido', label: 'Criar Pedido' },
                  { id: 'pedidos', label: 'Todos os Pedidos' },
                  { id: 'logistica', label: 'Despacho & Logística' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => {
                      setSubTab(sub.id);
                      setSelectedCustomer(null);
                      setOrderStatusMsg({ type: '', text: '' });
                    }}
                    className={`px-6 py-3 font-semibold text-sm border-b-2 cursor-pointer transition-all ${
                      subTab === sub.id 
                        ? 'border-amber-500 text-amber-500 font-bold' 
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {/* 2.1 Funil de Vendas */}
              {subTab === 'funil' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-md font-bold text-white">Funil Comercial de Oportunidades</h2>
                    {hasPermission('leads.create') && (
                      <button 
                        onClick={() => setShowAddLead(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Novo Lead / Oportunidade</span>
                      </button>
                    )}
                  </div>

                  {/* Funil Visual */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {['NEW', 'CONTACT', 'TABLE_SENT', 'NEGOTIATION'].map((stage) => {
                      const stageLeads = (leads.length > 0 ? leads : [
                        { id: '1', name: 'Roberto Lanchonete', company: 'Burgers & Cia', city: 'Limeira', stage: 'NEW' },
                        { id: '2', name: 'Paula Silva - Compras', company: 'Grupo Pão de Mel', city: 'Rio de Janeiro', stage: 'TABLE_SENT' },
                        { id: '3', name: 'Fernando Lima', company: 'Distribuidora Sabor', city: 'Belo Horizonte', stage: 'NEGOTIATION' }
                      ]).filter(l => l.stage === stage);

                      return (
                        <div key={stage} className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex flex-col">
                          <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-2">
                            <span className="text-xs font-extrabold uppercase text-amber-500">
                              {stage === 'NEW' ? 'Novo Lead' : stage === 'CONTACT' ? 'Primeiro Contato' : stage === 'TABLE_SENT' ? 'Tabela Enviada' : 'Em Negociação'}
                            </span>
                            <span className="px-2 py-0.5 bg-slate-800 rounded-full text-[10px] font-bold text-slate-400">{stageLeads.length}</span>
                          </div>

                          <div className="space-y-3 flex-1">
                            {stageLeads.map((ld: any) => (
                              <div key={ld.id} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3 shadow-sm hover:border-amber-500/50 transition-all">
                                <h4 className="text-xs font-bold text-white">{ld.name}</h4>
                                <span className="text-[10px] text-slate-400 block mt-1">{ld.company || 'Pessoa Física'}</span>
                                <span className="text-[10px] text-slate-500 block mt-0.5">{ld.city}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2.2 Lista de Clientes */}
              {subTab === 'clientes' && !selectedCustomer && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="relative w-72">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                      <input 
                        type="text" 
                        placeholder="Buscar cliente..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 transition-all"
                      />
                    </div>
                    {hasPermission('customers.create') && (
                      <button 
                        onClick={() => setShowAddCustomer(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Cadastrar Novo Cliente</span>
                      </button>
                    )}
                  </div>

                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                            <th className="p-4">Razão Social / Nome</th>
                            <th className="p-4">CPF / CNPJ</th>
                            <th className="p-4">Segmento</th>
                            <th className="p-4">Cidade / UF</th>
                            <th className="p-4">Vendedor</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Ação</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(customers.length > 0 ? customers : [
                            { id: '1', name: 'Supermercado São Lucas', docNumber: '12.345.678/0001-90', segment: 'DISTRIBUTOR', city: 'São Paulo', state: 'SP', seller: { name: 'Carlos Vendedor' }, status: 'ACTIVE' },
                            { id: '2', name: 'Restaurante Pampa & Brasa', docNumber: '98.765.432/0001-10', segment: 'RESTAURANT', city: 'Santo André', state: 'SP', seller: { name: 'Carlos Vendedor' }, status: 'ACTIVE' },
                            { id: '3', name: 'Julio Cesar de Oliveira', docNumber: '123.456.789-00', segment: 'MARKET', city: 'Campinas', state: 'SP', seller: { name: 'Carlos Vendedor' }, status: 'BLOCKED' },
                          ]).filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).map((cust: any) => (
                            <tr key={cust.id} className="border-b border-slate-800/50 hover:bg-slate-900/30 transition-all">
                              <td className="p-4 font-bold text-white">{cust.name}</td>
                              <td className="p-4 text-slate-400">{cust.docNumber}</td>
                              <td className="p-4 text-slate-400 uppercase">{cust.segment}</td>
                              <td className="p-4 text-slate-400">{cust.city} / {cust.state}</td>
                              <td className="p-4 text-slate-400">{cust.seller?.name || 'Não atribuído'}</td>
                              <td className="p-4">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                                  cust.status === 'ACTIVE' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                }`}>
                                  {cust.status === 'ACTIVE' ? 'Ativo' : 'Bloqueado'}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <button 
                                  onClick={() => setSelectedCustomer(cust)}
                                  className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded text-[10px] font-bold cursor-pointer transition-all flex items-center space-x-1 inline-flex"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Visualizar</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 2.2.1 Detalhes do Cliente (Linha do Tempo / Timeline) */}
              {subTab === 'clientes' && selectedCustomer && (
                <div className="space-y-6">
                  <button 
                    onClick={() => setSelectedCustomer(null)}
                    className="text-xs text-amber-500 font-bold hover:underline mb-2 cursor-pointer inline-block"
                  >
                    ← Voltar para lista de clientes
                  </button>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Ficha Cadastral do Cliente */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
                      <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                        <div>
                          <h3 className="font-extrabold text-white text-md">{selectedCustomer.name}</h3>
                          <span className="text-[10px] text-slate-500 uppercase">{selectedCustomer.tradeName || 'Nome Fantasia não informado'}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          selectedCustomer.status === 'ACTIVE' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {selectedCustomer.status}
                        </span>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        <div><span className="text-slate-500 block">CPF/CNPJ:</span> <span className="text-white font-semibold">{selectedCustomer.docNumber}</span></div>
                        <div><span className="text-slate-500 block">Email:</span> <span className="text-white">{selectedCustomer.email || 'Não informado'}</span></div>
                        <div><span className="text-slate-500 block">Telefone / WhatsApp:</span> <span className="text-white">{selectedCustomer.phone || selectedCustomer.whatsapp || 'Não informado'}</span></div>
                        <div><span className="text-slate-500 block">Endereço completo:</span> <span className="text-white">{selectedCustomer.address}, {selectedCustomer.city} - {selectedCustomer.state}</span></div>
                        <div><span className="text-slate-500 block">Condição de Pagamento:</span> <span className="text-white">{selectedCustomer.paymentCondition || 'À Vista'}</span></div>
                        <div><span className="text-slate-500 block">Limite de Crédito:</span> <span className="text-green-400 font-bold">R$ {selectedCustomer.creditLimit?.toLocaleString('pt-BR')}</span></div>
                      </div>
                    </div>

                    {/* Timeline de relacionamento e interações */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 lg:col-span-2 space-y-6">
                      <h3 className="font-extrabold text-white text-md border-b border-slate-800 pb-3">Histórico de Relacionamento (Linha do Tempo)</h3>
                      
                      {/* Registrar nova interação */}
                      <form onSubmit={handleAddInteraction} className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 space-y-4">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wide">Novo Registro de Contato</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1">Tipo de Contato</label>
                            <select 
                              value={newInteractionType}
                              onChange={(e) => setNewInteractionType(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-white"
                            >
                              <option value="CALL">Ligação Telefônica</option>
                              <option value="VISIT">Visita Presencial</option>
                              <option value="WHATSAPP">WhatsApp</option>
                              <option value="EMAIL">E-mail Corporativo</option>
                              <option value="COMPLAINT">Reclamação de Lote</option>
                              <option value="PROPOSAL">Negociação / Proposta</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1">Anotações do Contato</label>
                          <textarea 
                            rows={3}
                            placeholder="Descreva o que foi conversado ou as próximas ações..."
                            value={newInteractionNotes}
                            onChange={(e) => setNewInteractionNotes(e.target.value)}
                            required
                            className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <button 
                          type="submit" 
                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold px-4 py-2 rounded transition-all cursor-pointer"
                        >
                          Salvar Contato na Linha do Tempo
                        </button>
                      </form>

                      {/* Lista de registros */}
                      <div className="relative border-l-2 border-slate-800 pl-6 space-y-6">
                        {(selectedCustomer.interactions && selectedCustomer.interactions.length > 0 ? selectedCustomer.interactions : [
                          { id: 'i1', type: 'CALL', notes: 'Apresentamos a nova linha de barbecue Stout. O cliente demonstrou muito interesse e solicitou amostras.', date: new Date().toISOString() }
                        ]).map((int: any) => (
                          <div key={int.id} className="relative">
                            <span className="absolute -left-[31px] top-1.5 bg-amber-500 rounded-full w-2.5 h-2.5 border-4 border-slate-950"></span>
                            <div className="flex justify-between items-start">
                              <span className="px-2 py-0.5 bg-slate-800 rounded text-[9px] font-extrabold text-amber-500 uppercase tracking-wide">
                                {int.type}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                {new Date(int.date).toLocaleString('pt-BR')}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 mt-2 bg-slate-950/30 p-3 border border-slate-800/40 rounded-lg">
                              {int.notes}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* 2.3 Carrinho / Criar Pedido */}
              {subTab === 'novo-pedido' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Catálogo de seleção rápida de produtos */}
                    <div className="lg:col-span-2 space-y-4">
                      <h3 className="text-md font-bold text-white">Adicione Molhos ao Pedido</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(products.length > 0 ? products : [
                          { id: 'p1', name: 'Molho de Pimenta Extra Forte', internalCode: 'MOL-PIM-150', salePrice: 14.90, packaging: 'GLASS', size: '150ML' },
                          { id: 'p2', name: 'Molho Barbecue Original', internalCode: 'MOL-BAR-250', salePrice: 16.50, packaging: 'PET', size: '250ML' },
                          { id: 'p3', name: 'Molho Cremoso de Alho', internalCode: 'MOL-ALH-250', salePrice: 12.50, packaging: 'PET', size: '250ML' },
                          { id: 'p4', name: 'Molho de Pimenta Industrial', internalCode: 'MOL-PIM-GALON', salePrice: 79.90, packaging: 'GALLON', size: 'GALLON' }
                        ]).map((prod: any) => (
                          <div 
                            key={prod.id} 
                            onClick={() => addToCart(prod)}
                            className="bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 rounded-xl p-4 flex justify-between items-center cursor-pointer transition-all shadow-sm group"
                          >
                            <div>
                              <span className="text-[10px] text-amber-500 font-bold block uppercase">{prod.internalCode}</span>
                              <h4 className="text-xs font-bold text-white group-hover:text-amber-400 mt-1">{prod.name}</h4>
                              <span className="text-[10px] text-slate-400">{prod.size} — Embalagem {prod.packaging}</span>
                            </div>
                            <div className="text-right">
                              <span className="font-extrabold text-white text-sm block">R$ {prod.salePrice.toFixed(2)}</span>
                              <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[9px] rounded font-bold mt-1 inline-block">Adicionar</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Resumo do Pedido / Checkout */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                      <div className="space-y-6">
                        <h3 className="text-md font-bold text-white border-b border-slate-800 pb-3">Resumo da Venda</h3>

                        {/* Selecionar Cliente */}
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5">Cliente Comprador</label>
                          <select 
                            value={selectedOrderCustomerId}
                            onChange={(e) => setSelectedOrderCustomerId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                          >
                            <option value="">Selecione um cliente...</option>
                            {(customers.length > 0 ? customers : [
                              { id: '1', name: 'Supermercado São Lucas' },
                              { id: '2', name: 'Restaurante Pampa & Brasa' },
                              { id: '3', name: 'Hamburgueria Joe' }
                            ]).map((cust) => (
                              <option key={cust.id} value={cust.id}>{cust.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Carrinho / Itens */}
                        <div className="space-y-3">
                          <span className="block text-[10px] text-slate-400 uppercase tracking-wide">Itens Selecionados ({cartItems.length})</span>
                          {cartItems.length === 0 ? (
                            <p className="text-xs text-slate-600 italic py-4 text-center">Nenhum molho adicionado ao carrinho.</p>
                          ) : (
                            <div className="space-y-3.5 max-h-48 overflow-y-auto pr-1">
                              {cartItems.map((item) => (
                                <div key={item.id} className="flex justify-between items-start text-xs border-b border-slate-800 pb-2">
                                  <div className="pr-2 truncate">
                                    <h4 className="font-bold text-white truncate">{item.name}</h4>
                                    <div className="flex items-center space-x-2 mt-1">
                                      <span className="text-[10px] text-slate-500">Qtd:</span>
                                      <input 
                                        type="number"
                                        value={item.quantity}
                                        onChange={(e) => updateCartQuantity(item.id, parseInt(e.target.value) || 0)}
                                        className="w-10 bg-slate-950 border border-slate-800 rounded text-center text-white py-0.5 text-[10px]"
                                      />
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="font-semibold text-white block">R$ {((item.salePrice - (item.discountAmount || 0)) * item.quantity).toFixed(2)}</span>
                                    <button 
                                      onClick={() => removeFromCart(item.id)}
                                      className="text-red-400 hover:text-red-500 font-medium text-[9px] mt-1"
                                    >
                                      Remover
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Opções de Pagamento */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5">Pagamento</label>
                            <select 
                              value={orderPaymentMethod}
                              onChange={(e) => setOrderPaymentMethod(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                            >
                              <option value="BOLETO">Boleto Bancário</option>
                              <option value="PIX">PIX à Vista</option>
                              <option value="CARD">Cartão de Crédito</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5">Condição</label>
                            <select 
                              value={orderPaymentTerm}
                              onChange={(e) => setOrderPaymentTerm(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                            >
                              <option value="A_VISTA">À Vista</option>
                              <option value="D15">15 dias</option>
                              <option value="D30">30 dias</option>
                              <option value="D30_60">30/60 dias</option>
                            </select>
                          </div>
                        </div>

                        {/* Desconto Adicional */}
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1">Desconto Total (R$)</label>
                          <input 
                            type="number" 
                            value={orderDiscount}
                            onChange={(e) => setOrderDiscount(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-white"
                          />
                        </div>

                        {/* Notas do Pedido */}
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1">Observações do Pedido</label>
                          <textarea 
                            rows={2}
                            value={orderNotes}
                            onChange={(e) => setOrderNotes(e.target.value)}
                            placeholder="Instruções de envio ou justificativa de descontos..."
                            className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Totais do Checkout */}
                      <div className="pt-6 border-t border-slate-800 mt-6 space-y-4">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>Subtotal dos itens:</span>
                            <span>R$ {getCartSubtotal().toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-xs text-red-400">
                            <span>Desconto total aplicado:</span>
                            <span>- R$ {parseFloat(orderDiscount || '0').toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-md font-extrabold text-white border-t border-slate-800/80 pt-2">
                            <span>Total Líquido:</span>
                            <span className="text-amber-500">R$ {getCartTotal().toFixed(2)}</span>
                          </div>
                        </div>

                        {orderStatusMsg.text && (
                          <div className={`p-3 rounded-lg text-xs flex items-start space-x-2 ${
                            orderStatusMsg.type === 'success' ? 'bg-green-950/40 text-green-400 border border-green-800/50' : 'bg-red-950/40 text-red-400 border border-red-800/50'
                          }`}>
                            {orderStatusMsg.type === 'success' ? <Check className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />}
                            <span>{orderStatusMsg.text}</span>
                          </div>
                        )}

                        <button 
                          onClick={handleCheckoutOrder}
                          disabled={cartItems.length === 0}
                          className="w-full bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white font-extrabold py-3 px-4 rounded-lg shadow-lg shadow-red-500/10 transition-all text-xs cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ShoppingBag className="w-4 h-4 shrink-0" />
                          <span>Finalizar & Salvar Pedido</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* 2.4 Todos os Pedidos / Aprovações de Desconto */}
              {subTab === 'pedidos' && (
                <div className="space-y-6">
                  <h3 className="text-md font-bold text-white">Histórico de Pedidos de Venda</h3>
                  
                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                            <th className="p-4">Código</th>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">Valor Total</th>
                            <th className="p-4">Desconto</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Data</th>
                            {(user.role === 'ADMIN' || user.role === 'GERENTE') && <th className="p-4 text-center">Aprovação (Gerente)</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {(orders.length > 0 ? orders : [
                            { id: '1', code: 'PED-0001', customer: { name: 'Supermercado São Lucas' }, totalAmount: 310.80, discountAmount: 10.00, status: 'DELIVERED', createdAt: new Date().toISOString() },
                            { id: '2', code: 'PED-0002', customer: { name: 'Distribuidora Sabor do Sul' }, totalAmount: 1650.00, discountAmount: 200.00, status: 'AWAITING_APPROVAL', createdAt: new Date().toISOString() },
                          ]).map((ord: any) => (
                            <tr key={ord.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                              <td className="p-4 font-extrabold text-white">{ord.code}</td>
                              <td className="p-4 text-slate-300 font-medium">{ord.customer?.name}</td>
                              <td className="p-4 font-bold text-green-400">R$ {ord.totalAmount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                              <td className="p-4 text-red-400">R$ {ord.discountAmount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                              <td className="p-4">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  ord.status === 'DELIVERED' || ord.status === 'APPROVED' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : ord.status === 'AWAITING_APPROVAL' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                }`}>
                                  {ord.status === 'AWAITING_APPROVAL' ? 'Aguardando Aprovação' : ord.status === 'DELIVERED' ? 'Entregue' : ord.status === 'APPROVED' ? 'Aprovado' : ord.status}
                                </span>
                              </td>
                              <td className="p-4 text-slate-500">{new Date(ord.createdAt).toLocaleDateString('pt-BR')}</td>
                              {(user.role === 'ADMIN' || user.role === 'GERENTE') && (
                                <td className="p-4 text-center">
                                  {ord.status === 'AWAITING_APPROVAL' ? (
                                    <div className="flex justify-center space-x-2">
                                      <button 
                                        onClick={() => handleApproveOrder(ord.id, 'APPROVED')}
                                        className="bg-green-500/10 hover:bg-green-500 hover:text-slate-950 text-green-400 text-[10px] font-extrabold px-3 py-1.5 rounded cursor-pointer transition-all border border-green-500/20"
                                      >
                                        Aprovar
                                      </button>
                                      <button 
                                        onClick={() => handleApproveOrder(ord.id, 'REJECTED')}
                                        className="bg-red-500/10 hover:bg-red-500 hover:text-slate-950 text-red-400 text-[10px] font-extrabold px-3 py-1.5 rounded cursor-pointer transition-all border border-red-500/20"
                                      >
                                        Rejeitar
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-[10px] text-slate-500 italic">Processado</span>
                                  )}
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 2.5 Expedição e Logística */}
              {subTab === 'logistica' && (
                <div className="space-y-6">
                  <h3 className="text-md font-bold text-white">Despacho de Cargas & Distribuição</h3>
                  
                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                            <th className="p-4">Pedido</th>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">Valor</th>
                            <th className="p-4">Rota de Entrega</th>
                            <th className="p-4">Veículo / Motorista</th>
                            <th className="p-4">Status Logístico</th>
                            <th className="p-4 text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.filter((ord: any) => 
                            ord.status === 'APPROVED' || 
                            ord.status === 'PRODUCTION_DONE' || 
                            ord.status === 'DISPATCH' || 
                            ord.status === 'OUT_FOR_DELIVERY' || 
                            ord.status === 'DELIVERED'
                          ).length === 0 ? (
                            <tr>
                              <td colSpan={7} className="p-8 text-center text-slate-500 italic">
                                Nenhum pedido liberado para expedição ou entrega no momento.
                              </td>
                            </tr>
                          ) : (
                            orders.filter((ord: any) => 
                              ord.status === 'APPROVED' || 
                              ord.status === 'PRODUCTION_DONE' || 
                              ord.status === 'DISPATCH' || 
                              ord.status === 'OUT_FOR_DELIVERY' || 
                              ord.status === 'DELIVERED'
                            ).map((ord: any) => (
                              <tr key={ord.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                                <td className="p-4 font-extrabold text-white">{ord.code}</td>
                                <td className="p-4 text-slate-300 font-medium">{ord.customer?.name}</td>
                                <td className="p-4 font-bold text-slate-300 font-mono">R$ {ord.totalAmount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                                <td className="p-4 text-slate-400 font-semibold">{ord.deliveryRoute || <span className="text-slate-600 italic">Não definida</span>}</td>
                                <td className="p-4 text-slate-400">
                                  {ord.vehiclePlate ? (
                                    <span>{ord.vehiclePlate} - {ord.driverName}</span>
                                  ) : (
                                    <span className="text-slate-600 italic">Não designado</span>
                                  )}
                                </td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                    ord.deliveryStatus === 'DELIVERED' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                                    ord.deliveryStatus === 'DISPATCHED' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                                    'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                  }`}>
                                    {ord.deliveryStatus === 'DELIVERED' ? 'Entregue' : 
                                     ord.deliveryStatus === 'DISPATCHED' ? 'Em Trânsito' : 
                                     'Aguardando Despacho'}
                                  </span>
                                </td>
                                <td className="p-4 text-center">
                                  {hasPermission('orders.update') && (
                                    <div className="flex justify-center space-x-2">
                                      {(!ord.deliveryStatus || ord.deliveryStatus === 'PENDING' || ord.deliveryStatus === 'READY_TO_DISPATCH') ? (
                                        <button 
                                          onClick={() => handleOpenDispatchModal(ord)}
                                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-[10px] font-extrabold px-3 py-1.5 rounded cursor-pointer transition-all"
                                        >
                                          Despachar Carga
                                        </button>
                                      ) : ord.deliveryStatus === 'DISPATCHED' ? (
                                        <button 
                                          onClick={() => handleUpdateDeliveryStatus(ord.id, 'DELIVERED')}
                                          className="bg-green-500 hover:bg-green-600 text-slate-950 text-[10px] font-extrabold px-3 py-1.5 rounded cursor-pointer transition-all"
                                        >
                                          Confirmar Entrega
                                        </button>
                                      ) : (
                                        <span className="text-[10px] text-slate-500 italic">Finalizado</span>
                                      )}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 3: PRODUTOS / CATÁLOGO */}
          {activeTab === 'produtos' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-md font-bold text-white">Catálogo de Sabores, Embalagens e Fichas Técnicas</h2>
                {hasPermission('products.create') && (
                  <button 
                    onClick={() => setShowAddProduct(true)}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Cadastrar Novo Molho</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(products.length > 0 ? products : [
                  { id: '1', name: 'Molho de Pimenta Extra Forte', category: 'HOT_SAUCE', flavor: 'Pimenta Habanero', size: '150ML', packaging: 'GLASS', internalCode: 'MOL-PIM-150', salePrice: 14.90, costPrice: 4.50, description: 'Molho artesanal de pimenta habanero de alta pungência.' },
                  { id: '2', name: 'Molho Barbecue Original', category: 'BARBECUE', flavor: 'Fumê Defumado', size: '250ML', packaging: 'PET', internalCode: 'MOL-BAR-250', salePrice: 16.50, costPrice: 5.10, description: 'Molho barbecue encorpado defumado.' }
                ]).map((prod: any) => (
                  <div key={prod.id} className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm relative overflow-hidden group">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-br from-red-600/10 to-transparent rounded-bl-full"></div>
                    <div>
                      <span className="px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-extrabold uppercase rounded">{prod.category}</span>
                      <h3 className="font-extrabold text-white text-md mt-3 group-hover:text-amber-400 transition-all">{prod.name}</h3>
                      <p className="text-slate-500 text-[11px] mt-1 line-clamp-2">{prod.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-[11px] border-t border-slate-800/80 pt-3">
                      <div><span className="text-slate-500 block">Embalagem:</span> <span className="text-slate-300 font-bold uppercase">{prod.packaging} ({prod.size})</span></div>
                      <div><span className="text-slate-500 block">Cod. Interno:</span> <span className="text-slate-300 font-bold">{prod.internalCode}</span></div>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-800/80 pt-3">
                      <div>
                        <span className="text-slate-500 text-[9px] block">PREÇO VAREJO</span>
                        <span className="font-extrabold text-amber-500 text-lg">R$ {prod.salePrice?.toFixed(2)}</span>
                      </div>
                      {(user.role === 'ADMIN' || user.role === 'GERENTE') && (
                        <div className="text-right">
                          <span className="text-slate-500 text-[9px] block">CUSTO FABRICA</span>
                          <span className="font-bold text-slate-400">R$ {prod.costPrice?.toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                    {hasPermission('products.update') && (
                      <div className="border-t border-slate-800/80 pt-3">
                        <button 
                          onClick={() => handleOpenRecipeModal(prod)}
                          className="w-full bg-slate-800/60 hover:bg-slate-700/80 hover:text-amber-400 text-slate-300 border border-slate-700/40 font-bold text-[10px] py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                        >
                          <ClipboardList className="w-3.5 h-3.5" />
                          <span>Gerenciar Ficha Técnica (BOM)</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: ESTOQUE */}
          {activeTab === 'estoque' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-md font-bold text-white">Almoxarifado & Insumos de Fábrica</h2>
                {hasPermission('stock.adjust') && (
                  <button 
                    onClick={() => setShowAddStockMovement(true)}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>Lançar Entrada / Ajuste</span>
                  </button>
                )}
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                        <th className="p-4">Insumo / Item</th>
                        <th className="p-4">Categoria</th>
                        <th className="p-4">Quantidade em Estoque</th>
                        <th className="p-4">Unidade</th>
                        <th className="p-4">Estoque Mínimo</th>
                        <th className="p-4">Status de Alerta</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(stockItems.length > 0 ? stockItems : [
                        { id: '1', name: 'Pimenta Habanero Fresca', type: 'RAW_MATERIAL', quantity: 12.0, unit: 'KG', minStock: 30.0 },
                        { id: '2', name: 'Tomate Italiano Maduro', type: 'RAW_MATERIAL', quantity: 450.0, unit: 'KG', minStock: 100.0 },
                        { id: '3', name: 'Frasco de Vidro 150ml (Pimenta)', type: 'PACKAGING', quantity: 180.0, unit: 'UNIT', minStock: 300.0 },
                        { id: '4', name: 'Tampas Pretas de Rosca', type: 'PACKAGING', quantity: 2000.0, unit: 'UNIT', minStock: 500.0 },
                      ]).map((st: any) => {
                        const isCritical = st.quantity <= st.minStock;
                        return (
                          <tr key={st.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                            <td className="p-4 font-bold text-white">{st.name}</td>
                            <td className="p-4 text-slate-400 uppercase">{st.type === 'RAW_MATERIAL' ? 'Matéria-Prima' : 'Embalagem'}</td>
                            <td className={`p-4 font-extrabold text-sm ${isCritical ? 'text-red-500' : 'text-slate-300'}`}>{st.quantity}</td>
                            <td className="p-4 text-slate-400 uppercase">{st.unit}</td>
                            <td className="p-4 text-slate-500">{st.minStock} {st.unit}</td>
                            <td className="p-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                                isCritical ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse' : 'bg-green-500/10 text-green-400 border border-green-500/20'
                              }`}>
                                {isCritical ? 'Estoque Baixo' : 'Seguro'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PRODUÇÃO */}
          {activeTab === 'producao' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex border-b border-slate-800 pb-px mb-6">
                {[
                  { id: 'op', label: 'Ordens de Produção (Fabricação)' },
                  { id: 'lotes', label: 'Controle de Lotes (Rastreabilidade)' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setSubTab(sub.id)}
                    className={`px-6 py-3 font-semibold text-sm border-b-2 cursor-pointer transition-all ${
                      subTab === sub.id || (!subTab && sub.id === 'op')
                        ? 'border-amber-500 text-amber-500 font-bold' 
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {/* 5.1 Ordens de Produção */}
              {(subTab === 'op' || !subTab) && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-bold text-white">Ordens de Produção em Fabricação</h3>
                    {hasPermission('production.create') && (
                      <button 
                        onClick={() => setShowAddProductionOrder(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Gerar Nova Ordem de Produção</span>
                      </button>
                    )}
                  </div>

                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                            <th className="p-4">Código</th>
                            <th className="p-4">Molho / Sabor</th>
                            <th className="p-4">Quantidade Projetada</th>
                            <th className="p-4">Pedido Vinculado</th>
                            <th className="p-4">Status da Produção</th>
                            <th className="p-4">Ação</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(productionOrders.length > 0 ? productionOrders : [
                            { id: '1', code: 'OP-0001', product: { name: 'Molho de Pimenta Extra Forte' }, quantity: 500, order: { code: 'PED-0003' }, status: 'IN_PRODUCTION' },
                            { id: '2', code: 'OP-0002', product: { name: 'Molho Barbecue Original' }, quantity: 1000, order: null, status: 'AWAITING' },
                          ]).map((op: any) => (
                            <tr key={op.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                              <td className="p-4 font-extrabold text-white">{op.code}</td>
                              <td className="p-4 text-slate-300 font-semibold">{op.product?.name}</td>
                              <td className="p-4 text-slate-300">{op.quantity} UN</td>
                              <td className="p-4 text-slate-500 font-bold">{op.order?.code || 'Demanda de Estoque'}</td>
                              <td className="p-4">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  op.status === 'IN_PRODUCTION' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse' : op.status === 'FINISHED' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-slate-800 text-slate-400'
                                }`}>
                                  {op.status === 'AWAITING' ? 'Aguardando Início' : op.status === 'IN_PRODUCTION' ? 'Mistura & Envase' : op.status}
                                </span>
                              </td>
                              <td className="p-4">
                                {op.status === 'IN_PRODUCTION' && hasPermission('production.update') ? (
                                  <button 
                                    onClick={() => {
                                      setNewBatchData({
                                        ...newBatchData,
                                        productName: op.product?.name || '',
                                        quantityProduced: String(op.quantity),
                                        responsibleName: user.name
                                      });
                                      setShowAddBatch(true);
                                    }}
                                    className="bg-green-500 hover:bg-green-600 text-slate-950 px-3 py-1 rounded text-[10px] font-extrabold transition-all cursor-pointer"
                                  >
                                    Finalizar Produção (Gerar Lote)
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-slate-500 italic">Nenhuma ação</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 5.2 Controle de Lotes */}
              {subTab === 'lotes' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-bold text-white">Lotes de Molho Finalizados & Rastreabilidade</h3>
                    {(user.role === 'ADMIN' || user.role === 'PRODUCAO') && (
                      <button 
                        onClick={() => setShowAddBatch(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Registrar Novo Lote Manual</span>
                      </button>
                    )}
                  </div>

                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                            <th className="p-4">Código Lote</th>
                            <th className="p-4">Produto</th>
                            <th className="p-4">Produzido</th>
                            <th className="p-4">Perdas</th>
                            <th className="p-4">Data de Fabr.</th>
                            <th className="p-4">Data de Validade</th>
                            <th className="p-4">Responsável</th>
                            <th className="p-4 text-center">Laudo Qualidade (ANVISA)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(productionBatches.length > 0 ? productionBatches : [
                            { id: '1', batchCode: 'LOTE-2026-BAR-12', productName: 'Molho Barbecue Original', quantityProduced: 980, losses: 20, mfgDate: new Date().toISOString(), expDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), responsibleName: 'Roberto Chefe', qualityCheck: { status: 'APPROVED' } }
                          ]).map((batch: any) => (
                            <tr key={batch.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                              <td className="p-4 font-extrabold text-amber-500">{batch.batchCode}</td>
                              <td className="p-4 font-semibold text-white">{batch.productName}</td>
                              <td className="p-4 text-slate-300 font-bold">{batch.quantityProduced} UN</td>
                              <td className="p-4 text-red-400 font-bold">{batch.losses || 0} UN</td>
                              <td className="p-4 text-slate-400">{new Date(batch.mfgDate).toLocaleDateString('pt-BR')}</td>
                              <td className="p-4 text-slate-400 font-bold">{new Date(batch.expDate).toLocaleDateString('pt-BR')}</td>
                              <td className="p-4 text-slate-400">{batch.responsibleName}</td>
                              <td className="p-4 text-center">
                                {batch.qualityCheck ? (
                                  <button
                                    onClick={() => handleOpenQCModal(batch)}
                                    className={`px-2.5 py-1 rounded text-[10px] font-extrabold border cursor-pointer transition-all ${
                                      batch.qualityCheck.status === 'APPROVED'
                                        ? 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20'
                                        : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                                    }`}
                                  >
                                    {batch.qualityCheck.status === 'APPROVED' ? 'Aprovado CQ' : 'Reprovado CQ'}
                                  </button>
                                ) : (
                                  hasPermission('production.update') ? (
                                    <button
                                      onClick={() => handleOpenQCModal(batch)}
                                      className="bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 text-amber-400 border border-amber-500/20 text-[10px] font-extrabold px-3 py-1.5 rounded cursor-pointer transition-all"
                                    >
                                      Laudar Qualidade
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-500 italic">Pendente</span>
                                  )
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 6: FINANCEIRO */}
          {activeTab === 'financeiro' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-md font-bold text-white">Contas a Receber (Faturamento de Vendas)</h2>

              <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                        <th className="p-4">Cliente</th>
                        <th className="p-4">Vencimento</th>
                        <th className="p-4">Forma de Pag.</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Valor Faturado</th>
                        <th className="p-4 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(receivables.length > 0 ? receivables : [
                        { id: '1', customer: { name: 'Supermercado São Lucas' }, dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), paymentMethod: 'BOLETO', status: 'OPEN', amount: 300.80 },
                        { id: '2', customer: { name: 'Julio Cesar de Oliveira' }, dueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), paymentMethod: 'BOLETO', status: 'OVERDUE', amount: 550.00 },
                      ]).map((rec: any) => (
                        <tr key={rec.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                          <td className="p-4 font-bold text-white">{rec.customer?.name}</td>
                          <td className="p-4 text-slate-400">{new Date(rec.dueDate).toLocaleDateString('pt-BR')}</td>
                          <td className="p-4 text-slate-400 uppercase">{rec.paymentMethod}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              rec.status === 'PAID' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : rec.status === 'OVERDUE' ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}>
                              {rec.status === 'OPEN' ? 'Em Aberto' : rec.status === 'OVERDUE' ? 'Inadimplente' : 'Liquidado'}
                            </span>
                          </td>
                          <td className="p-4 font-bold text-green-400">R$ {rec.amount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                          <td className="p-4 text-right">
                            {rec.status !== 'PAID' ? (
                              <button 
                                onClick={async () => {
                                  const token = localStorage.getItem('token');
                                  try {
                                    await fetch(`${API_BASE}/financial/receivables/${rec.id}/pay`, {
                                      method: 'POST',
                                      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
                                    });
                                    fetchData();
                                  } catch {
                                    setReceivables(receivables.map(r => r.id === rec.id ? { ...r, status: 'PAID' } : r));
                                  }
                                }}
                                className="bg-green-500 hover:bg-green-600 text-slate-950 text-[10px] font-extrabold px-3 py-1.5 rounded cursor-pointer transition-all"
                              >
                                Liquidar Pagamento
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic">Pago</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: ADMINISTRAÇÃO */}
          {activeTab === 'admin' && (
            <div className="space-y-6 animate-fade-in">
              {/* Sub-Navegação de Administração */}
              <div className="flex border-b border-slate-800 pb-px mb-6">
                {[
                  { id: 'usuarios', label: 'Usuários do Sistema' },
                  { id: 'cargos', label: 'Cargos & Controle de Acesso (Telas/Ações)' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setAdminSubTab(sub.id)}
                    className={`px-6 py-3 font-semibold text-sm border-b-2 cursor-pointer transition-all ${
                      adminSubTab === sub.id 
                        ? 'border-amber-500 text-amber-500 font-bold' 
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {adminSubTab === 'usuarios' ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-md font-bold text-white">Configurações Gerais & Gestão de Usuários</h2>
                    {hasPermission('users.create') && (
                      <button 
                        onClick={() => setShowAddUser(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Cadastrar Novo Usuário</span>
                      </button>
                    )}
                  </div>

                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                            <th className="p-4">Nome completo</th>
                            <th className="p-4">E-mail corporativo</th>
                            <th className="p-4">Cargo / Acesso</th>
                            <th className="p-4">Status da Conta</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(systemUsers.length > 0 ? systemUsers : [
                            { id: '1', name: 'Carlos Vendedor', email: 'vendedor@molho.com', role: 'VENDEDOR', status: 'ACTIVE' },
                            { id: '2', name: 'Roberto Chefe', email: 'producao@molho.com', role: 'PRODUCAO', status: 'ACTIVE' }
                          ]).map((u: any) => (
                            <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                              <td className="p-4 font-bold text-white">{u.name}</td>
                              <td className="p-4 text-slate-400">{u.email}</td>
                              <td className="p-4 text-slate-300 font-semibold">{u.role}</td>
                              <td className="p-4">
                                <span className="px-2 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-bold rounded">
                                  {u.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-md font-bold text-white">Controle de Cargos e Permissões</h2>
                      <p className="text-xs text-slate-400 mt-1">Defina quais telas e ações cada cargo pode acessar no sistema (Visualizar, Criar, Editar, Aprovar).</p>
                    </div>
                    {hasPermission('users.create') && (
                      <button 
                        onClick={() => {
                          setNewRoleData({ name: '', description: '', permissionIds: [] });
                          setShowAddRole(true);
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Criar Novo Cargo</span>
                      </button>
                    )}
                  </div>

                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                            <th className="p-4 w-1/4">Nome do Cargo</th>
                            <th className="p-4 w-1/4">Descrição</th>
                            <th className="p-4 w-2/5">Permissões de Acesso (Telas & Ações)</th>
                            <th className="p-4 text-center w-1/6">Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(systemRoles.length > 0 ? systemRoles : [
                            { id: '1', name: 'ADMIN', description: 'Acesso total irrestrito a todas as telas do sistema.', permissions: [] },
                            { id: '2', name: 'GERENTE', description: 'Gerencia vendas, aprova pedidos e acompanha a fábrica.', permissions: [] }
                          ]).map((r: any) => {
                            const isLocked = r.name === 'ADMIN';
                            return (
                              <tr key={r.id} className="border-b border-slate-800/50 hover:bg-slate-900/30">
                                <td className="p-4 font-bold text-white flex items-center space-x-2">
                                  <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-extrabold">{r.name}</span>
                                </td>
                                <td className="p-4 text-slate-400 text-xs">{r.description || 'Nenhuma descrição fornecida.'}</td>
                                <td className="p-4">
                                  {isLocked ? (
                                    <span className="text-[10px] text-green-400 font-extrabold bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded">ACESSO IRRESTRITO TOTAL</span>
                                  ) : (
                                    <div className="flex flex-wrap gap-1.5 max-w-lg">
                                      {r.permissions && r.permissions.length > 0 ? (
                                        r.permissions.map((rp: any) => (
                                          <span 
                                            key={rp.permission.id || rp.permission.name} 
                                            className="px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 text-[9px] rounded font-medium"
                                            title={rp.permission.description}
                                          >
                                            {rp.permission.description || rp.permission.name}
                                          </span>
                                        ))
                                      ) : (
                                        <span className="text-slate-500 italic text-[10px]">Nenhuma permissão vinculada.</span>
                                      )}
                                    </div>
                                  )}
                                </td>
                                <td className="p-4 text-center">
                                  {isLocked ? (
                                    <span className="text-[10px] text-slate-500 italic font-medium">Bloqueado</span>
                                  ) : (
                                    hasPermission('users.create') && (
                                      <button
                                        onClick={() => {
                                          setEditingRole(r);
                                          const pIds = r.permissions ? r.permissions.map((rp: any) => rp.permission.id || rp.permission.name) : [];
                                          setNewRoleData({
                                            name: r.name,
                                            description: r.description || '',
                                            permissionIds: pIds
                                          });
                                          setShowEditRole(true);
                                        }}
                                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-[10px] font-extrabold px-3 py-1.5 rounded cursor-pointer transition-all"
                                      >
                                        Editar Permissões
                                      </button>
                                    )
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </main>
      </section>

      {/* ======================================================== */}
      {/* CADASTROS MODAIS / DIALOG POPUPS */}
      {/* ======================================================== */}

      {/* MODAL 1: CADASTRAR CLIENTE */}
      {showAddCustomer && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-5xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Cadastrar Novo Cliente</h3>
                  <p className="text-xs text-slate-400 mt-1">Insira os dados cadastrais da empresa ou pessoa física para o faturamento comercial.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddCustomer(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Tipo Cliente</label>
                  <select 
                    value={newCustData.type}
                    onChange={(e) => setNewCustData({ ...newCustData, type: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  >
                    <option value="PJ">Pessoa Jurídica (CNPJ)</option>
                    <option value="PF">Pessoa Física (CPF)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">CPF / CNPJ</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Somente números"
                    value={newCustData.docNumber}
                    onChange={(e) => setNewCustData({ ...newCustData, docNumber: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Razão Social / Nome</label>
                  <input 
                    type="text" 
                    required
                    value={newCustData.name}
                    onChange={(e) => setNewCustData({ ...newCustData, name: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome Fantasia</label>
                  <input 
                    type="text" 
                    value={newCustData.tradeName}
                    onChange={(e) => setNewCustData({ ...newCustData, tradeName: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">WhatsApp</label>
                  <input 
                    type="text" 
                    placeholder="(00) 90000-0000"
                    value={newCustData.whatsapp}
                    onChange={(e) => setNewCustData({ ...newCustData, whatsapp: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">E-mail</label>
                  <input 
                    type="email" 
                    value={newCustData.email}
                    onChange={(e) => setNewCustData({ ...newCustData, email: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Segmento</label>
                  <select 
                    value={newCustData.segment}
                    onChange={(e) => setNewCustData({ ...newCustData, segment: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  >
                    <option value="RETAIL">Varejo</option>
                    <option value="WHOLESALE">Atacado</option>
                    <option value="MARKET">Supermercado</option>
                    <option value="RESTAURANT">Restaurante</option>
                    <option value="SNACKBAR">Lanchonete</option>
                    <option value="DISTRIBUTOR">Distribuidor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Cidade</label>
                  <input 
                    type="text" 
                    value={newCustData.city}
                    onChange={(e) => setNewCustData({ ...newCustData, city: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Estado (UF)</label>
                  <input 
                    type="text" 
                    value={newCustData.state}
                    onChange={(e) => setNewCustData({ ...newCustData, state: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Limite Crédito (R$)</label>
                  <input 
                    type="number" 
                    value={newCustData.creditLimit}
                    onChange={(e) => setNewCustData({ ...newCustData, creditLimit: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddCustomer(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Salvar Cadastro de Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CADASTRAR LEAD */}
      {showAddLead && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Novo Lead / Oportunidade</h3>
                  <p className="text-xs text-slate-400 mt-1">Cadastre potenciais compradores no funil de vendas para follow-up comercial.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddLead(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome do Contato</label>
                <input 
                  type="text" 
                  required
                  value={newLeadData.name}
                  onChange={(e) => setNewLeadData({ ...newLeadData, name: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Empresa / Lanchonete</label>
                <input 
                  type="text" 
                  value={newLeadData.company}
                  onChange={(e) => setNewLeadData({ ...newLeadData, company: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Telefone</label>
                  <input 
                    type="text" 
                    value={newLeadData.phone}
                    onChange={(e) => setNewLeadData({ ...newLeadData, phone: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Cidade</label>
                  <input 
                    type="text" 
                    value={newLeadData.city}
                    onChange={(e) => setNewLeadData({ ...newLeadData, city: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddLead(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Criar Oportunidade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CADASTRAR PRODUTO */}
      {showAddProduct && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <Flame className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Cadastrar Novo Molho</h3>
                  <p className="text-xs text-slate-400 mt-1">Insira um novo produto alimentício no portfólio oficial de molhos e crie a tabela base.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddProduct(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome do Molho</label>
                <input 
                  type="text" 
                  required
                  value={newProdData.name}
                  onChange={(e) => setNewProdData({ ...newProdData, name: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Cod. Interno</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. MOL-BAR-250"
                    value={newProdData.internalCode}
                    onChange={(e) => setNewProdData({ ...newProdData, internalCode: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Tamanho / Vol.</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. 150ML, 250ML, 1L"
                    value={newProdData.size}
                    onChange={(e) => setNewProdData({ ...newProdData, size: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Preço Custo (R$)</label>
                  <input 
                    type="number" 
                    required
                    value={newProdData.costPrice}
                    onChange={(e) => setNewProdData({ ...newProdData, costPrice: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Preço Venda (R$)</label>
                  <input 
                    type="number" 
                    required
                    value={newProdData.salePrice}
                    onChange={(e) => setNewProdData({ ...newProdData, salePrice: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Salvar Produto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: LANÇAR MOVIMENTAÇÃO DE ESTOQUE */}
      {showAddStockMovement && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Lançar Entrada ou Saída de Insumo</h3>
                  <p className="text-xs text-slate-400 mt-1">Lançamento de movimentações físicas de matéria-prima e frascos de envase no almoxarifado.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddStockMovement(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStockMovement} className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Selecione o Insumo</label>
                <select 
                  required
                  value={newMovementData.stockItemId}
                  onChange={(e) => setNewMovementData({ ...newMovementData, stockItemId: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                >
                  <option value="">Selecione...</option>
                  {(stockItems.length > 0 ? stockItems : [
                    { id: '1', name: 'Pimenta Habanero Fresca' },
                    { id: '2', name: 'Tomate Italiano Maduro' },
                    { id: '3', name: 'Frasco de Vidro 150ml (Pimenta)' }
                  ]).map((st) => (
                    <option key={st.id} value={st.id}>{st.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Quantidade</label>
                  <input 
                    type="number" 
                    required
                    placeholder="Use sinal de - para saídas"
                    value={newMovementData.quantity}
                    onChange={(e) => setNewMovementData({ ...newMovementData, quantity: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Motivo / Origem</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. COMPRA NF-12, PERDA"
                    value={newMovementData.reason}
                    onChange={(e) => setNewMovementData({ ...newMovementData, reason: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddStockMovement(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Registrar Movimentação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: GERAR ORDEM DE PRODUÇÃO */}
      {showAddProductionOrder && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Gerar Nova Ordem de Produção</h3>
                  <p className="text-xs text-slate-400 mt-1">Dispare novas ordens de fabricação para equilibrar a demanda de pedidos comerciais ou estoque preventivo.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddProductionOrder(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProductionOrder} className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Molho para Fabricar</label>
                <select 
                  required
                  value={newProductionOrderData.productId}
                  onChange={(e) => setNewProductionOrderData({ ...newProductionOrderData, productId: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                >
                  <option value="">Selecione...</option>
                  {(products.length > 0 ? products : [
                    { id: '1', name: 'Molho de Pimenta Extra Forte' },
                    { id: '2', name: 'Molho Barbecue Original' }
                  ]).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Quantidade a Produzir (Frascos)</label>
                <input 
                  type="number" 
                  required
                  value={newProductionOrderData.quantity}
                  onChange={(e) => setNewProductionOrderData({ ...newProductionOrderData, quantity: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                />
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddProductionOrder(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Disparar Fabricação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: FINALIZAR LOTE DE PRODUÇÃO */}
      {showAddBatch && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Fechar Lote de Produção & Rastreabilidade</h3>
                  <p className="text-xs text-slate-400 mt-1">Associe o código serial do lote fabricado, registre a data de validade alimentar e perdas.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddBatch(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Código Lote</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. LOTE-2026-PIM-01"
                    value={newBatchData.batchCode}
                    onChange={(e) => setNewBatchData({ ...newBatchData, batchCode: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Molho Produzido</label>
                  <input 
                    type="text" 
                    required
                    value={newBatchData.productName}
                    onChange={(e) => setNewBatchData({ ...newBatchData, productName: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Quantidade Finalizada</label>
                  <input 
                    type="number" 
                    required
                    value={newBatchData.quantityProduced}
                    onChange={(e) => setNewBatchData({ ...newBatchData, quantityProduced: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Perdas Envasadora</label>
                  <input 
                    type="number" 
                    required
                    value={newBatchData.losses}
                    onChange={(e) => setNewBatchData({ ...newBatchData, losses: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Data de Validade</label>
                  <input 
                    type="date" 
                    required
                    value={newBatchData.expDate}
                    onChange={(e) => setNewBatchData({ ...newBatchData, expDate: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Chefe Responsável</label>
                  <input 
                    type="text" 
                    required
                    value={newBatchData.responsibleName}
                    onChange={(e) => setNewBatchData({ ...newBatchData, responsibleName: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddBatch(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Concluir & Liberar Lote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 7: CADASTRAR USUÁRIO */}
      {showAddUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Cadastrar Novo Usuário</h3>
                  <p className="text-xs text-slate-400 mt-1">Crie credenciais de acesso corporativo e vincule o cargo para atribuição automática de permissões.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddUser(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome Completo</label>
                <input 
                  type="text" 
                  required
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">E-mail Corporativo</label>
                <input 
                  type="email" 
                  required
                  value={newUserData.email}
                  onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Senha Inicial</label>
                  <input 
                    type="password" 
                    required
                    value={newUserData.password}
                    onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Cargo / Perfil</label>
                  <select 
                    required
                    value={newUserData.roleId}
                    onChange={(e) => setNewUserData({ ...newUserData, roleId: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200"
                  >
                    <option value="">Selecione um cargo...</option>
                    {(systemRoles.length > 0 ? systemRoles : [
                      { id: '1', name: 'GERENTE' },
                      { id: '2', name: 'VENDEDOR' },
                      { id: '3', name: 'PRODUCAO' },
                      { id: '4', name: 'ESTOQUE' }
                    ]).map((role) => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddUser(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Criar Usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 8: CRIAR NOVO CARGO */}
      {showAddRole && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2 animate-fade-in">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <Shield className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Criar Novo Cargo</h3>
                  <p className="text-xs text-slate-400 mt-1">Insira o nome do cargo e marque quais telas e ações ele poderá visualizar, criar e editar.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddRole(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome do Cargo</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. SUPERVISOR"
                    value={newRoleData.name}
                    onChange={(e) => setNewRoleData({ ...newRoleData, name: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Descrição do Cargo</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Acesso comercial estendido, mas sem financeiro."
                    value={newRoleData.description}
                    onChange={(e) => setNewRoleData({ ...newRoleData, description: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Selecione as Permissões de Acesso</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[45vh] overflow-y-auto pr-2">
                  {[
                    { id: 'comercial', label: 'Comercial (Clientes & Leads)', permissions: ['customers.view', 'customers.create', 'customers.update', 'customers.export', 'leads.view', 'leads.create', 'leads.update', 'orders.create', 'orders.update'] },
                    { id: 'produtos', label: 'Produtos (Molhos & Preços)', permissions: ['products.view', 'products.create', 'products.update'] },
                    { id: 'estoque', label: 'Estoque & Almoxarifado', permissions: ['stock.view', 'stock.adjust'] },
                    { id: 'producao', label: 'Fábrica & Produção', permissions: ['production.view', 'production.create', 'production.update'] },
                    { id: 'financeiro', label: 'Financeiro & Liquidar Títulos', permissions: ['financial.view', 'financial.update'] },
                    { id: 'admin', label: 'Configurações e Aprovações (Limites)', permissions: ['users.view', 'users.create', 'users.update', 'users.delete', 'settings.update', 'orders.approve', 'orders.cancel', 'reports.view'] }
                  ].map((group) => (
                    <div key={group.id} className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                      <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-wide">{group.label}</h4>
                      <div className="space-y-3">
                        {systemPermissions.filter(p => group.permissions.includes(p.name)).map((perm) => {
                          const isChecked = newRoleData.permissionIds.includes(perm.id || perm.name);
                          return (
                            <label key={perm.id || perm.name} className="flex items-start space-x-3 cursor-pointer group select-none">
                              <input 
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => togglePermission(perm.id || perm.name)}
                                className="mt-0.5 rounded border-slate-800 text-amber-500 focus:ring-amber-500/20 bg-slate-950 w-4 h-4 shrink-0 transition-all cursor-pointer accent-amber-500"
                              />
                              <div className="text-xs">
                                <span className={`font-semibold block transition-colors ${isChecked ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{perm.description || perm.name}</span>
                                <span className="text-[10px] text-slate-500">{perm.name}</span>
                              </div>
                            </label>
                          );
                        })}
                        {systemPermissions.filter(p => group.permissions.includes(p.name)).length === 0 && (
                          <span className="text-[10px] text-slate-600 italic">Carregando permissões...</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowAddRole(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Salvar Novo Cargo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 9: EDITAR PERMISSÕES DO CARGO */}
      {showEditRole && editingRole && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2 animate-fade-in">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <Shield className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Editar Permissões do Cargo: <span className="text-amber-500">{editingRole.name}</span></h3>
                  <p className="text-xs text-slate-400 mt-1">Selecione quais telas e ações este cargo tem permissão para visualizar, criar, editar e excluir no sistema.</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowEditRole(false);
                  setEditingRole(null);
                }} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateRole} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome do Cargo</label>
                  <input 
                    type="text" 
                    required
                    disabled
                    placeholder="e.g. SUPERVISOR"
                    value={newRoleData.name}
                    onChange={(e) => setNewRoleData({ ...newRoleData, name: e.target.value })}
                    className="w-full bg-slate-950/20 border border-slate-800/40 rounded-2xl px-5 py-4 text-sm text-slate-500 focus:outline-none transition-all cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Descrição do Cargo</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Acesso comercial estendido, mas sem financeiro."
                    value={newRoleData.description}
                    onChange={(e) => setNewRoleData({ ...newRoleData, description: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 focus:bg-slate-950 transition-all duration-200 placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Selecione as Permissões de Acesso</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[45vh] overflow-y-auto pr-2">
                  {[
                    { id: 'comercial', label: 'Comercial (Clientes & Leads)', permissions: ['customers.view', 'customers.create', 'customers.update', 'customers.export', 'leads.view', 'leads.create', 'leads.update', 'orders.create', 'orders.update'] },
                    { id: 'produtos', label: 'Produtos (Molhos & Preços)', permissions: ['products.view', 'products.create', 'products.update'] },
                    { id: 'estoque', label: 'Estoque & Almoxarifado', permissions: ['stock.view', 'stock.adjust'] },
                    { id: 'producao', label: 'Fábrica & Produção', permissions: ['production.view', 'production.create', 'production.update'] },
                    { id: 'financeiro', label: 'Financeiro & Liquidar Títulos', permissions: ['financial.view', 'financial.update'] },
                    { id: 'admin', label: 'Configurações e Aprovações (Limites)', permissions: ['users.view', 'users.create', 'users.update', 'users.delete', 'settings.update', 'orders.approve', 'orders.cancel', 'reports.view'] }
                  ].map((group) => (
                    <div key={group.id} className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                      <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-wide">{group.label}</h4>
                      <div className="space-y-3">
                        {systemPermissions.filter(p => group.permissions.includes(p.name)).map((perm) => {
                          const isChecked = newRoleData.permissionIds.includes(perm.id || perm.name);
                          return (
                            <label key={perm.id || perm.name} className="flex items-start space-x-3 cursor-pointer group select-none">
                              <input 
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => togglePermission(perm.id || perm.name)}
                                className="mt-0.5 rounded border-slate-800 text-amber-500 focus:ring-amber-500/20 bg-slate-950 w-4 h-4 shrink-0 transition-all cursor-pointer accent-amber-500"
                              />
                              <div className="text-xs">
                                <span className={`font-semibold block transition-colors ${isChecked ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{perm.description || perm.name}</span>
                                <span className="text-[10px] text-slate-500">{perm.name}</span>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => {
                    setShowEditRole(false);
                    setEditingRole(null);
                  }}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_0_rgba(245,158,11,0.5)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 10: GERENCIAR FICHA TÉCNICA (BOM) */}
      {showRecipeModal && selectedProductForRecipe && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2 animate-fade-in">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Ficha Técnica (BOM)</h3>
                  <p className="text-xs text-slate-400 mt-1">Produto: <span className="text-amber-500 font-bold">{selectedProductForRecipe.name}</span> ({selectedProductForRecipe.internalCode})</p>
                </div>
              </div>
              <button 
                onClick={() => setShowRecipeModal(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Adicionar Ingrediente */}
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-6 space-y-4 text-left">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Adicionar Insumo ou Embalagem</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Item do Estoque</label>
                  <select 
                    value={newRecipeItem.stockItemId}
                    onChange={(e) => setNewRecipeItem({ ...newRecipeItem, stockItemId: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  >
                    <option value="">Selecione...</option>
                    {stockItems.map((item: any) => (
                      <option key={item.id} value={item.id}>{item.name} ({item.type === 'RAW_MATERIAL' ? 'Matéria-Prima' : 'Embalagem'})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Quantidade (por Unidade)</label>
                  <input 
                    type="number" 
                    step="0.0001"
                    placeholder="Ex: 0.120"
                    value={newRecipeItem.quantity}
                    onChange={(e) => setNewRecipeItem({ ...newRecipeItem, quantity: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Unidade</label>
                  <div className="flex space-x-2">
                    <select 
                      value={newRecipeItem.unit}
                      onChange={(e) => setNewRecipeItem({ ...newRecipeItem, unit: e.target.value })}
                      className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                    >
                      <option value="KG">KG</option>
                      <option value="L">L</option>
                      <option value="UNIT">UNIT</option>
                      <option value="BOX">BOX</option>
                    </select>
                    <button 
                      type="button"
                      onClick={handleAddRecipeIngredient}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs px-4 rounded-xl cursor-pointer transition-all"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Lista de Ingredientes */}
            <div className="space-y-4 text-left">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Insumos da Receita</h4>
              <div className="bg-slate-950/20 border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/40">
                      <th className="p-3">Insumo</th>
                      <th className="p-3">Tipo</th>
                      <th className="p-3">Quantidade Requerida</th>
                      <th className="p-3">Unidade</th>
                      <th className="p-3 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recipeIngredients.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-slate-600 italic">Nenhum insumo cadastrado para este produto.</td>
                      </tr>
                    ) : (
                      recipeIngredients.map((ing, idx) => (
                        <tr key={ing.stockItemId || idx} className="border-b border-slate-800/40 hover:bg-slate-900/10">
                          <td className="p-3 font-semibold text-white">{ing.stockItem?.name || 'Insumo'}</td>
                          <td className="p-3 text-[10px] uppercase text-slate-500">{ing.stockItem?.type === 'RAW_MATERIAL' ? 'Matéria-Prima' : 'Embalagem'}</td>
                          <td className="p-3">
                            <input 
                              type="number"
                              step="0.0001"
                              value={ing.quantity}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                setRecipeIngredients(recipeIngredients.map(ri => ri.stockItemId === ing.stockItemId ? { ...ri, quantity: val } : ri));
                              }}
                              className="bg-slate-950/60 border border-slate-800/80 rounded px-2.5 py-1.5 w-24 text-white focus:outline-none focus:border-amber-500 text-xs font-bold"
                            />
                          </td>
                          <td className="p-3 text-slate-300 font-bold">{ing.unit}</td>
                          <td className="p-3 text-center">
                            <button 
                              type="button"
                              onClick={() => handleRemoveRecipeIngredient(ing.stockItemId)}
                              className="text-red-400 hover:text-red-500 p-1.5 hover:bg-red-500/10 rounded transition-all cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
              <button 
                type="button"
                onClick={() => setShowRecipeModal(false)}
                className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
              >
                Cancelar
              </button>
              <button 
                type="button"
                onClick={handleSaveRecipe}
                className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] transition-all duration-300 cursor-pointer"
              >
                Salvar Ficha Técnica
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 11: CONTROLE DE QUALIDADE (QC) */}
      {showQCModal && selectedBatchForQC && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2 animate-fade-in">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <Activity className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Laudo de Controle de Qualidade</h3>
                  <p className="text-xs text-slate-400 mt-1">Lote: <span className="text-amber-500 font-bold">{selectedBatchForQC.batchCode}</span> - Produto: <span className="text-slate-300 font-semibold">{selectedBatchForQC.productName}</span></p>
                </div>
              </div>
              <button 
                onClick={() => setShowQCModal(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQC} className="space-y-6 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Medição de pH (Acidez)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="Ex: 3.85"
                    value={qcData.phLevel}
                    onChange={(e) => setQcData({ ...qcData, phLevel: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Concentração de Brix (°Bx - Opcional)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    placeholder="Ex: 12.5"
                    value={qcData.brixLevel}
                    onChange={(e) => setQcData({ ...qcData, brixLevel: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Temperatura de Envase (°C - Opcional)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    placeholder="Ex: 85.0"
                    value={qcData.fillingTemp}
                    onChange={(e) => setQcData({ ...qcData, fillingTemp: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome do Analista Técnico</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Dra. Renata Ferreira"
                    value={qcData.analystName}
                    onChange={(e) => setQcData({ ...qcData, analystName: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="flex items-center justify-between bg-slate-950/40 p-4 border border-slate-800/80 rounded-2xl">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">Teste de Vácuo / Tampa Selada</span>
                  <button 
                    type="button"
                    onClick={() => setQcData({ ...qcData, vacuumPassed: !qcData.vacuumPassed })}
                    className="relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none bg-slate-800"
                  >
                    <span className={`pointer-events-none inline-block h-4.5 w-4.5 transform rounded-full bg-amber-500 shadow ring-0 transition duration-200 ease-in-out ${qcData.vacuumPassed ? 'translate-x-4.5' : 'translate-x-0'}`} />
                  </button>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Status de Liberação ANVISA</label>
                  <select 
                    value={qcData.status}
                    onChange={(e) => setQcData({ ...qcData, status: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  >
                    <option value="APPROVED">LIBERADO (APROVADO COMERCIAL)</option>
                    <option value="REJECTED">BLOQUEADO (REPROVADO CQ)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Laudo Técnico / Observações</label>
                <textarea 
                  rows={3}
                  placeholder="Descreva detalhes como cor, aroma, sabor ou anomalias observadas..."
                  value={qcData.notes}
                  onChange={(e) => setQcData({ ...qcData, notes: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200 resize-none"
                />
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowQCModal(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] transition-all duration-300 cursor-pointer"
                >
                  Gravar Laudo CQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 12: GESTÃO DE DESPACHO E LOGÍSTICA */}
      {showDispatchModal && selectedOrderForDispatch && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-md z-50 p-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-[32px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-10 space-y-8 shadow-[0_0_50px_0_rgba(245,158,11,0.15)] relative border-t-amber-500/40 border-t-2 animate-fade-in">
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-tr from-amber-500/20 to-red-500/20 p-3 rounded-2xl border border-amber-500/30 text-amber-500 shadow-inner">
                  <MapPin className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-white text-2xl tracking-tight">Despachar Pedido Comercial</h3>
                  <p className="text-xs text-slate-400 mt-1">Pedido: <span className="text-amber-500 font-bold">{selectedOrderForDispatch.code}</span> - Cliente: <span className="text-white font-semibold">{selectedOrderForDispatch.customer?.name}</span></p>
                </div>
              </div>
              <button 
                onClick={() => setShowDispatchModal(false)} 
                className="text-slate-400 hover:text-white p-2.5 bg-slate-800/20 hover:bg-slate-800/70 border border-slate-800 rounded-full transition-all duration-200 cursor-pointer shadow-sm hover:scale-105"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDispatchOrder} className="space-y-6 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nome do Motorista</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: João da Silva"
                    value={dispatchData.driverName}
                    onChange={(e) => setDispatchData({ ...dispatchData, driverName: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Placa do Veículo</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: ABC-1234"
                    value={dispatchData.vehiclePlate}
                    onChange={(e) => setDispatchData({ ...dispatchData, vehiclePlate: e.target.value })}
                    className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Rota ou Destino de Distribuição</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ex: Rota Campinas Centro / RMC"
                  value={dispatchData.deliveryRoute}
                  onChange={(e) => setDispatchData({ ...dispatchData, deliveryRoute: e.target.value })}
                  className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-amber-500 transition-all duration-200"
                />
              </div>

              <div className="pt-6 border-t border-slate-800/60 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowDispatchModal(false)}
                  className="px-6 py-3.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 rounded-2xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 hover:text-white text-xs font-extrabold rounded-2xl shadow-[0_4px_20px_0_rgba(245,158,11,0.3)] transition-all duration-300 cursor-pointer"
                >
                  Confirmar Despacho
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
