'use server';

import { stockService } from '@/lib/services/stock-api';
import { StockDetails } from '@/lib/services/stock-api/types';

export async function getStockDetails(symbol: string): Promise<{ success: boolean; data?: StockDetails; error?: string }> {
  try {
    const data = await stockService.getStockDetails(symbol);
    // Plain object serialization for client components
    return { success: true, data: JSON.parse(JSON.stringify(data)) };
  } catch (error) {
    console.error('Error fetching stock details:', error);
    return { success: false, error: 'Failed to fetch stock details' };
  }
}
