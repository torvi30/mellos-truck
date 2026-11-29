import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchCompanies,
  fetchCompanyById,
  createCompany,
  toggleCompanyStatus,
  updateCompanyProfile,
} from '@/services/companyService';
import type { CreateCompanyInput } from '@/types/company';

export function useCompanies() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['companies'],
    queryFn: fetchCompanies,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateCompanyInput) => createCompany(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ companyId, currentStatus }: { companyId: string; currentStatus: boolean }) =>
      toggleCompanyStatus(companyId, currentStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      companyId,
      updates,
    }: {
      companyId: string;
      updates: Partial<import('@/types/company').Company>;
    }) => updateCompanyProfile(companyId, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company', variables.companyId] });
    },
  });

  return {
    ...query,
    companies: query.data || [],
    createCompany: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    toggleCompanyStatus: toggleStatusMutation.mutateAsync,
    updateCompany: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}

export function useCompany(companyId: string | null) {
  return useQuery({
    queryKey: ['company', companyId],
    queryFn: () => (companyId ? fetchCompanyById(companyId) : Promise.resolve(null)),
    enabled: Boolean(companyId),
    staleTime: 1000 * 60 * 5,
  });
}
