import Link from 'next/link';
import { Metadata } from 'next';
import { BadgeEuro, Barcode, CreditCard, Users } from 'lucide-react';

import { auth } from '@/auth';
import { getOrderSummary } from '@/lib/actions/order.actions';
import { safeQuery } from '@/lib/safe-query';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Charts from '@/app/[locale]/admin/overview/charts';
import { Order } from '@/types';

// Type for latest orders with limited user info
type LatestOrder = Omit<Order, 'user' | 'orderItems' | 'paymentResult'> & {
  user: { name: string };
};

export const metadata: Metadata = {
  title: 'Admin Dashboard',
};

const AdminOverviewPage = async () => {
  const sessionResult = await safeQuery(() => auth(), null, 'Failed to load session for admin overview');
  const session = sessionResult.data;

  if (sessionResult.dbUnavailable) {
    return (
      <div className="space-y-2">
        <DbUnavailableMarker show />
        <h1 className="h2-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          The catalog is temporarily unavailable, please try again later.
        </p>
      </div>
    );
  }

  if (session?.user.role !== 'admin' && session?.user.role !== 'editor') {
    throw new Error('admin or editor permission required');
  }

  const summaryResult = await safeQuery(
    () => getOrderSummary(),
    {
      ordersCount: 0,
      productsCount: 0,
      usersCount: 0,
      totalSales: { _sum: { totalPrice: 0 } },
      salesData: [],
      latestOrders: [],
    },
    'Failed to load admin overview'
  );
  const summary = summaryResult.data;

  return (
    <div className="space-y-2">
      <DbUnavailableMarker show={sessionResult.dbUnavailable || summaryResult.dbUnavailable} />
      <h1 className="h2-bold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <BadgeEuro />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(summary.totalSales._sum.totalPrice?.toString() || 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales</CardTitle>
            <CreditCard />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(summary.ordersCount)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customers</CardTitle>
            <Users />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.usersCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products</CardTitle>
            <Barcode />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.productsCount}</div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <Charts data={{ salesData: summary.salesData }} />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>BUYER</TableHead>
                  <TableHead>DATE</TableHead>
                  <TableHead>TOTAL</TableHead>
                  <TableHead>ACTIONS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.latestOrders.map((order: LatestOrder) => (
                  <TableRow key={order.id}>
                    <TableCell>{order?.user?.name ? order.user.name : 'Deleted user'}</TableCell>
                    <TableCell>{formatDateTime(order.createdAt).dateOnly}</TableCell>
                    <TableCell>{formatCurrency(order.totalPrice)}</TableCell>
                    <TableCell>
                      <Link href={`/order/${order.id}`}>
                        <span className="px-2">Details</span>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
