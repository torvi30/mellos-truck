import React, { useState, useEffect } from "react";
import { workOrdersService } from "../services/firebaseService.js";
import {
  Search,
  Truck,
  X,
  Clock,
  CheckCircle2,
  Wrench,
  ShieldCheck,
  Calendar,
  Phone,
  MessageCircle,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

const STAGES = [
  { id: "Recepción", label: "Recepción & Diagnóstico", percent: 20, desc: "Inspección de chasis y desmonte de piezas originales." },
  { id: "Chasis & Corte Láser", label: "Corte Láser & Soldadura TIG", percent: 40, desc: "Corte de lámina Inox 304 calibre 10 y soldadura TIG." },
  { id: "Montaje & Ajuste", label: "Montaje de Bomper & Viseras", percent: 60, desc: "Alineación milimétrica y fijación sobre chasis." },
  { id: "Iluminación & Lujos", label: "Iluminación LED & Cornetas", percent: 80, desc: "Instalación eléctrica IP68, cornetas Hadley y rines." },
  { id: "Entregado", label: "Pulido Espejo & Entrega", percent: 100, desc: "Pulido final tipo espejo, prueba de ruta y despacho." },
];

export default function TruckTrackerModal({
  isOpen,
  onClose,
  initialPlate = "",
  whatsappNumber = "573104567890",
}) {
  const cleanWa = String(whatsappNumber).replace(/\D/g, "") || "573104567890";
  const [searchPlate, setSearchPlate] = useState(initialPlate);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchedOrder, setMatchedOrder] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadOrders();
      if (initialPlate) {
        setSearchPlate(initialPlate);
      }
    }
  }, [isOpen, initialPlate]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await workOrdersService.getAll({ include_archived: true });
      const list = res.orders || [];
      setOrders(list);

      if (initialPlate) {
        findOrder(initialPlate, list);
      }
    } catch (err) {
      console.warn("Error cargando órdenes para rastreador:", err);
    } finally {
      setLoading(false);
    }
  };

  const findOrder = (plateQuery, orderList = orders) => {
    const clean = plateQuery.trim().toUpperCase().replace(/[^a-zA-Z0-9]/g, "");
    if (!clean) {
      setMatchedOrder(null);
      setHasSearched(false);
      return;
    }

    setHasSearched(true);
    const found = orderList.find(
      (o) => (o.placa || "").toUpperCase().replace(/[^a-zA-Z0-9]/g, "") === clean
    );
    setMatchedOrder(found || null);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    findOrder(searchPlate);
  };

  if (!isOpen) return null;

  // Calcular índice y porcentaje de avance
  const currentStageIndex = matchedOrder
    ? STAGES.findIndex((s) => s.id.toLowerCase() === (matchedOrder.estado || "").toLowerCase())
    : -1;
  const progressPercent =
    currentStageIndex !== -1 ? STAGES[currentStageIndex].percent : matchedOrder ? 50 : 0;

  const waJefePatio = encodeURIComponent(
    `¡Hola Mellos Truck! 🚛✨ Estoy consultando el estado de mi tractomula placa *${matchedOrder?.placa || searchPlate}* en el patio del taller. ¿Podrían confirmarme novedades?`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="rounded-3xl max-w-2xl w-full bg-carbon-900 border border-white/20 shadow-2xl overflow-hidden my-6 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-carbon-950 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block">
                Rastreo en Vivo de Patio & Taller
              </span>
              <h3 className="text-base font-black text-white">
                Estado de Transformación de Tu Mula
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-carbon-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario de Búsqueda de Placa */}
        <div className="p-4 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto custom-scrollbar">
          <form onSubmit={handleSearchSubmit} className="space-y-2">
            <label className="block text-xs font-bold text-slate-300">
              Ingresa la placa de tu tractomula:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={searchPlate}
                  onChange={(e) => setSearchPlate(e.target.value.toUpperCase())}
                  placeholder="Ej: WTL-892 o UFX-119"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-carbon-950 border border-white/10 text-sm text-white font-mono font-black tracking-widest placeholder-slate-500 focus:outline-none focus:border-amber-500/50 uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
              >
                Consultar Patio
              </button>
            </div>

            {/* Accesos rápidos de demostración */}
            <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
              <span>Probar con:</span>
              {["WTL-892", "UFX-119"].map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => {
                    setSearchPlate(pl);
                    findOrder(pl);
                  }}
                  className="font-mono font-bold text-amber-400 bg-carbon-950 px-2 py-0.5 rounded border border-white/5 hover:border-amber-500/40 cursor-pointer"
                >
                  {pl}
                </button>
              ))}
            </div>
          </form>

          {/* Resultado de Búsqueda */}
          {matchedOrder ? (
            <div className="space-y-5 animate-fade-in">
              {/* Tarjeta de Resumen de la Mula */}
              <div className="p-4 rounded-2xl bg-carbon-950 border border-white/10 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="inline-flex flex-col items-center justify-center bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-carbon-950 px-3 py-1 rounded-md border-2 border-carbon-950 shadow-lg">
                    <span className="font-mono font-black text-sm tracking-wider">
                      {matchedOrder.placa}
                    </span>
                    <span className="text-[7.5px] font-black uppercase tracking-widest text-carbon-900">
                      COLOMBIA
                    </span>
                  </div>
                  <div>
                    <h4 className="font-black text-white text-base">
                      {matchedOrder.marca} {matchedOrder.linea || "Tractomula"}
                    </h4>
                    <p className="text-xs text-slate-400">
                      Transportador: <strong className="text-slate-200">{matchedOrder.cliente || "Particular"}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Estado Actual</span>
                  <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center gap-1.5 mt-0.5">
                    <Wrench className="w-3 h-3" />
                    <span>{matchedOrder.estado || "En Adecuación"}</span>
                  </span>
                </div>
              </div>

              {/* Barra de Progreso Porcentual */}
              <div className="space-y-2 p-4 rounded-2xl bg-carbon-950/60 border border-white/5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-300">Avance Total de Transformación</span>
                  <span className="text-amber-400 font-mono text-sm">{progressPercent}%</span>
                </div>
                <div className="w-full h-3 bg-carbon-900 rounded-full overflow-hidden p-0.5 border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-1000 shadow-md shadow-amber-500/50"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Línea de Tiempo de 5 Etapas del Taller */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Ruta de Trabajo en Patio
                </h5>
                <div className="space-y-2">
                  {STAGES.map((stg, idx) => {
                    const isCompleted = progressPercent >= stg.percent;
                    const isCurrent = currentStageIndex === idx || (!isCompleted && progressPercent >= (STAGES[idx - 1]?.percent || 0));

                    return (
                      <div
                        key={stg.id}
                        className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                          isCompleted
                            ? "bg-carbon-950/80 border-emerald-500/30"
                            : isCurrent
                            ? "bg-amber-500/10 border-amber-500/40 shadow-md shadow-amber-500/10"
                            : "bg-carbon-950/30 border-white/5 opacity-60"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              isCompleted
                                ? "bg-emerald-500 text-carbon-950"
                                : isCurrent
                                ? "bg-amber-500 text-carbon-950 animate-pulse"
                                : "bg-carbon-800 text-slate-500"
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                          </div>
                          <div>
                            <h6 className={`text-xs font-bold ${isCurrent ? "text-amber-400" : isCompleted ? "text-white" : "text-slate-400"}`}>
                              {stg.label}
                            </h6>
                            <p className="text-[10px] text-slate-400">{stg.desc}</p>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          {stg.percent}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Botonera de Contacto y Showroom */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <a
                  href={`https://wa.me/${cleanWa}?text=${waJefePatio}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-black bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-carbon-950 flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Hablar con Jefe de Patio</span>
                </a>

                {matchedOrder.slug && (
                  <a
                    href={`/galeria/${matchedOrder.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-4 rounded-xl text-xs font-bold bg-carbon-800 border border-white/10 text-slate-200 hover:text-white flex items-center justify-center gap-2 transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Ver en Showroom 4K</span>
                  </a>
                )}
              </div>
            </div>
          ) : hasSearched ? (
            <div className="p-8 text-center space-y-3 bg-carbon-950/60 rounded-2xl border border-white/5 animate-fade-in">
              <AlertCircle className="w-10 h-10 text-amber-500/80 mx-auto" />
              <h4 className="text-sm font-bold text-white">No se encontró orden activa para {searchPlate}</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Verifica que la placa esté escrita correctamente o consulta con nuestro equipo si el ingreso es muy reciente.
              </p>
              <a
                href={`https://wa.me/${cleanWa}?text=${encodeURIComponent("Hola Mellos Truck, deseo consultar el ingreso de mi mula")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 hover:brightness-110"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
