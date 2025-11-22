import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../utils/auth';

const prisma = new PrismaClient();

interface CreateMemoryBody {
  content: string;
  type: string;
}

interface UpdateMemoryBody extends Partial<CreateMemoryBody> {}

export default async function memoryRoutes(fastify: FastifyInstance) {
  // Create memory
  fastify.post('/', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Body: CreateMemoryBody }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const { content, type } = request.body;
      
      const memory = await prisma.memory.create({
        data: {
          content,
          type,
          userId: request.user.id,
        },
      });
      
      return memory;
    }
  );

  // Get all memories for user
  fastify.get('/', 
    { preHandler: requireAuth },
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const memories = await prisma.memory.findMany({
        where: { userId: request.user.id },
        orderBy: { createdAt: 'desc' },
      });
      
      return memories;
    }
  );

  // Get single memory
  fastify.get('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const memory = await prisma.memory.findFirst({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
      });
      
      if (!memory) {
        return reply.status(404).send({ message: 'Memory not found' });
      }
      
      return memory;
    }
  );

  // Update memory
  fastify.put('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ 
      Params: { id: string }, 
      Body: UpdateMemoryBody 
    }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const memory = await prisma.memory.updateMany({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
        data: request.body,
      });
      
      if (memory.count === 0) {
        return reply.status(404).send({ message: 'Memory not found' });
      }
      
      return { success: true };
    }
  );

  // Delete memory
  fastify.delete('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const memory = await prisma.memory.deleteMany({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
      });
      
      if (memory.count === 0) {
        return reply.status(404).send({ message: 'Memory not found' });
      }
      
      return { success: true };
    }
  );
}
