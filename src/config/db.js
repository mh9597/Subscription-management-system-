const { PrismaClient } = require('@prisma/client');

const isProd = process.env.NODE_ENV === 'production';

const prisma = new PrismaClient({
  // Only log errors in production — never log queries (contains sensitive data)
  log: isProd ? ['error'] : ['warn', 'error'],
});

// Graceful shutdown — disconnect on all exit signals
const disconnect = async () => {
  await prisma.$disconnect();
};
process.on('beforeExit', disconnect);
process.on('SIGINT', async () => { await disconnect(); process.exit(0); });
process.on('SIGTERM', async () => { await disconnect(); process.exit(0); });

module.exports = prisma;
