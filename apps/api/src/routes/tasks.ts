import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../utils/auth';

const prisma = new PrismaClient();

interface CreateTaskBody {
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: string;
  agentId?: string;
}

interface UpdateTaskBody extends Partial<CreateTaskBody> {}

export default async function taskRoutes(fastify: FastifyInstance) {
  // Create task
  fastify.post('/', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Body: CreateTaskBody }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const { title, description, status = 'pending', priority = 'medium', dueDate, agentId } = request.body;
      
      const task = await prisma.task.create({
        data: {
          title,
          description,
          status,
          priority,
          dueDate: dueDate ? new Date(dueDate) : null,
          userId: request.user.id,
          agentId: agentId || null,
        },
      });
      
      return task;
    }
  );

  // Get all tasks for user
  fastify.get('/', 
    { preHandler: requireAuth },
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const tasks = await prisma.task.findMany({
        where: { userId: request.user.id },
        orderBy: { createdAt: 'desc' },
        include: {
          agent: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
      
      return tasks;
    }
  );

  // Get single task
  fastify.get('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const task = await prisma.task.findFirst({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
        include: {
          agent: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
      
      if (!task) {
        return reply.status(404).send({ message: 'Task not found' });
      }
      
      return task;
    }
  );

  // Update task
  fastify.put('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ 
      Params: { id: string }, 
      Body: UpdateTaskBody 
    }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const { dueDate, ...updateData } = request.body;
      
      const task = await prisma.task.updateMany({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
        data: {
          ...updateData,
          ...(dueDate && { dueDate: new Date(dueDate) }),
        },
      });
      
      if (task.count === 0) {
        return reply.status(404).send({ message: 'Task not found' });
      }
      
      return { success: true };
    }
  );

  // Delete task
  fastify.delete('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const task = await prisma.task.deleteMany({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
      });
      
      if (task.count === 0) {
        return reply.status(404).send({ message: 'Task not found' });
      }
      
      return { success: true };
    }
  );
}
