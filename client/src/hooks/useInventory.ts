/**
 * useInventory — TanStack Query hook for inventory management (tenant-scoped).
 * ADR 010: Supports superadmin global view and reliable mutation handling.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from '@/services/inventoryService';
import type { InventoryItem } from '@/types/bar';

export function useInventory() {
  const { user } = useAuth();
  const userRole = user?.role || 'user';
  const companyId = user?.companyId || null;
  const qc = useQueryClient();
  const qk = ['inventory', companyId, userRole];

  const query = useQuery({
    queryKey: qk,
    queryFn: () => fetchInventory(companyId, userRole),
    enabled: Boolean(user && (userRole === 'superadmin' || companyId)),
    staleTime: 1000 * 60 * 3,
  });

  const create = useMutation({
    mutationFn: (
      data: Omit<InventoryItem, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
    ) => createInventoryItem(companyId || 'comp_global', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<InventoryItem> }) =>
      updateInventoryItem(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteInventoryItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });

  return {
    items: query.data || [],
    isLoading: query.isLoading,
    lowStockItems: (query.data || []).filter(
      (item) => item.currentStock <= item.minStock
    ),
    createItem: create.mutateAsync,
    isCreating: create.isPending,
    updateItem: update.mutateAsync,
    deleteItem: remove.mutateAsync,
  };
}
