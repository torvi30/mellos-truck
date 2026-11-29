/**
 * useMenu — TanStack Query hook for menu categories and items (tenant-scoped).
 * ADR 002 & ADR 010: Supports explicit overrideCompanyId and superadmin global management.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchMenuCategories,
  fetchMenuItems,
  createMenuCategory,
  updateMenuCategory,
  deleteMenuCategory,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '@/services/menuService';
import type { MenuCategory, MenuItem } from '@/types/bar';

export function useMenuCategories(overrideCompanyId?: string | null) {
  const { user } = useAuth();
  const userRole = user?.role || 'user';
  const effectiveCompanyId =
    overrideCompanyId !== undefined ? overrideCompanyId : (user?.companyId || null);
  const qc = useQueryClient();
  const qk = ['menu_categories', effectiveCompanyId, userRole];

  const query = useQuery({
    queryKey: qk,
    queryFn: () => fetchMenuCategories(effectiveCompanyId, userRole),
    enabled: Boolean(user && (userRole === 'superadmin' || effectiveCompanyId)),
    staleTime: 1000 * 60 * 5,
  });

  const create = useMutation({
    mutationFn: (data: Omit<MenuCategory, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) =>
      createMenuCategory(effectiveCompanyId || 'comp_global', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu_categories'] });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<MenuCategory> }) =>
      updateMenuCategory(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu_categories'] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteMenuCategory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu_categories'] });
    },
  });

  return {
    categories: query.data || [],
    isLoading: query.isLoading,
    createCategory: create.mutateAsync,
    isCreating: create.isPending,
    updateCategory: update.mutateAsync,
    deleteCategory: remove.mutateAsync,
  };
}

export function useMenuItems(overrideCompanyId?: string | null) {
  const { user } = useAuth();
  const userRole = user?.role || 'user';
  const effectiveCompanyId =
    overrideCompanyId !== undefined ? overrideCompanyId : (user?.companyId || null);
  const qc = useQueryClient();
  const qk = ['menu_items', effectiveCompanyId, userRole];

  const query = useQuery({
    queryKey: qk,
    queryFn: () => fetchMenuItems(effectiveCompanyId, userRole),
    enabled: Boolean(user && (userRole === 'superadmin' || effectiveCompanyId)),
    staleTime: 1000 * 60 * 5,
  });

  const create = useMutation({
    mutationFn: (data: Omit<MenuItem, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) =>
      createMenuItem(effectiveCompanyId || 'comp_global', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu_items'] });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<MenuItem> }) =>
      updateMenuItem(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu_items'] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteMenuItem(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu_items'] });
    },
  });

  return {
    items: query.data || [],
    isLoading: query.isLoading,
    createItem: create.mutateAsync,
    isCreating: create.isPending,
    updateItem: update.mutateAsync,
    deleteItem: remove.mutateAsync,
  };
}
