import React, { useState } from 'react';
import { Users, UserPlus, Trash2, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import { useCompanyUsers } from '@/hooks/useCompanyUsers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import type { Role } from '@/types/auth';

export const AdminDashboardView: React.FC = () => {
  const { user } = useAuth();
  const { success, info } = useToast();
  const tenantCompanyId = user?.companyId || '';
  const { data: company } = useCompany(tenantCompanyId || null);
  const { users, isLoading, addUser, isAddingUser, removeUser } = useCompanyUsers(tenantCompanyId);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<Role>('user');

  if (!user?.companyId && user?.role !== 'superadmin') {
    return (
      <div className="p-8 sm:p-12 text-center text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
        <Users className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-600 mb-3" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Sin Empresa Asignada</h2>
        <p className="text-sm max-w-md mx-auto">
          Tu cuenta está esperando la asignación de una empresa. Un superadministrador de la plataforma debe vincular tu empresa antes de que puedas gestionar miembros del equipo.
        </p>
      </div>
    );
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    await addUser({
      email,
      displayName: displayName || email.split('@')[0],
      role,
    });

    success(`¡Miembro "${email}" agregado al equipo!`);
    setEmail('');
    setDisplayName('');
    setRole('user');
    setIsModalOpen(false);
  };

  const handleRemove = async (uid: string, memberEmail: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este miembro del equipo de tu empresa?')) {
      await removeUser(uid);
      info(`Miembro "${memberEmail}" eliminado.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Equipo y Empleados</h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 uppercase tracking-wider">
              Administrador de Empresa
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gestionar usuarios estrictamente dentro de{' '}
            <strong className="text-indigo-600 dark:text-indigo-300 font-semibold">{company?.name || tenantCompanyId}</strong>
            {company?.name && <span className="font-mono text-slate-400 text-[11px] ml-1">({tenantCompanyId})</span>}
          </p>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<UserPlus className="w-4 h-4" />}
          className="shadow-lg shadow-indigo-600/20 w-full sm:w-auto justify-center"
        >
          Agregar Miembro
        </Button>
      </div>

      {/* Tenancy Security Banner */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">Aislamiento de Empresa Activo: </span>
          Todos los miembros y registros mostrados pertenecen exclusivamente a{' '}
          <strong className="text-indigo-600 dark:text-indigo-400">{company?.name || 'tu empresa'}</strong>.
        </div>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle>Miembros de la Empresa</CardTitle>
          <CardDescription>
            Cuentas activas con acceso autorizado al espacio de trabajo de tu empresa
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" className="text-indigo-500" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-xs">
              <Users className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
              Aún no hay miembros registrados en esta empresa.
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full text-left text-xs min-w-[620px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3 px-3">Miembro</th>
                    <th className="pb-3 px-3">Correo Electrónico</th>
                    <th className="pb-3 px-3">Rol</th>
                    <th className="pb-3 px-3">ID de Empresa</th>
                    <th className="pb-3 px-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {users.map((member) => (
                    <tr key={member.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3.5 px-3 font-medium text-slate-900 dark:text-white flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300">
                          {member.displayName?.[0] || member.email?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <span>{member.displayName || 'Usuario sin nombre'}</span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                          <span>{member.email}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <Badge role={member.role}>{member.role === 'admin' ? 'Administrador' : member.role === 'superadmin' ? 'Superadmin' : 'Empleado'}</Badge>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-500 dark:text-slate-400">
                        {member.companyId}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        {member.uid !== user?.uid ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemove(member.uid, member.email)}
                            className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            icon={<Trash2 className="w-3.5 h-3.5" />}
                          >
                            Eliminar
                          </Button>
                        ) : (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 italic pr-3">Tú</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Agregar Miembro al Equipo"
        description={`Crea una cuenta de empleado vinculada exclusivamente a ${company?.name || 'la empresa'} (${tenantCompanyId}).`}
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          <Input
            label="Nombre Completo"
            placeholder="ej. Juan Pérez"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />

          <Input
            label="Correo Electrónico"
            type="email"
            placeholder="juan@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Rol en la Empresa
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none transition-colors"
            >
              <option value="user">Empleado / Usuario Estándar</option>
              <option value="admin">Administrador de Empresa (Co-Administrador)</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isAddingUser}>
              Agregar al Equipo
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboardView;
