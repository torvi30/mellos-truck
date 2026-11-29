/**
 * useTables — TanStack Query hook for table management (tenant-scoped).
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchTables,
  createTable,
  updateTable,
  updateTableStatus,
  deleteTable,
} from '@/services/tableService';
import type { Table, TableStatus } from '@/types/bar';

export function useTables() {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const qc = useQueryClient();
  const qk = ['tables', companyId];

  const query = useQuery({
    queryKey: qk,
    queryFn: () => fetchTables(companyId),
    enabled: Boolean(companyId),
    staleTime: 1000 * 60 * 2,
  });

  const create = useMutation({
    mutationFn: (data: Omit<Table, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) =>
      createTable(companyId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Table> }) =>
      updateTable(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  const setStatus = useMutation({
    mutationFn: ({
      id,
      status,
      currentOrderId,
    }: {
      id: string;
      status: TableStatus;
      currentOrderId?: string | null;
    }) => updateTableStatus(id, status, currentOrderId),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteTable(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  return {
    tables: query.data || [],
    isLoading: query.isLoading,
    createTable: create.mutateAsync,
    isCreating: create.isPending,
    updateTable: update.mutateAsync,
    setTableStatus: setStatus.mutateAsync,
    deleteTable: remove.mutateAsync,
  };
}
