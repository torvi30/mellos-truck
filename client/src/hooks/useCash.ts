/**
 * useCash — TanStack Query hook for cash register / POS sessions (tenant-scoped).
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchCashSessions,
  fetchOpenCashSession,
  openCashSession,
  closeCashSession,
} from '@/services/cashService';

export function useCash() {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const qc = useQueryClient();
  const qk = ['cash_sessions', companyId];
  const openQk = ['cash_open', companyId];

  const sessionsQuery = useQuery({
    queryKey: qk,
    queryFn: () => fetchCashSessions(companyId),
    enabled: Boolean(companyId),
    staleTime: 1000 * 60 * 2,
  });

  const openSessionQuery = useQuery({
    queryKey: openQk,
    queryFn: () => fetchOpenCashSession(companyId),
    enabled: Boolean(companyId),
    staleTime: 1000 * 30,
  });

  const open = useMutation({
    mutationFn: (data: {
      openedByUid: string;
      openedByName: string;
      openingBalance: number;
      notes?: string;
    }) => openCashSession(companyId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk });
      qc.invalidateQueries({ queryKey: openQk });
    },
  });

  const close = useMutation({
    mutationFn: (data: {
      id: string;
      closedByUid: string;
      closingBalance: number;
      totalSales: number;
      totalOrders: number;
      notes?: string;
    }) => closeCashSession(data.id, { ...data }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk });
      qc.invalidateQueries({ queryKey: openQk });
    },
  });

  return {
    sessions: sessionsQuery.data || [],
    openSession: openSessionQuery.data || null,
    isLoading: sessionsQuery.isLoading,
    hasOpenSession: Boolean(openSessionQuery.data),
    openCashSession: open.mutateAsync,
    isOpening: open.isPending,
    closeCashSession: close.mutateAsync,
    isClosing: close.isPending,
  };
}
