import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getProductById } from '@/lib/actions/product.actions';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';
import ProductForm from '@/components/shared/admin/product-form';

export const metadata: Metadata = {
  title: 'Update product',
};

const AdminProductUpdatePage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  const { id } = await props.params;
  const productResult = await safeQuery(() => getProductById(id), null, 'Failed to load admin product');
  const product = productResult.data;

  if (productResult.dbUnavailable) {
    return (
      <div className="mx-auto max-w-5xl space-y-8">
        <DbUnavailableMarker show />
        <h1 className="h2-bold">Update Product</h1>
        <p className="text-sm text-muted-foreground">
          The catalog is temporarily unavailable, please try again later.
        </p>
      </div>
    );
  }

  if (!product) return notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <h1 className="h2-bold">Update Product</h1>
      <ProductForm type="Update" product={product} productId={product.id} />
    </div>
  );
};

export default AdminProductUpdatePage;
