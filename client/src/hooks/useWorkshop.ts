/**
 * Workshop Hooks — TanStack Query wrappers for heavy-duty workshop operations.
 * ADR 001: TanStack Query for all asynchronous Firestore operations.
 * ADR 002: Tenant-scoped queries using companyId.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchWorkshopParts,
  createWorkshopPart,
  updateWorkshopPart,
  deleteWorkshopPart,
  fetchWorkOrders,
  createWorkOrder,
  updateWorkOrder,
  updateWorkOrderStage,
  deleteWorkOrder,
  fetchWorkshopQuotes,
  createWorkshopQuote,
  updateWorkshopQuoteStatus,
  deleteWorkshopQuote,
  fetchWorkshopClients,
  createWorkshopClient,
  updateWorkshopClient,
  deleteWorkshopClient,
  fetchWorkshopVehicles,
  createWorkshopVehicle,
  updateWorkshopVehicle,
  deleteWorkshopVehicle,
  fetchShowroomProjects,
  fetchShowroomProjectBySlug,
  createShowroomProject,
  updateShowroomProject,
  deleteShowroomProject,
  fetchWorkshopLandingConfig,
  saveWorkshopLandingConfig,
  seedWorkshopDemoData,
} from '@/services/workshopService';
import type {
  WorkshopPart,
  WorkOrder,
  WorkOrderStage,
  WorkshopQuote,
  QuoteStatus,
  WorkshopClient,
  WorkshopVehicle,
  ShowroomProject,
  WorkshopLandingConfig,
} from '@/types/workshop';

export const WORKSHOP_QUERY_KEYS = {
  parts: (companyId: string) => ['workshop_parts', companyId] as const,
  workOrders: (companyId: string) => ['work_orders', companyId] as const,
  quotes: (companyId: string) => ['workshop_quotes', companyId] as const,
  clients: (companyId: string) => ['workshop_clients', companyId] as const,
  vehicles: (companyId: string) => ['workshop_vehicles', companyId] as const,
  showroom: (companyId: string) => ['workshop_showroom', companyId] as const,
  showroomSlug: (companyId: string, slug: string) => ['workshop_showroom_slug', companyId, slug] as const,
  landingConfig: (companyId: string) => ['workshop_landing_config', companyId] as const,
};

// ══════════════════════════════════════════════════════════════════════════
// 1. PARTS & CONTAINER INVENTORY HOOKS
// ══════════════════════════════════════════════════════════════════════════

export function useWorkshopParts(companyId?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.parts(companyId || ''),
    queryFn: () => fetchWorkshopParts(companyId!),
    enabled: Boolean(companyId),
  });
}

export function useCreateWorkshopPart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      data,
    }: {
      companyId: string;
      data: Omit<WorkshopPart, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>;
    }) => createWorkshopPart(companyId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.parts(vars.companyId) });
    },
  });
}

export function useUpdateWorkshopPart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId: _companyId,
      id,
      data,
    }: {
      companyId: string;
      id: string;
      data: Partial<Omit<WorkshopPart, 'id' | 'companyId'>>;
    }) => updateWorkshopPart(id, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.parts(vars.companyId) });
    },
  });
}

export function useDeleteWorkshopPart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId: _companyId, id }: { companyId: string; id: string }) =>
      deleteWorkshopPart(id),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.parts(vars.companyId) });
    },
  });
}

// ══════════════════════════════════════════════════════════════════════════
// 2. PATIO & WORK ORDERS HOOKS
// ══════════════════════════════════════════════════════════════════════════

export function useWorkOrders(companyId?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.workOrders(companyId || ''),
    queryFn: () => fetchWorkOrders(companyId!),
    enabled: Boolean(companyId),
  });
}

export function useCreateWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      data,
    }: {
      companyId: string;
      data: Omit<WorkOrder, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>;
    }) => createWorkOrder(companyId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.workOrders(vars.companyId) });
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.parts(vars.companyId) });
    },
  });
}

export function useUpdateWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId: _companyId,
      id,
      data,
    }: {
      companyId: string;
      id: string;
      data: Partial<Omit<WorkOrder, 'id' | 'companyId'>>;
    }) => updateWorkOrder(id, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.workOrders(vars.companyId) });
    },
  });
}

export function useUpdateWorkOrderStage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId: _companyId,
      id,
      estado,
    }: {
      companyId: string;
      id: string;
      estado: WorkOrderStage;
    }) => updateWorkOrderStage(id, estado),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.workOrders(vars.companyId) });
    },
  });
}

export function useDeleteWorkOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId: _companyId, id }: { companyId: string; id: string }) =>
      deleteWorkOrder(id),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.workOrders(vars.companyId) });
    },
  });
}

// ══════════════════════════════════════════════════════════════════════════
// 3. QUOTES PIPELINE HOOKS
// ══════════════════════════════════════════════════════════════════════════

export function useWorkshopQuotes(companyId?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.quotes(companyId || ''),
    queryFn: () => fetchWorkshopQuotes(companyId!),
    enabled: Boolean(companyId),
  });
}

export function useCreateWorkshopQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      data,
    }: {
      companyId: string;
      data: Omit<WorkshopQuote, 'id' | 'companyId' | 'createdAt'>;
    }) => createWorkshopQuote(companyId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.quotes(vars.companyId) });
    },
  });
}

export function useUpdateWorkshopQuoteStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId: _companyId,
      id,
      status,
    }: {
      companyId: string;
      id: string;
      status: QuoteStatus;
    }) => updateWorkshopQuoteStatus(id, status),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.quotes(vars.companyId) });
    },
  });
}

export function useDeleteWorkshopQuote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId: _companyId, id }: { companyId: string; id: string }) =>
      deleteWorkshopQuote(id),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.quotes(vars.companyId) });
    },
  });
}

// ══════════════════════════════════════════════════════════════════════════
// 4. CLIENTS REGISTRY HOOKS
// ══════════════════════════════════════════════════════════════════════════

export function useWorkshopClients(companyId?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.clients(companyId || ''),
    queryFn: () => fetchWorkshopClients(companyId!),
    enabled: Boolean(companyId),
  });
}

export function useCreateWorkshopClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      data,
    }: {
      companyId: string;
      data: Omit<WorkshopClient, 'id' | 'companyId' | 'createdAt'>;
    }) => createWorkshopClient(companyId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.clients(vars.companyId) });
    },
  });
}

export function useUpdateWorkshopClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId: _companyId,
      id,
      data,
    }: {
      companyId: string;
      id: string;
      data: Partial<Omit<WorkshopClient, 'id' | 'companyId'>>;
    }) => updateWorkshopClient(id, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.clients(vars.companyId) });
    },
  });
}

export function useDeleteWorkshopClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId: _companyId, id }: { companyId: string; id: string }) =>
      deleteWorkshopClient(id),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.clients(vars.companyId) });
    },
  });
}

// ══════════════════════════════════════════════════════════════════════════
// 5. VEHICLES FLEET HOOKS
// ══════════════════════════════════════════════════════════════════════════

export function useWorkshopVehicles(companyId?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.vehicles(companyId || ''),
    queryFn: () => fetchWorkshopVehicles(companyId!),
    enabled: Boolean(companyId),
  });
}

export function useCreateWorkshopVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      data,
    }: {
      companyId: string;
      data: Omit<WorkshopVehicle, 'id' | 'companyId' | 'createdAt'>;
    }) => createWorkshopVehicle(companyId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.vehicles(vars.companyId) });
    },
  });
}

export function useUpdateWorkshopVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId: _companyId,
      id,
      data,
    }: {
      companyId: string;
      id: string;
      data: Partial<Omit<WorkshopVehicle, 'id' | 'companyId'>>;
    }) => updateWorkshopVehicle(id, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.vehicles(vars.companyId) });
    },
  });
}

export function useDeleteWorkshopVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId: _companyId, id }: { companyId: string; id: string }) =>
      deleteWorkshopVehicle(id),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.vehicles(vars.companyId) });
    },
  });
}

// ══════════════════════════════════════════════════════════════════════════
// 6. SHOWROOM PROJECTS HOOKS
// ══════════════════════════════════════════════════════════════════════════

export function useShowroomProjects(companyId?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.showroom(companyId || ''),
    queryFn: () => fetchShowroomProjects(companyId!),
    enabled: Boolean(companyId),
  });
}

export function useShowroomProjectBySlug(companyId?: string | null, slug?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.showroomSlug(companyId || '', slug || ''),
    queryFn: () => fetchShowroomProjectBySlug(companyId!, slug!),
    enabled: Boolean(companyId && slug),
  });
}

export function useCreateShowroomProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      data,
    }: {
      companyId: string;
      data: Omit<ShowroomProject, 'id' | 'companyId' | 'createdAt'>;
    }) => createShowroomProject(companyId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.showroom(vars.companyId) });
    },
  });
}

export function useUpdateShowroomProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId: _companyId,
      id,
      data,
    }: {
      companyId: string;
      id: string;
      data: Partial<Omit<ShowroomProject, 'id' | 'companyId'>>;
    }) => updateShowroomProject(id, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.showroom(vars.companyId) });
    },
  });
}

export function useDeleteShowroomProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId: _companyId, id }: { companyId: string; id: string }) =>
      deleteShowroomProject(id),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.showroom(vars.companyId) });
    },
  });
}

// ══════════════════════════════════════════════════════════════════════════
// 7. WORKSHOP LANDING CMS CONFIG HOOKS
// ══════════════════════════════════════════════════════════════════════════

export function useWorkshopLandingConfig(companyId?: string | null) {
  return useQuery({
    queryKey: WORKSHOP_QUERY_KEYS.landingConfig(companyId || ''),
    queryFn: () => fetchWorkshopLandingConfig(companyId!),
    enabled: Boolean(companyId),
  });
}

export function useSaveWorkshopLandingConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      data,
    }: {
      companyId: string;
      data: Partial<WorkshopLandingConfig>;
    }) => saveWorkshopLandingConfig(companyId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.landingConfig(vars.companyId) });
    },
  });
}

// ══════════════════════════════════════════════════════════════════════════
// 8. ONE-CLICK DEMO SEEDER HOOK
// ══════════════════════════════════════════════════════════════════════════

export function useSeedWorkshopData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (companyId: string) => seedWorkshopDemoData(companyId),
    onSuccess: (_, companyId) => {
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.parts(companyId) });
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.workOrders(companyId) });
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.showroom(companyId) });
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.vehicles(companyId) });
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.clients(companyId) });
      queryClient.invalidateQueries({ queryKey: WORKSHOP_QUERY_KEYS.landingConfig(companyId) });
    },
  });
}
