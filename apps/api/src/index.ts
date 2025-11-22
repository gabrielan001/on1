import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import agentRoutes from './routes/agents';
import taskRoutes from './routes/tasks';
import memoryRoutes from './routes/memory';
import dashboardRoutes from './routes/dashboard';
import { errorHandler } from './utils/errorHandler';

declare module 'fastify' {
  interface FastifyRequest {
    user?: { id: string; email: string };
  }
}

const prisma = new PrismaClient();
const app = Fastify({ logger: true });

// Middleware
app.register(helmet);
app.register(cors, {
  origin: 'http://localhost:3000',
  credentials: true,
});

// Health check
app.get('/health', async () => {
  return { status: 'ok' };
});

// Routes
app.register(authRoutes, { prefix: '/api/auth' });
app.register(agentRoutes, { prefix: '/api/agents' });
app.register(taskRoutes, { prefix: '/api/tasks' });
app.register(memoryRoutes, { prefix: '/api/memory' });
app.register(dashboardRoutes, { prefix: '/api/dashboard' });

// Error handling
app.setErrorHandler(errorHandler);

// Start server
const start = async () => {
  try {
    await app.listen({ port: 3001, host: '0.0.0.0' });
    console.log('Server is running on http://localhost:3001');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();

// Handle shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
