import { Metadata } from 'next';
import { CreditCard } from 'lucide-react';

import { auth } from '@/auth';
import { getUserById } from '@/lib/actions/user.actions';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableState from '@/components/shared/db-unavailable-state';
import CheckoutSteps from '@/components/shared/checkout-steps';
import PaymentMethodForm from './payment-method-form';

export const metadata: Metadata = {
  title: 'Select Payment Method',
};

const PaymentMethodPage = async () => {
  const sessionResult = await safeQuery(() => auth(), null, 'Failed to load session for payment method');
  const userId = sessionResult.data?.user?.id;

  if (sessionResult.dbUnavailable) {
    return (
      <DbUnavailableState
        title="Checkout temporarily unavailable"
        description="The catalog is temporarily unavailable, please try again later."
        actionHref="/cart"
        actionLabel="Back to cart"
      />
    );
  }

  if (!userId) {
    throw new Error('User ID not found');
  }

  const userResult = await safeQuery(() => getUserById(userId), null, 'Failed to load user for payment method');
  if (userResult.dbUnavailable || !userResult.data) {
    return (
      <DbUnavailableState
        title="Checkout temporarily unavailable"
        description="The catalog is temporarily unavailable, please try again later."
        actionHref="/cart"
        actionLabel="Back to cart"
      />
    );
  }
  const user = userResult.data;

  return (
    <div className="max-w-5xl mx-auto">
      <CheckoutSteps current={2} />
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <CreditCard className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Payment Method</h2>
          <p className="text-sm text-muted-foreground">How would you like to pay?</p>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-6 max-w-md">
        <PaymentMethodForm preferredPaymentMethod={user.paymentMethod} />
      </div>
    </div>
  );
};

export default PaymentMethodPage;
