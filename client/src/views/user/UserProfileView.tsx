import React, { useState, useRef } from 'react';
import { User, Save, Camera, UploadCloud } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { uploadUserAvatar } from '@/services/storageService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';

export const UserProfileView: React.FC = () => {
  const { user, updateDisplayName, updateAvatarUrl } = useAuth();
  const { success, error } = useToast();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName) return;

    setIsSaving(true);
    try {
      await updateDisplayName(displayName);
      success('¡Nombre público actualizado exitosamente!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al actualizar el perfil';
      error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsUploadingAvatar(true);
    try {
      const downloadUrl = await uploadUserAvatar(user.uid, file);
      await updateAvatarUrl(downloadUrl);
      success('¡Foto de perfil actualizada exitosamente!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al subir la foto de perfil';
      error(msg);
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Mi Perfil</h1>
          <Badge role={user?.role}>{user?.role === 'superadmin' ? 'Superadmin' : user?.role === 'admin' ? 'Administrador' : 'Empleado'}</Badge>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Gestiona tu información personal y foto de perfil.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Datos Personales</CardTitle>
          <CardDescription>Actualiza tu nombre público y foto de perfil</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar Uploader Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="relative group shrink-0">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-indigo-50 dark:bg-indigo-950/80 border-2 border-indigo-200 dark:border-indigo-500/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-xl shadow-md">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName || 'Avatar'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{user?.displayName?.charAt(0).toUpperCase() || 'U'}</span>
                )}
              </div>
              {isUploadingAvatar && (
                <div className="absolute inset-0 bg-slate-950/70 rounded-full flex items-center justify-center">
                  <Spinner size="sm" className="text-indigo-400" />
                </div>
              )}
            </div>

            <div className="flex-1 w-full">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">Foto de Perfil</div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                Formatos permitidos: PNG, JPG, WebP.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleAvatarFileChange}
                disabled={isUploadingAvatar}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                icon={isUploadingAvatar ? <UploadCloud className="w-3.5 h-3.5 animate-bounce" /> : <Camera className="w-3.5 h-3.5" />}
                className="w-full sm:w-auto justify-center"
              >
                {isUploadingAvatar ? 'Subiendo...' : 'Subir Nueva Foto'}
              </Button>
            </div>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <Input
              label="Nombre Completo / Nombre Público"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              leftIcon={<User className="w-4 h-4" />}
              required
            />

            <Input
              label="Correo Electrónico"
              value={user?.email || ''}
              disabled
              helperText="Correo verificado de tu cuenta."
            />

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                isLoading={isSaving}
                icon={<Save className="w-4 h-4" />}
                className="w-full sm:w-auto justify-center"
              >
                Guardar Perfil
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserProfileView;
