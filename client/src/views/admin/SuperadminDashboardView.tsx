import React, { useState } from 'react';
import {
  Building2,
  Plus,
  Search,
  Power,
  CheckCircle2,
  Clock,
  Users,
  Shield,
  Trash2,
  AlertTriangle,
  Crown,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompanies } from '@/hooks/useCompanies';
import { usePlatformUsers } from '@/hooks/usePlatformUsers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import type { UserProfile } from '@/types/auth';

export const SuperadminDashboardView: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { companies, isLoading: isLoadingCompanies, createCompany, isCreating, toggleCompanyStatus } = useCompanies();
  const {
    users,
    isLoading: isLoadingUsers,
    assignTenant,
    isAssigning,
    deleteUser,
    purgeUsers,
    isPurging,
    refetch: refetchUsers,
  } = usePlatformUsers();
  const { success, info, error } = useToast();

  const [activeTab, setActiveTab] = useState<'companies' | 'users'>('users');
  const [search, setSearch] = useState('');

  // Create Company Modal state
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [vertical, setVertical] = useState('bar-cafe');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminName, setAdminName] = useState('');

  // Assign Company Modal state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [assignCompanyId, setAssignCompanyId] = useState<string>('');

  // Purge Modal state
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);

  // Filtered Companies
  const filteredCompanies = companies.filter(
    (c) =>
      (c?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c?.vertical || '').toLowerCase().includes(search.toLowerCase()) ||
      (c?.id || '').toLowerCase().includes(search.toLowerCase())
  );

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const s = search.toLowerCase();
    const matchesEmail = (u?.email || '').toLowerCase().includes(s);
    const matchesName = (u?.displayName || '').toLowerCase().includes(s);
    const matchesCompany = (u?.companyId || '').toLowerCase().includes(s);
    const matchesRole = (u?.role || '').toLowerCase().includes(s);
    return matchesEmail || matchesName || matchesCompany || matchesRole;
  });

  const pendingUsersCount = users.filter((u) => u.role !== 'superadmin' && !u.companyId).length;

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !adminEmail) return;

    await createCompany({
      name,
      vertical,
      adminEmail,
      adminName: adminName || (adminEmail ? adminEmail.split('@')[0] : 'Admin'),
    });

    success(`Tenant "${name}" provisioned successfully!`);
    setName('');
    setAdminEmail('');
    setAdminName('');
    setIsCompanyModalOpen(false);
  };

  const handleToggleCompany = async (companyId: string, currentStatus: boolean, compName: string) => {
    await toggleCompanyStatus({ companyId, currentStatus });
    info(`Tenant "${compName}" ${currentStatus ? 'suspended' : 'activated'}.`);
  };

  const handleOpenAssign = (userItem: UserProfile) => {
    setSelectedUser(userItem);
    setAssignCompanyId(userItem.companyId || '');
    setIsAssignModalOpen(true);
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      await assignTenant({
        uid: selectedUser.uid,
        companyId: assignCompanyId ? assignCompanyId : null,
        role: selectedUser.role,
      });

      success(`Updated tenant assignment for ${selectedUser.email}!`);
      setIsAssignModalOpen(false);
      setSelectedUser(null);
    } catch {
      error('Failed to update tenant assignment.');
    }
  };

  const handleDeleteUser = async (userItem: UserProfile) => {
    if (userItem.uid === currentUser?.uid) {
      error('Cannot delete your own superadmin account!');
      return;
    }

    if (confirm(`Are you sure you want to permanently delete user profile for "${userItem.email}"?`)) {
      try {
        await deleteUser(userItem.uid);
        info(`User profile "${userItem.email}" deleted.`);
      } catch {
        error('Failed to delete user profile.');
      }
    }
  };

  const handlePurgeNonSuperadmins = async () => {
    try {
      const result = await purgeUsers(currentUser?.uid);
      success(`Successfully purged ${result.deletedCount} non-superadmin user profiles!`);
      setIsPurgeModalOpen(false);
      refetchUsers();
    } catch {
      error('Failed to purge user profiles.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Administración de la Plataforma</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/40 dark:border-amber-500/30 uppercase tracking-wider flex items-center gap-1 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
              <Crown className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Solo Superadmin
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Gestión global de empresas multitenant, asignación de cuentas y aprovisionamiento.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'companies' ? (
            <Button
              onClick={() => setIsCompanyModalOpen(true)}
              icon={<Plus className="w-4 h-4" />}
              className="shadow-lg shadow-indigo-600/20"
            >
              Crear Nueva Empresa
            </Button>
          ) : (
            <Button
              variant="danger"
              onClick={() => setIsPurgeModalOpen(true)}
              icon={<Trash2 className="w-4 h-4" />}
              className="shadow-lg shadow-rose-950/40 text-xs"
            >
              Purgar Usuarios de Prueba
            </Button>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-px">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition border-b-2 cursor-pointer ${
              activeTab === 'users'
                ? 'border-indigo-600 dark:border-indigo-500 text-indigo-700 dark:text-white bg-indigo-50/50 dark:bg-slate-900/60'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/60 dark:hover:bg-slate-800/20'
            }`}
          >
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Usuarios de la Plataforma</span>
            {pendingUsersCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 font-bold">
                {pendingUsersCount} sin asignar
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('companies')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition border-b-2 cursor-pointer ${
              activeTab === 'companies'
                ? 'border-indigo-600 dark:border-indigo-500 text-indigo-700 dark:text-white bg-indigo-50/50 dark:bg-slate-900/60'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/60 dark:hover:bg-slate-800/20'
            }`}
          >
            <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Empresas Registradas</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
              {companies.length}
            </span>
          </button>
        </div>

        <button
          onClick={() => refetchUsers()}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 px-2.5 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800/60 transition cursor-pointer"
          title="Actualizar datos de la plataforma"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Actualizar</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder={
              activeTab === 'companies'
                ? 'Buscar empresas por nombre o vertical...'
                : 'Buscar usuarios por correo, nombre o empresa...'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {activeTab === 'companies' ? (
            <>
              Mostrando <strong className="text-slate-900 dark:text-white">{filteredCompanies.length}</strong> de{' '}
              <strong className="text-slate-900 dark:text-white">{companies.length}</strong> empresas
            </>
          ) : (
            <>
              Mostrando <strong className="text-slate-900 dark:text-white">{filteredUsers.length}</strong> de{' '}
              <strong className="text-slate-900 dark:text-white">{users.length}</strong> usuarios ({pendingUsersCount} sin asignar)
            </>
          )}
        </div>
      </div>

      {/* Tab 1: Platform Users & Tenant Assignments */}
      {activeTab === 'users' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Cuentas de Usuarios de la Plataforma</CardTitle>
                <CardDescription>
                  Cuentas registradas en <code>/users</code>. Asigna empresas para otorgar acceso de administración.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingUsers ? (
              <div className="flex justify-center py-12">
                <Spinner size="lg" className="text-indigo-500" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                <Users className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                No se encontraron usuarios.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="pb-3 px-3">Usuario</th>
                      <th className="pb-3 px-3">Rol</th>
                      <th className="pb-3 px-3">Empresa Asignada</th>
                      <th className="pb-3 px-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredUsers.map((u) => {
                      const boundCompany = companies.find((c) => c.id === u.companyId);
                      const isSelf = u.uid === currentUser?.uid;

                      return (
                        <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0 overflow-hidden">
                                {u.avatarUrl ? (
                                  <img src={u.avatarUrl} alt={u.displayName || 'Avatar'} className="w-full h-full object-cover" />
                                ) : (
                                  u.displayName?.[0] || u.email?.[0]?.toUpperCase() || 'U'
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                                  <span>{u.displayName || 'Sin Nombre'}</span>
                                  {isSelf && (
                                    <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-200 dark:border-indigo-500/30">
                                      Tú
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">{u.email}</div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            {u.role === 'superadmin' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30">
                                <Crown className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Superadmin
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50">
                                <Shield className="w-3 h-3" /> Administrador
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-3">
                            {u.role === 'superadmin' ? (
                              <span className="text-slate-500 dark:text-slate-400 italic text-[11px]">
                                Control Global (Todas las Empresas)
                              </span>
                            ) : u.companyId ? (
                              <div className="flex items-center gap-1.5">
                                <span className="font-medium text-slate-900 dark:text-white">
                                  {boundCompany ? boundCompany.name : u.companyId}
                                </span>
                                <span className="text-[10px] font-mono text-slate-500">[{u.companyId}]</span>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 px-2 py-0.5 rounded text-[11px]">
                                <Clock className="w-3 h-3" /> Esperando Asignación de Empresa
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleOpenAssign(u)}
                                className="text-xs"
                              >
                                Asignar Empresa
                              </Button>
                              {!isSelf && (
                                <button
                                  onClick={() => handleDeleteUser(u)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                                  title="Eliminar perfil de usuario"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Companies List */}
      {activeTab === 'companies' && (
        <Card>
          <CardHeader>
            <CardTitle>Empresas Aprovisionadas</CardTitle>
            <CardDescription>Consultas directas a la colección raíz <code>/companies</code></CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingCompanies ? (
              <div className="flex justify-center py-12">
                <Spinner size="lg" className="text-indigo-500" />
              </div>
            ) : filteredCompanies.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                <Building2 className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                No se encontraron empresas con ese criterio de búsqueda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                      <th className="pb-3 px-3">Nombre de la Empresa</th>
                      <th className="pb-3 px-3">ID de Empresa</th>
                      <th className="pb-3 px-3">Vertical de Negocio</th>
                      <th className="pb-3 px-3">Estado</th>
                      <th className="pb-3 px-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {filteredCompanies.map((comp) => (
                      <tr key={comp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                        <td className="py-3.5 px-3 font-medium text-slate-900 dark:text-white flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs shrink-0 overflow-hidden">
                            {comp.logoUrl ? (
                              <img src={comp.logoUrl} alt={comp.name || 'Empresa'} className="w-full h-full object-cover" />
                            ) : (
                              comp.name?.[0]?.toUpperCase() || 'E'
                            )}
                          </div>
                          <span>{comp.name || 'Sin nombre'}</span>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-500 dark:text-slate-400">{comp.id}</td>
                        <td className="py-3.5 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 capitalize">
                            {comp.vertical}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          {comp.isActive ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Activa
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                              <Clock className="w-3.5 h-3.5" /> Suspendida
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleCompany(comp.id, comp.isActive, comp.name)}
                            className={comp.isActive ? 'text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300' : 'text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300'}
                            icon={<Power className="w-3.5 h-3.5" />}
                          >
                            {comp.isActive ? 'Suspender' : 'Activar'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Assign Company Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Asignar Empresa y Rol"
        description={`Configura el acceso a la organización para ${selectedUser?.email}`}
      >
        <form onSubmit={handleSaveAssignment} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Empresa Asignada
            </label>
            <select
              value={assignCompanyId}
              onChange={(e) => setAssignCompanyId(e.target.value)}
              className="block w-full rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">-- Ninguna (Sin Asignar / Pendiente) --</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id}) - {c.vertical}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">
              Cuando no esté asignada, el usuario tendrá una vista limitada esperando aprobación del superadministrador.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1 text-left">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
              <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Rol de la Cuenta: <strong className="capitalize text-slate-900 dark:text-white">{selectedUser?.role === 'superadmin' ? 'Superadmin' : selectedUser?.role === 'admin' ? 'Administrador' : 'Empleado'}</strong></span>
            </div>
            <p className="text-[11px] text-slate-500">
              Nota: El rol de Superadmin solo puede crearse o modificarse directamente en Firebase Cloud Firestore.
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsAssignModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isAssigning}>
              Guardar Asignación
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Company Modal */}
      <Modal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        title="Crear Nueva Empresa"
        description="Aprovisiona una nueva entidad empresarial y vincula a su administrador inicial."
      >
        <form onSubmit={handleCreateCompany} className="space-y-4">
          <Input
            label="Nombre de la Empresa"
            placeholder="ej. Café & Bar El Refugio"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Tipo de Establecimiento
            </label>
            <select
              value={vertical}
              onChange={(e) => setVertical(e.target.value)}
              className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none transition-colors"
            >
              <option value="bar-cafe">Café y Bar</option>
              <option value="bar">Bar / Discoteca / Pub</option>
              <option value="cafe">Cafetería</option>
              <option value="restaurant">Restaurante / Gastrobar</option>
            </select>
          </div>

          <Input
            label="Correo del Administrador Principal"
            type="email"
            placeholder="admin@empresa.com"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
          />

          <Input
            label="Nombre Completo del Administrador"
            placeholder="ej. Carlos Mendoza"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
          />

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsCompanyModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Aprovisionar Empresa
            </Button>
          </div>
        </form>
      </Modal>

      {/* Purge Confirmation Modal */}
      <Modal
        isOpen={isPurgeModalOpen}
        onClose={() => setIsPurgeModalOpen(false)}
        title="Purgar Cuentas de Prueba No-Superadmin"
        description="Limpia cuentas de prueba provisionadas erróneamente en la base de datos de Firestore."
      >
        <div className="space-y-4 text-left">
          <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-800/60 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-200 space-y-1">
              <p className="font-semibold">Advertencia de Acción Destructiva</p>
              <p>
                Esta operación eliminará todos los perfiles de usuario en <code>/users</code> que NO tengan el rol <code>superadmin</code>.
              </p>
              <p className="text-slate-400">
                Tu cuenta de superadmin ({currentUser?.email}) y la de tu socio permanecerán completamente intactas y seguras.
              </p>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsPurgeModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={handlePurgeNonSuperadmins}
              isLoading={isPurging}
              icon={<Trash2 className="w-4 h-4" />}
            >
              Confirmar y Purgar Usuarios
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SuperadminDashboardView;
