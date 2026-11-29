import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Building2, ArrowRight, UserPlus, LogIn, AlertCircle, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

function getFriendlyFirebaseErrorMessage(errorMsg: string): string {
  if (errorMsg.includes('auth/popup-closed-by-user')) {
    return 'La ventana de inicio de sesión fue cerrada antes de completar la verificación.';
  }
  if (errorMsg.includes('auth/unauthorized-domain')) {
    return 'Este dominio (localhost o tu IP local) no está autorizado en la Consola de Firebase. Ve a Firebase Console > Authentication > Settings > Authorized domains y agrégalo.';
  }
  if (errorMsg.includes('auth/operation-not-allowed')) {
    return 'Este proveedor de inicio de sesión no está habilitado en Firebase Console. Ve a Authentication > Sign-in method y habilita Google o Correo/Contraseña.';
  }
  if (errorMsg.includes('auth/user-not-found') || errorMsg.includes('auth/wrong-password') || errorMsg.includes('auth/invalid-credential')) {
    return 'Correo o contraseña incorrectos. Por favor verifica tus credenciales o crea una cuenta.';
  }
  if (errorMsg.includes('auth/email-already-in-use')) {
    return 'Ya existe una cuenta registrada con este correo electrónico. Por favor inicia sesión.';
  }
  if (errorMsg.includes('auth/weak-password')) {
    return 'La contraseña es muy débil. Debe tener al menos 6 caracteres.';
  }
  if (errorMsg.includes('auth/invalid-email')) {
    return 'Por favor ingresa una dirección de correo electrónico válida.';
  }
  return errorMsg;
}

export const LoginView: React.FC = () => {
  const { user, loginWithEmail, registerWithEmail, loginWithGoogle, resetPassword, isLoading } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resetSuccessMessage, setResetSuccessMessage] = useState<string | null>(null);
  const [isSendingReset, setIsSendingReset] = useState(false);

  // If already authenticated by onAuthStateChanged stream, redirect to dashboard
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetSuccessMessage(null);

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Por favor ingresa tu correo electrónico para recuperar la contraseña.');
        return;
      }

      setIsSendingReset(true);
      try {
        await resetPassword(email.trim());
        setResetSuccessMessage(
          `Enlace de recuperación enviado a ${email.trim()}. Revisa tu bandeja de entrada o carpeta de spam.`
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error al enviar el correo de recuperación';
        setError(getFriendlyFirebaseErrorMessage(msg));
      } finally {
        setIsSendingReset(false);
      }
      return;
    }

    if (!email || !password) {
      setError('Por favor ingresa tanto el correo como la contraseña.');
      return;
    }

    try {
      if (mode === 'signup') {
        if (!displayName.trim()) {
          setError('Por favor ingresa tu nombre completo.');
          return;
        }
        await registerWithEmail(email.trim(), password, displayName.trim());
      } else {
        await loginWithEmail(email.trim(), password);
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error de autenticación';
      setError(getFriendlyFirebaseErrorMessage(msg));
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setResetSuccessMessage(null);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err: unknown) {
      console.error('Google sign-in error:', err);
      const msg = err instanceof Error ? err.message : 'Google sign-in failed';
      setError(getFriendlyFirebaseErrorMessage(msg));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Top Theme Switcher */}
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle showLabel />
      </div>

      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-indigo-600/10 dark:bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-purple-600/10 dark:bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-300">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600/10 dark:bg-indigo-600/20 border border-indigo-500/20 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 mb-4 shadow-lg shadow-indigo-500/10 backdrop-blur-sm">
            <Building2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Arquitectura SaaS Core</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Plataforma Multitenant &bull; Portal Empresarial</p>
        </div>

        <Card className="border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/70 backdrop-blur-xl shadow-xl dark:shadow-2xl">
          <CardHeader className="text-center pb-4">
            {mode !== 'forgot' ? (
              <div className="flex rounded-lg bg-slate-100 dark:bg-slate-950/60 p-1 mb-4 border border-slate-200 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                    setResetSuccessMessage(null);
                  }}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                    setResetSuccessMessage(null);
                  }}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Crear Cuenta
                </button>
              </div>
            ) : null}

            <CardTitle className="text-xl">
              {mode === 'signin'
                ? '¡Bienvenido de vuelta!'
                : mode === 'signup'
                ? 'Crear Cuenta Empresarial'
                : 'Restablecer Contraseña'}
            </CardTitle>
            <CardDescription>
              {mode === 'signin'
                ? 'Ingresa tus credenciales verificadas o continúa con Google'
                : mode === 'signup'
                ? 'Registra tu usuario administrador en la plataforma'
                : 'Ingresa tu correo para recibir las instrucciones de recuperación'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {error && (
              <div className="p-3 text-xs rounded-lg bg-rose-950/70 border border-rose-800/80 text-rose-300 flex items-start gap-2.5 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <div>{error}</div>
              </div>
            )}

            {resetSuccessMessage && (
              <div className="p-3 text-xs rounded-lg bg-emerald-950/70 border border-emerald-800/80 text-emerald-300 flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <div>{resetSuccessMessage}</div>
              </div>
            )}

            {mode !== 'forgot' && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full py-2.5 font-medium flex items-center justify-center gap-2"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  icon={
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#EA4335"
                        d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.7 1 4 3.5 2.2 7.1l3.7 2.8C6.8 7.3 9.2 5 12 5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h6c-.3 1.4-1 2.5-2.2 3.3v2.8h3.6c2.1-1.9 3.2-4.7 3.2-8.1z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.9 14.1c-.2-.7-.3-1.4-.3-2.1s.1-1.4.3-2.1V7.1H2.2C1.4 8.6 1 10.2 1 12s.4 3.4 1.2 4.9l3.7-2.8z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.3 1.1-3.7 1.1-2.8 0-5.2-1.9-6.1-4.5H2.2v2.8C4 20.5 7.7 23 12 23z"
                      />
                    </svg>
                  }
                >
                  Continuar con Google
                </Button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white dark:bg-slate-900 px-2 text-slate-500 font-medium tracking-wider">
                      O con correo y contraseña
                    </span>
                  </div>
                </div>
              </>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <Input
                  label="Nombre Completo"
                  type="text"
                  placeholder="ej. Daniel Buitrago"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              )}

              <Input
                label="Correo Electrónico"
                type="email"
                placeholder="nombre@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
                required
              />

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Contraseña
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setError(null);
                          setResetSuccessMessage(null);
                        }}
                        className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition cursor-pointer"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    )}
                  </div>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    leftIcon={<Lock className="w-4 h-4" />}
                    required
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full py-2.5 mt-2"
                isLoading={isLoading || isSendingReset}
                icon={
                  mode === 'forgot' ? (
                    <KeyRound className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )
                }
              >
                {mode === 'signin'
                  ? 'Iniciar Sesión'
                  : mode === 'signup'
                  ? 'Registrar Cuenta'
                  : 'Enviar Enlace de Recuperación'}
              </Button>

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                    setResetSuccessMessage(null);
                  }}
                  className="w-full py-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Volver al inicio de sesión
                </button>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginView;
