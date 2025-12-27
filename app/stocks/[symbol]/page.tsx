import { Suspense } from 'react';
import StockDetailsClient from '@/components/stock/StockDetailsClient';
import { getStockDetails } from '@/app/actions/stock';

interface PageProps {
  params: Promise<{ symbol: string }>;
}

export default async function StockDetailsPage({ params }: PageProps) {
  const { symbol } = await params;
  
  // Fetch initial data on the server
  const result = await getStockDetails(symbol);
  const initialData = result.success && result.data ? result.data : null;

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StockDetailsClient symbol={symbol} initialData={initialData} />
    </Suspense>
  );
}
