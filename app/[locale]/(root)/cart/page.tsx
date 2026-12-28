import { Metadata } from 'next';

import { getMyCart } from '@/lib/actions/cart.actions';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';
import CartTable from './cart-table';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  alternates: {
    canonical: '/',
    languages: {
      'en': '/cart',
      'ru': '/ru/cart',
      'uk': '/uk/cart',
      'el': '/el/cart',
    },
  },
};

const CartPage = async () => {
  const cart = await safeQuery(() => getMyCart(), undefined, 'Failed to load cart');

  return (
    <>
      <DbUnavailableMarker show={cart.dbUnavailable} />
      <CartTable cart={cart.data} />
    </>
  );
};

export default CartPage;
