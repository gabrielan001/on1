import { FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 10);
};

export const comparePasswords = async (
  password: string,
  hashedPassword: string
): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

export const authenticate = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const token = request.headers.authorization?.split(' ')[1];
  
  if (!token) {
    reply.status(401).send({ message: 'Authentication required' });
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: token },
      select: { id: true, email: true },
    });

    if (!user) {
      reply.status(401).send({ message: 'Invalid token' });
      return;
    }

    request.user = user;
  } catch (error) {
    reply.status(500).send({ message: 'Authentication failed' });
  }
};

export const requireAuth = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  if (!request.user) {
    reply.status(401).send({ message: 'Unauthorized' });
    return false;
  }
  return true;
};
