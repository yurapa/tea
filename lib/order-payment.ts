import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/db/prisma';
import { sendPurchaseReceipt } from '@/email';
import { PaymentResult, ShippingAddress } from '@/types';

export async function updateOrderToPaid({
  orderId,
  paymentResult,
}: {
  orderId: string;
  paymentResult?: PaymentResult;
}) {
  const order = await prisma.order.findFirst({
    where: { id: orderId },
    include: { orderItems: true },
  });

  if (!order) throw new Error('Order not found');
  if (order.isPaid) throw new Error('Order is already paid');

  if (paymentResult?.pricePaid) {
    const expected = Number(order.totalPrice).toFixed(2);
    const paid = Number(paymentResult.pricePaid).toFixed(2);
    if (expected !== paid) {
      throw new Error('Paid amount does not match the order total');
    }
  }

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    for (const item of order.orderItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: -item.qty } },
      });
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        isPaid: true,
        paidAt: new Date(),
        paymentResult,
      },
    });
  });

  const updatedOrder = await prisma.order.findFirst({
    where: { id: orderId },
    include: {
      orderItems: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!updatedOrder) {
    throw new Error('Order not found');
  }

  await sendPurchaseReceipt({
    order: {
      ...updatedOrder,
      shippingAddress: updatedOrder.shippingAddress as ShippingAddress,
      paymentResult: updatedOrder.paymentResult as PaymentResult,
    },
  });
}
