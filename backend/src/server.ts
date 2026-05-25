import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: '*', // Em produção deve ser configurado com o domínio do frontend
  credentials: true,
}));
app.use(express.json());

// Rota raiz informativa
app.get('/', (req, res) => {
  res.json({
    name: "API do CRM Fábrica de Molho",
    status: "online",
    health: "/api/health",
    version: "1.0.0"
  });
});

// Teste de conexão
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Importar rotas
import authRoutes from './routes/auth.js';
import customerRoutes from './routes/customers.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import dashboardRoutes from './routes/dashboard.js';
import stockRoutes from './routes/stock.js';
import productionRoutes from './routes/production.js';
import financialRoutes from './routes/financial.js';
import adminRoutes from './routes/admin.js';

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/financial', financialRoutes);
app.use('/api/admin', adminRoutes);

// Tratamento de erros global
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Erro interno no servidor' });
});

app.listen(PORT, () => {
  console.log(`[Server] rodando com sucesso na porta ${PORT}`);
});

export { app, prisma };
