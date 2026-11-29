/**
 * useReservations — TanStack Query hook for reservation management (tenant-scoped).
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchReservations,
  createReservation,
  updateReservationStatus,
  updateReservation,
  deleteReservation,
} from '@/services/reservationService';
import type { Reservation, ReservationStatus } from '@/types/bar';

export function useReservations() {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const qc = useQueryClient();
  const qk = ['reservations', companyId];

  const query = useQuery({
    queryKey: qk,
    queryFn: () => fetchReservations(companyId),
    enabled: Boolean(companyId),
    staleTime: 1000 * 60 * 2,
  });

  const create = useMutation({
    mutationFn: (
      data: Omit<Reservation, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
    ) => createReservation(companyId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReservationStatus }) =>
      updateReservationStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Reservation> }) =>
      updateReservation(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteReservation(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk }),
  });

  return {
    reservations: query.data || [],
    isLoading: query.isLoading,
    todayReservations: (query.data || []).filter(
      (r) => r.date === new Date().toISOString().split('T')[0]
    ),
    createReservation: create.mutateAsync,
    isCreating: create.isPending,
    setReservationStatus: setStatus.mutateAsync,
    updateReservation: update.mutateAsync,
    deleteReservation: remove.mutateAsync,
  };
}
