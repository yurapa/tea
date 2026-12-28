'use client';

import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Check, Loader } from 'lucide-react';

import { createOrder } from '@/lib/actions/order.actions';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const PlaceOrderButton = () => {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} className="mt-2 w-full">
      {pending ? <Loader className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Place Order
    </Button>
  );
};

const PlaceOrderForm = () => {
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const res = await createOrder();

    if (!res.success) {
      toast({ variant: 'destructive', description: res.message });
    }

    if (res.redirectTo) {
      router.push(res.redirectTo);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <PlaceOrderButton />
    </form>
  );
};

export default PlaceOrderForm;
