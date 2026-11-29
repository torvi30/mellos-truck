import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchCompanyUsers, addCompanyUser, removeCompanyUser } from '@/services/userService';
import type { Role } from '@/types/auth';

export function useCompanyUsers(companyId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['companyUsers', companyId],
    queryFn: () => (companyId ? fetchCompanyUsers(companyId) : Promise.resolve([])),
    enabled: Boolean(companyId),
    staleTime: 1000 * 60 * 3,
  });

  const addUserMutation = useMutation({
    mutationFn: (user: { email: string; displayName: string; role: Role }) => {
      if (!companyId) throw new Error('Company ID is missing');
      return addCompanyUser(companyId, user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companyUsers', companyId] });
    },
  });

  const removeUserMutation = useMutation({
    mutationFn: (uid: string) => {
      if (!companyId) throw new Error('Company ID is missing');
      return removeCompanyUser(uid, companyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companyUsers', companyId] });
    },
  });

  return {
    ...query,
    users: query.data || [],
    addUser: addUserMutation.mutateAsync,
    isAddingUser: addUserMutation.isPending,
    removeUser: removeUserMutation.mutateAsync,
  };
}
