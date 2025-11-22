import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../utils/auth';

const prisma = new PrismaClient();

interface CreateAgentBody {
  name: string;
  description?: string;
  isActive?: boolean;
}

interface UpdateAgentBody extends Partial<CreateAgentBody> {}

export default async function agentRoutes(fastify: FastifyInstance) {
  // Create agent
  fastify.post('/', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Body: CreateAgentBody }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const { name, description, isActive = true } = request.body;
      
      const agent = await prisma.agent.create({
        data: {
          name,
          description,
          isActive,
          userId: request.user.id,
        },
      });
      
      return agent;
    }
  );

  // Get all agents for user
  fastify.get('/', 
    { preHandler: requireAuth },
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const agents = await prisma.agent.findMany({
        where: { userId: request.user.id },
        orderBy: { createdAt: 'desc' },
      });
      
      return agents;
    }
  );

  // Get single agent
  fastify.get('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const agent = await prisma.agent.findFirst({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
      });
      
      if (!agent) {
        return reply.status(404).send({ message: 'Agent not found' });
      }
      
      return agent;
    }
  );

  // Update agent
  fastify.put('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ 
      Params: { id: string }, 
      Body: UpdateAgentBody 
    }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const agent = await prisma.agent.updateMany({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
        data: request.body,
      });
      
      if (agent.count === 0) {
        return reply.status(404).send({ message: 'Agent not found' });
      }
      
      return { success: true };
    }
  );

  // Delete agent
  fastify.delete('/:id', 
    { preHandler: requireAuth },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const agent = await prisma.agent.deleteMany({
        where: {
          id: request.params.id,
          userId: request.user.id,
        },
      });
      
      if (agent.count === 0) {
        return reply.status(404).send({ message: 'Agent not found' });
      }
      
      return { success: true };
    }
  );
}
