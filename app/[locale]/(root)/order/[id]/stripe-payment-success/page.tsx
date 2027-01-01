import Stripe from 'stripe';
import Link from 'next/link';
import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { getOrderById } from '@/lib/actions/order.actions';
import { Button } from '@/components/ui/button';
import { auth } from '@/auth';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableState from '@/components/shared/db-unavailable-state';

function getStripe() {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    throw new Error('STRIPE_SECRET_KEY is not set');
  }
  return new Stripe(secret);
}

export const metadata: Metadata = {
  title: 'Stripe Payment Success',
};

const SuccessPage = async (props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ payment_intent: string }>;
}) => {
  const { id } = await props.params;
  const { payment_intent: paymentIntentId } = await props.searchParams;
  const sessionResult = await safeQuery(() => auth(), null, 'Failed to load session for payment success');
  const orderResult = await safeQuery(() => getOrderById(id), null, 'Failed to load order for payment success');
  const session = sessionResult.data;
  const order = orderResult.data;

  if (sessionResult.dbUnavailable || orderResult.dbUnavailable) {
    return (
      <DbUnavailableState
        title="Order temporarily unavailable"
        description="The catalog is temporarily unavailable, please try again later."
        actionHref="/"
        actionLabel="Back to home"
      />
    );
  }

  if (!session?.user?.id || !order) notFound();

  // Retrieve the payment intent
  const paymentIntent = await getStripe().paymentIntents.retrieve(paymentIntentId);

  // Check if the payment intent is valid
  if (paymentIntent.metadata.orderId == null || paymentIntent.metadata.orderId !== order.id.toString()) {
    return notFound();
  }

  const isSuccess = paymentIntent.status === 'succeeded';

  if (!isSuccess) return redirect(`/order/${id}`);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div className="flex flex-col items-center gap-6">
        <h1 className="h1-bold">Thanks for your purchase</h1>
        <div>We are now processing your order.</div>
        <Button asChild>
          <Link href={`/order/${id}`}>View order</Link>
        </Button>
      </div>
    </div>
  );
};

export default SuccessPage;
