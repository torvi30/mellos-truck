/**
 * useOrders — TanStack Query hook for order management (tenant-scoped).
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchOrders,
  fetchActiveOrders,
  createOrder,
  updateOrderStatus,
  updateOrder,
} from '@/services/orderService';
import type { Order, OrderStatus } from '@/types/bar';

export function useOrders() {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const qc = useQueryClient();
  const qk = ['orders', companyId];
  const activeQk = ['orders_active', companyId];

  const query = useQuery({
    queryKey: qk,
    queryFn: () => fetchOrders(companyId),
    enabled: Boolean(companyId),
    staleTime: 1000 * 60 * 1,
  });

  const activeQuery = useQuery({
    queryKey: activeQk,
    queryFn: () => fetchActiveOrders(companyId),
    enabled: Boolean(companyId),
    staleTime: 1000 * 30,
  });

  const create = useMutation({
    mutationFn: (data: Omit<Order, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) =>
      createOrder(companyId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk });
      qc.invalidateQueries({ queryKey: activeQk });
    },
  });

  const setStatus = useMutation({
    mutationFn: ({
      id,
      status,
      extraData,
    }: {
      id: string;
      status: OrderStatus;
      extraData?: Partial<Order>;
    }) => updateOrderStatus(id, status, extraData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk });
      qc.invalidateQueries({ queryKey: activeQk });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Order> }) =>
      updateOrder(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk });
      qc.invalidateQueries({ queryKey: activeQk });
    },
  });

  return {
    orders: query.data || [],
    activeOrders: activeQuery.data || [],
    isLoading: query.isLoading,
    isLoadingActive: activeQuery.isLoading,
    createOrder: create.mutateAsync,
    isCreating: create.isPending,
    setOrderStatus: setStatus.mutateAsync,
    updateOrder: update.mutateAsync,
  };
}
