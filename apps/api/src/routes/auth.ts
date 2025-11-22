import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { hashPassword, comparePasswords } from '../utils/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface RegisterBody {
  email: string;
  name: string;
  password: string;
}

interface LoginBody {
  email: string;
  password: string;
}

export default async function authRoutes(fastify: FastifyInstance) {
  // Register
  fastify.post('/register', async (request: FastifyRequest<{ Body: RegisterBody }>, reply: FastifyReply) => {
    const { email, name, password } = request.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return reply.status(400).send({ message: 'Email already in use' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    // Return user data with token (using user.id as token for simplicity)
    return {
      user,
      token: user.id,
    };
  });

  // Login
  fastify.post('/login', async (request: FastifyRequest<{ Body: LoginBody }>, reply: FastifyReply) => {
    const { email, password } = request.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return reply.status(401).send({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await comparePasswords(password, user.password);
    if (!isPasswordValid) {
      return reply.status(401).send({ message: 'Invalid credentials' });
    }

    // Return user data with token
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      token: user.id, // Using user.id as token for simplicity
    };
  });

  // Get current user
  fastify.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.status(401).send({ message: 'Not authenticated' });
    }

    const user = await prisma.user.findUnique({
      where: { id: request.user.id },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    if (!user) {
      return reply.status(404).send({ message: 'User not found' });
    }

    return { user };
  });
}
