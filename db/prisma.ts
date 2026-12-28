import ws from 'ws';
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig } from '@neondatabase/serverless';

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

const prismaResultExtensions = {
  result: {
    product: {
      price: {
        compute(product: { price: { toString(): string } }) {
          return product.price.toString();
        },
      },
      rating: {
        compute(product: { rating: { toString(): string } }) {
          return product.rating.toString();
        },
      },
    },
    cart: {
      itemsPrice: {
        needs: { itemsPrice: true },
        compute(cart: { itemsPrice: { toString(): string } }) {
          return cart.itemsPrice.toString();
        },
      },
      shippingPrice: {
        needs: { shippingPrice: true },
        compute(cart: { shippingPrice: { toString(): string } }) {
          return cart.shippingPrice.toString();
        },
      },
      taxPrice: {
        needs: { taxPrice: true },
        compute(cart: { taxPrice: { toString(): string } }) {
          return cart.taxPrice.toString();
        },
      },
      totalPrice: {
        needs: { totalPrice: true },
        compute(cart: { totalPrice: { toString(): string } }) {
          return cart.totalPrice.toString();
        },
      },
    },
    order: {
      itemsPrice: {
        needs: { itemsPrice: true },
        compute(order: { itemsPrice: { toString(): string } }) {
          return order.itemsPrice.toString();
        },
      },
      shippingPrice: {
        needs: { shippingPrice: true },
        compute(order: { shippingPrice: { toString(): string } }) {
          return order.shippingPrice.toString();
        },
      },
      taxPrice: {
        needs: { taxPrice: true },
        compute(order: { taxPrice: { toString(): string } }) {
          return order.taxPrice.toString();
        },
      },
      totalPrice: {
        needs: { totalPrice: true },
        compute(order: { totalPrice: { toString(): string } }) {
          return order.totalPrice.toString();
        },
      },
    },
    orderItem: {
      price: {
        compute(orderItem: { price: { toString(): string } }) {
          return orderItem.price.toString();
        },
      },
    },
  },
} as const;

function getDatabaseUrl(): string {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (!connectionString || connectionString === 'undefined') {
    throw new Error('DATABASE_URL is not set');
  }

  return connectionString;
}

function isNeonDatabaseUrl(connectionString: string): boolean {
  try {
    const hostname = new URL(connectionString).hostname.toLowerCase();
    return hostname === 'neon.tech' || hostname.endsWith('.neon.tech');
  } catch {
    return false;
  }
}

function shouldUseNeonAdapter(connectionString: string): boolean {
  // Edge cannot open TCP sockets. This app's Vercel deployments use Neon, which
  // the original client accessed through the serverless adapter.
  return (
    process.env.NEXT_RUNTIME === 'edge' ||
    process.env.VERCEL === '1' ||
    isNeonDatabaseUrl(connectionString)
  );
}

function toError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message && message !== '[object Object]') {
      return new Error(message);
    }
  }

  return new Error('Database query failed');
}

function createBasePrismaClient(): PrismaClient {
  const connectionString = getDatabaseUrl();

  if (shouldUseNeonAdapter(connectionString)) {
    neonConfig.webSocketConstructor = ws;
    const adapter = new PrismaNeon({ connectionString });
    return new PrismaClient({ adapter });
  }

  return new PrismaClient();
}

function createPrismaClient() {
  return createBasePrismaClient()
    .$extends(prismaResultExtensions)
    .$extends({
      query: {
        async $allOperations({ query, args }) {
          try {
            return await query(args);
          } catch (error) {
            throw toError(error);
          }
        },
      },
    });
}

// Extends the PrismaClient with a custom result transformer to convert the price and rating fields to strings.
export const prisma = (globalForPrisma.prisma ?? createPrismaClient()) as any;

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
