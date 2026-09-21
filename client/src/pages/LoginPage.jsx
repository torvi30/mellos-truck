import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { showSuccessToast, showErrorToast } from "../utils/alerts";
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Truck,
  User,
  Eye,
  EyeOff,
  KeyRound,
  Wrench,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Shield,
  Hammer,
} from "lucide-react";

export default function LoginPage() {
  const { user, login, register, resetPassword } = useAuth();
  const navigate = useNavigate();

  // Modos de Vista: "login" | "register" | "forgot"
  const [mode, setMode] = useState("login");

  // Formulario Login
  const [loginForm, setLoginForm] = useState({
    email: "admin@mellostrucks.com",
    password: "123456789",
  });

  // Formulario Registro
  const [registerForm, setRegisterForm] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "admin", // "admin" | "workshop"
  });

  // Formulario Recuperación
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Estados visuales
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (user) {
      navigate("/admin");
    }
  }, [user, navigate]);

  // 1. Manejo de Iniciar Sesión
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      await login(loginForm.email, loginForm.password);
      showSuccessToast("¡Bienvenido al Panel de Mellos Truck!");
      navigate("/admin");
    } catch (err) {
      setErrorMsg(err.message || "Credenciales inválidas.");
      showErrorToast(err.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  // 2. Manejo de Registro
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!registerForm.displayName.trim()) {
      setErrorMsg("Ingresa tu nombre completo.");
      return;
    }
    if (registerForm.password.length < 6) {
      setErrorMsg("La contraseña debe tener mínimo 6 caracteres.");
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setErrorMsg("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      await register(
        registerForm.email,
        registerForm.password,
        registerForm.displayName,
        registerForm.role
      );
      showSuccessToast("¡Cuenta creada exitosamente en Firebase!");
      navigate("/admin");
    } catch (err) {
      setErrorMsg(err.message || "Error al crear la cuenta.");
      showErrorToast(err.message || "No se pudo registrar la cuenta");
    } finally {
      setLoading(false);
    }
  };

  // 3. Manejo de Recuperación de Contraseña
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setForgotSuccess(false);

    if (!forgotEmail.trim()) {
      setErrorMsg("Ingresa el correo electrónico de tu cuenta.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(forgotEmail.trim());
      setForgotSuccess(true);
      showSuccessToast("Correo de recuperación enviado con éxito.");
    } catch (err) {
      setErrorMsg(err.message || "Error enviando correo de recuperación.");
      showErrorToast(err.message || "Error al solicitar recuperación");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setLoginForm({
      email: "admin@mellostrucks.com",
      password: "123456789",
    });
    setErrorMsg("");
    showSuccessToast("Credenciales de demostración cargadas.");
  };

  return (
    <div className="min-h-screen bg-carbon-950 flex flex-col justify-center items-center p-4 relative overflow-hidden selection:bg-amber-500 selection:text-carbon-950">
      {/* Luces de fondo ambientadas estilo taller nocturno */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 space-y-5">
        {/* Logo / Encabezado */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-black text-carbon-950 text-xl shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform">
              MT
            </div>
          </Link>
          <h1 className="text-2xl font-black text-white tracking-tight">
            MELLOS <span className="text-amber-400">TRUCK</span>
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Sistema Integral de Gerencia, Taller & Tienda Container
          </p>
        </div>

        {/* Pestañas de Alternancia (Login vs Registro) */}
        {mode !== "forgot" && (
          <div className="p-1 rounded-2xl bg-carbon-900 border border-white/10 flex gap-1 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg("");
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === "login"
                  ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20 font-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMsg("");
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === "register"
                  ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20 font-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Crear Cuenta
            </button>
          </div>
        )}

        {/* Tarjeta de Autenticación */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl space-y-5 animate-fade-in">
          {/* Mensaje de Error Global */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0"></span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* VISTA 1: INICIAR SESIÓN */}
          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="admin@mellostrucks.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">Contraseña</label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setErrorMsg("");
                      setForgotEmail(loginForm.email !== "admin@mellostrucks.com" ? loginForm.email : "");
                    }}
                    className="text-xs text-amber-400 hover:underline cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    title={showPassword ? "Ocultar" : "Mostrar"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/25 hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? "Verificando acceso..." : "Ingresar al Panel"}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          )}

          {/* VISTA 2: CREAR NUEVA CUENTA */}
          {mode === "register" && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre Completo
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={registerForm.displayName}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, displayName: e.target.value })
                    }
                    placeholder="Don Carlos Mello"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Correo Electrónico Corporativo
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, email: e.target.value })
                    }
                    placeholder="taller@mellostrucks.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Selector de Rol */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Rol de Operación
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegisterForm({ ...registerForm, role: "admin" })}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      registerForm.role === "admin"
                        ? "bg-amber-500 text-carbon-950 border-amber-400 shadow-md shadow-amber-500/20"
                        : "bg-carbon-900 text-slate-400 border-white/10 hover:text-white"
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Gerencia General</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterForm({ ...registerForm, role: "workshop" })}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      registerForm.role === "workshop"
                        ? "bg-orange-500 text-white border-orange-400 shadow-md shadow-orange-500/20"
                        : "bg-carbon-900 text-slate-400 border-white/10 hover:text-white"
                    }`}
                  >
                    <Hammer className="w-3.5 h-3.5" />
                    <span>Jefe de Patio & Taller</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Contraseña (Mínimo 6 caracteres)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={registerForm.password}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, password: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Confirmar Contraseña
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={registerForm.confirmPassword}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, confirmPassword: e.target.value })
                    }
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/25 hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer pt-2"
              >
                <span>{loading ? "Creando usuario en Firebase..." : "Crear Cuenta de Acceso"}</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* VISTA 3: RECUPERAR CONTRASEÑA */}
          {mode === "forgot" && (
            <div className="space-y-4">
              <div className="text-center space-y-1.5 pb-1">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-white">Recuperar Contraseña</h3>
                <p className="text-xs text-slate-400">
                  Ingresa tu correo y te enviaremos el enlace oficial para restablecer tu clave.
                </p>
              </div>

              {forgotSuccess ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs space-y-2 text-center animate-fade-in">
                  <CheckCircle2 className="w-7 h-7 mx-auto text-emerald-400" />
                  <p className="font-bold text-sm text-white">¡Enlace Enviado!</p>
                  <p className="text-slate-300">
                    Revisa tu bandeja de entrada o carpeta de spam en <strong>{forgotEmail}</strong> para crear tu nueva contraseña.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setForgotSuccess(false);
                    }}
                    className="mt-3 px-4 py-2 rounded-xl bg-carbon-800 text-amber-400 font-bold hover:bg-carbon-700 w-full"
                  >
                    Volver a Iniciar Sesión
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Correo Electrónico Registrado
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="admin@mellostrucks.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/25 hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{loading ? "Enviando correo..." : "Enviar Enlace de Recuperación"}</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setErrorMsg("");
                      }}
                      className="text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      ← Volver a Iniciar Sesión
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Botón de Acceso Rápido Demo (Siempre accesible en modo login) */}
          {mode === "login" && (
            <div className="pt-2 border-t border-white/5">
              <div className="p-3 rounded-2xl bg-carbon-950/80 border border-white/10 flex items-center justify-between gap-3">
                <div className="text-left">
                  <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider block">
                    Acceso de Prueba
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    admin@mellostrucks.com
                  </span>
                </div>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-carbon-950 transition-all flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Cargar Demo</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Link de Retorno a la Portada */}
        <div className="text-center">
          <Link
            to="/"
            className="text-xs text-slate-500 hover:text-amber-400 transition-colors font-medium flex items-center justify-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Volver a la vitrina pública de Mellos Truck</span>
          </Link>
        </div>
      </div>
    </div>
  );
}