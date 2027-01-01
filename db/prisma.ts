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

  // Shared hosting blocks outbound TCP 5432. Neon is reached over WebSockets/HTTPS
  // through the serverless driver in every environment. Do not fall back to the
  // Prisma TCP query engine.
  neonConfig.webSocketConstructor = ws;
  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({ adapter });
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

let productionPrisma: ReturnType<typeof createPrismaClient> | undefined;

function getPrismaClient() {
  if (process.env.NODE_ENV !== 'production') {
    if (!globalForPrisma.prisma) {
      globalForPrisma.prisma = createPrismaClient();
    }
    return globalForPrisma.prisma;
  }

  if (!productionPrisma) {
    productionPrisma = createPrismaClient();
  }
  return productionPrisma;
}

// Create the client on first use so `next build` can load modules before DATABASE_URL
// is present. Runtime requests still read DATABASE_URL from the process environment.
export const prisma = new Proxy({} as ReturnType<typeof createPrismaClient>, {
  get(_target, property) {
    const client = getPrismaClient();
    const value = Reflect.get(client, property, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
}) as any;
