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

function createBasePrismaClient(): PrismaClient {
  const connectionString = getDatabaseUrl();

  // Edge runtimes cannot open TCP sockets, so keep the Neon serverless adapter there.
  // Vercel Node.js functions and local Node can use Prisma's TCP connector, including
  // against Neon. The WebSocket adapter throws non-Error Event objects on failure,
  // which Next.js surfaces as a generic server-side exception on every DB-backed route.
  if (process.env.NEXT_RUNTIME === 'edge') {
    neonConfig.webSocketConstructor = ws;
    const adapter = new PrismaNeon({ connectionString });
    return new PrismaClient({ adapter });
  }

  return new PrismaClient();
}

function createPrismaClient() {
  return createBasePrismaClient().$extends(prismaResultExtensions);
}

// Extends the PrismaClient with a custom result transformer to convert the price and rating fields to strings.
export const prisma = (globalForPrisma.prisma ?? createPrismaClient()) as any;

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
