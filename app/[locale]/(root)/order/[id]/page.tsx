import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Stripe from 'stripe';

import { auth } from '@/auth';
import { getOrderById } from '@/lib/actions/order.actions';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableState from '@/components/shared/db-unavailable-state';
import { ShippingAddress } from '@/types';
import OrderDetailsTable from './order-details-table';

export const metadata: Metadata = {
  title: 'Order Details',
};

const OrderDetailsPage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  const { id } = await props.params;
  const orderResult = await safeQuery(() => getOrderById(id), null, 'Failed to load order');
  if (orderResult.dbUnavailable) {
    return (
      <DbUnavailableState
        title="Order temporarily unavailable"
        description="The catalog is temporarily unavailable, please try again later."
        actionHref="/"
        actionLabel="Back to home"
      />
    );
  }
  const order = orderResult.data;

  if (!order) notFound();

  const sessionResult = await safeQuery(() => auth(), null, 'Failed to load session for order');
  if (sessionResult.dbUnavailable) {
    return (
      <DbUnavailableState
        title="Order temporarily unavailable"
        description="The catalog is temporarily unavailable, please try again later."
        actionHref="/"
        actionLabel="Back to home"
      />
    );
  }
  const session = sessionResult.data;
  if (!session?.user?.id) notFound();

  let client_secret = null;

  if (order.paymentMethod === 'Stripe' && !order.isPaid) {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(Number(order.totalPrice) * 100),
      currency: 'EUR',
      metadata: { orderId: order.id },
    });
    client_secret = paymentIntent.client_secret;
  }

  return (
    <OrderDetailsTable
      order={{
        ...order,
        shippingAddress: order.shippingAddress as ShippingAddress,
      }}
      paypalClientId={process.env.PAYPAL_CLIENT_ID || 'sb'}
      stripeClientSecret={client_secret}
      isSuperUser={session?.user?.role === 'admin' || session?.user?.role === 'editor' || false}
    />
  );
};

export default OrderDetailsPage;
