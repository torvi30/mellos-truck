import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { QueryConstraint } from 'firebase/firestore';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchTenantCollection,
  createTenantDoc,
  deleteTenantDoc,
  type BaseTenantEntity,
} from '@/services/tenantCollectionService';

export function useTenantCollection<T extends BaseTenantEntity>(
  collectionName: string,
  additionalConstraints: QueryConstraint[] = []
) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const userRole = user?.role || 'user';
  const companyId = user?.companyId || null;

  const queryKey = ['tenantCollection', collectionName, companyId, userRole];

  const query = useQuery({
    queryKey,
    queryFn: () =>
      fetchTenantCollection<T>(collectionName, userRole, companyId, additionalConstraints),
    enabled: Boolean(user && (userRole === 'superadmin' || companyId)),
    staleTime: 1000 * 60 * 5,
  });

  const createMutation = useMutation({
    mutationFn: (data: Omit<T, 'id' | 'companyId'>) => {
      if (!companyId && userRole !== 'superadmin') {
        throw new Error('Tenant Company ID is missing');
      }
      return createTenantDoc(collectionName, companyId || 'comp_global', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (docId: string) => deleteTenantDoc(collectionName, docId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    ...query,
    data: query.data || [],
    createDoc: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    deleteDoc: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
