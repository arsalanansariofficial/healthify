import { PrismaClient } from '@prisma/client';

import { env } from '~/lib/config';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();

if (env.NODE_ENV === 'development') globalForPrisma.prisma = prisma;

export default prisma;
