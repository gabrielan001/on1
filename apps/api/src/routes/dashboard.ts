import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../utils/auth';

const prisma = new PrismaClient();

export default async function dashboardRoutes(fastify: FastifyInstance) {
  // Get dashboard data
  fastify.get('/', 
    { preHandler: requireAuth },
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (!request.user) return reply.status(401).send({ message: 'Unauthorized' });
      
      const [taskCount, agentCount, memoryCount, recentTasks, recentMemories] = await Promise.all([
        // Total tasks
        prisma.task.count({
          where: { userId: request.user.id },
        }),
        
        // Total agents
        prisma.agent.count({
          where: { userId: request.user.id },
        }),
        
        // Total memories
        prisma.memory.count({
          where: { userId: request.user.id },
        }),
        
        // Recent tasks
        prisma.task.findMany({
          where: { userId: request.user.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            dueDate: true,
            createdAt: true,
          },
        }),
        
        // Recent memories
        prisma.memory.findMany({
          where: { userId: request.user.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            type: true,
            content: true,
            createdAt: true,
          },
        }),
      ]);
      
      // Get task status distribution
      const taskStatus = await prisma.task.groupBy({
        by: ['status'],
        where: { userId: request.user.id },
        _count: {
          status: true,
        },
      });
      
      // Get task priority distribution
      const taskPriority = await prisma.task.groupBy({
        by: ['priority'],
        where: { userId: request.user.id },
        _count: {
          priority: true,
        },
      });
      
      return {
        stats: {
          tasks: taskCount,
          agents: agentCount,
          memories: memoryCount,
        },
        taskStatus: taskStatus.map(item => ({
          status: item.status,
          count: item._count.status,
        })),
        taskPriority: taskPriority.map(item => ({
          priority: item.priority,
          count: item._count.priority,
        })),
        recentTasks,
        recentMemories,
      };
    }
  );
}
