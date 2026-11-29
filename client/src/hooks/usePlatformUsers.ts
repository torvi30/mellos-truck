import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchAllPlatformUsers,
  updateUserTenantAndRole,
  deletePlatformUser,
  purgeAllTenantUsers,
} from '@/services/userService';
import type { Role } from '@/types/auth';

export function usePlatformUsers(enabled: boolean = true) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['platformUsers'],
    queryFn: fetchAllPlatformUsers,
    enabled,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  const assignTenantMutation = useMutation({
    mutationFn: ({
      uid,
      companyId,
      role,
    }: {
      uid: string;
      companyId: string | null;
      role: Role;
    }) => updateUserTenantAndRole(uid, companyId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platformUsers'] });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (uid: string) => deletePlatformUser(uid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platformUsers'] });
    },
  });

  const purgeUsersMutation = useMutation({
    mutationFn: (currentSuperadminUid?: string) => purgeAllTenantUsers(currentSuperadminUid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platformUsers'] });
    },
  });

  return {
    ...query,
    users: query.data || [],
    assignTenant: assignTenantMutation.mutateAsync,
    isAssigning: assignTenantMutation.isPending,
    deleteUser: deleteUserMutation.mutateAsync,
    isDeleting: deleteUserMutation.isPending,
    purgeUsers: purgeUsersMutation.mutateAsync,
    isPurging: purgeUsersMutation.isPending,
  };
}

