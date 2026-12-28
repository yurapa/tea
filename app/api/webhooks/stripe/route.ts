import Stripe from 'stripe';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/prisma';
import { updateOrderToPaid } from '@/lib/order-payment';

export async function POST(req: NextRequest) {
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ message: 'Missing Stripe webhook signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = Stripe.webhooks.constructEvent(await req.text(), signature, webhookSecret);
  } catch {
    return NextResponse.json({ message: 'Invalid Stripe webhook signature' }, { status: 400 });
  }

  // charge.succeeded indicates a successful payment
  if (event.type === 'charge.succeeded') {
    const { object } = event.data;
    const orderId = object.metadata.orderId;

    if (!orderId) {
      return NextResponse.json({ message: 'Missing order id' }, { status: 400 });
    }

    try {
      const order = await prisma.order.findFirst({ where: { id: orderId } });
      if (!order) {
        return NextResponse.json({ message: 'Order not found' }, { status: 404 });
      }

      const expectedAmount = Math.round(Number(order.totalPrice) * 100);
      if (object.amount !== expectedAmount) {
        return NextResponse.json({ message: 'Payment amount mismatch' }, { status: 400 });
      }

      await updateOrderToPaid({
        orderId,
        paymentResult: {
          id: object.id,
          status: 'COMPLETED',
          email_address: object.billing_details.email || '',
          pricePaid: (object.amount / 100).toFixed(2),
        },
      });

      return NextResponse.json({
        message: 'updateOrderToPaid was successful',
      });
    } catch (error) {
      console.error('Stripe webhook failed closed', error);
      return NextResponse.json({ message: 'Payment could not be confirmed' }, { status: 500 });
    }
  }

  return NextResponse.json({
    message: 'event is not charge.succeeded',
  });
}
