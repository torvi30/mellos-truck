import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import ImageUploader from "../components/ImageUploader";
import BeforeAfterSlider from "../components/BeforeAfterSlider";
import InvoiceModal from "../components/InvoiceModal";
import { useAuth } from "../contexts/AuthContext.jsx";
import { workOrdersService, productsService, showroomService } from "../services/firebaseService.js";
import { showSuccessToast, showErrorToast, showConfirmAlert } from "../utils/alerts";
import { exportWorkshopOrdersToCsv } from "../utils/exportToCsv";
import {
  Wrench,
  Plus,
  Search,
  Truck,
  Layers,
  Archive,
  RotateCcw,
  Sparkles,
  MessageCircle,
  DollarSign,
  Package,
  Calendar,
  Phone,
  Trash2,
  ExternalLink,
  Receipt,
  CheckCircle2,
  X,
  ChevronRight,
  ChevronLeft,
  Filter,
  Eye,
  Copy,
  Send,
  Download,
  GripVertical,
  ClipboardCheck,
  Paintbrush,
  ArrowRightLeft,
} from "lucide-react";

const STAGES = [
  {
    id: "Ingreso",
    title: "INGRESO",
    subtitle: "Diagnóstico & Desarme",
    accentBorder: "border-t-sky-400",
    headerBg: "bg-sky-500/15",
    badgeBg: "bg-sky-500/25 text-sky-300 border-sky-400/50",
    dotColor: "bg-sky-400",
    icon: ClipboardCheck,
    dropHover: "ring-4 ring-sky-400/80 bg-sky-500/20 border-sky-400 border-dashed shadow-2xl shadow-sky-500/30 scale-[1.01]",
    progress: 20,
  },
  {
    id: "Taller",
    title: "TALLER",
    subtitle: "Pailería & Acero Inox",
    accentBorder: "border-t-amber-400",
    headerBg: "bg-amber-500/15",
    badgeBg: "bg-amber-500/25 text-amber-300 border-amber-400/50",
    dotColor: "bg-amber-400",
    icon: Wrench,
    dropHover: "ring-4 ring-amber-400/80 bg-amber-500/20 border-amber-400 border-dashed shadow-2xl shadow-amber-500/30 scale-[1.01]",
    progress: 45,
  },
  {
    id: "Pintura",
    title: "PINTURA",
    subtitle: "Poliuretano & Brillo",
    accentBorder: "border-t-purple-400",
    headerBg: "bg-purple-500/15",
    badgeBg: "bg-purple-500/25 text-purple-300 border-purple-400/50",
    dotColor: "bg-purple-400",
    icon: Paintbrush,
    dropHover: "ring-4 ring-purple-400/80 bg-purple-500/20 border-purple-400 border-dashed shadow-2xl shadow-purple-500/30 scale-[1.01]",
    progress: 70,
  },
  {
    id: "Terminado",
    title: "TERMINADO",
    subtitle: "Control Calidad & Showroom",
    accentBorder: "border-t-emerald-400",
    headerBg: "bg-emerald-500/15",
    badgeBg: "bg-emerald-500/25 text-emerald-300 border-emerald-400/50",
    dotColor: "bg-emerald-400",
    icon: Sparkles,
    dropHover: "ring-4 ring-emerald-400/80 bg-emerald-500/20 border-emerald-400 border-dashed shadow-2xl shadow-emerald-500/30 scale-[1.01]",
    progress: 90,
  },
  {
    id: "Entregado",
    title: "ENTREGADO",
    subtitle: "Despachada a Ruta",
    accentBorder: "border-t-cyan-400",
    headerBg: "bg-cyan-500/15",
    badgeBg: "bg-cyan-500/25 text-cyan-300 border-cyan-400/50",
    dotColor: "bg-cyan-400",
    icon: Truck,
    dropHover: "ring-4 ring-cyan-400/80 bg-cyan-500/20 border-cyan-400 border-dashed shadow-2xl shadow-cyan-500/30 scale-[1.01]",
    progress: 100,
  },
];

const DEFAULT_TRUCK_IMAGES = {
  Kenworth: "/images/showroom/kenworth_after.jpg",
  Mack: "/images/showroom/mack_truck_custom.jpg",
  Peterbilt: "/images/showroom/peterbilt_truck_custom.jpg",
  International: "/images/showroom/detail_bumper_chrome.jpg",
  Freightliner: "/images/showroom/kenworth_before.jpg",
};

export default function WorkshopPage() {
  const { isWorkshop } = useAuth();
  const [orders, setOrders] = useState([]);
  const [archivedOrders, setArchivedOrders] = useState([]);
  const [activeView, setActiveView] = useState("kanban"); // "kanban" | "history"
  const [invoiceOrderData, setInvoiceOrderData] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  // Modal Ingresar Mula
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    cliente: "",
    telefono: "",
    placa: "",
    marca: "Kenworth",
    linea: "T800 Aerocab",
    color: "",
    costo_mano_obra: "2500000",
    descripcion: "",
    before_url: "",
  });

  // Ficha Técnica / Modal Detalle 360
  const [activeTruckDetail, setActiveTruckDetail] = useState(null);
  const [editLaborCost, setEditLaborCost] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editBeforeUrl, setEditBeforeUrl] = useState("");
  const [editAfterUrl, setEditAfterUrl] = useState("");

  // Asignar repuesto
  const [assignForm, setAssignForm] = useState({
    productId: "",
    cantidad: 1,
  });

  // Notificación Profesional por WhatsApp
  const [whatsappModalOrder, setWhatsappModalOrder] = useState(null);
  const [whatsappTemplate, setWhatsappTemplate] = useState("fase"); // "fase" | "liquidacion" | "showroom" | "custom"
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [whatsappCustomNotes, setWhatsappCustomNotes] = useState("");
  const [promotingToShowroom, setPromotingToShowroom] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resOrders, resArchived, resProducts] = await Promise.all([
        workOrdersService.getAll({ include_archived: false }),
        workOrdersService.getAll({ only_archived: true }),
        productsService.getAll(),
      ]);

      setOrders(resOrders.orders || []);
      setArchivedOrders(resArchived.orders || []);
      setProducts(resProducts.products || []);
    } catch (err) {
      console.warn("Error cargando taller:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!createForm.cliente || !createForm.placa) {
      showErrorToast("Ingresa el nombre del cliente y la placa");
      return;
    }

    try {
      const res = await workOrdersService.create(createForm);
      if (res.success) {
        showSuccessToast(`Mula ${createForm.placa.toUpperCase()} ingresada al patio`);
        setShowCreateModal(false);
        setCreateForm({
          cliente: "",
          telefono: "",
          placa: "",
          marca: "Kenworth",
          linea: "T800 Aerocab",
          color: "",
          costo_mano_obra: "2500000",
          descripcion: "",
          before_url: "",
        });
        await loadData();
      }
    } catch (err) {
      showErrorToast("Error al ingresar la mula");
    }
  };

  // --- Funcionalidad Drag and Drop (Arrastrar y Soltar) ---
  const [draggedOrderId, setDraggedOrderId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const isDraggingRef = useRef(false);

  const handleDragStart = (e, orderId) => {
    isDraggingRef.current = true;
    setDraggedOrderId(orderId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(orderId));
  };

  const handleDragEnd = () => {
    setDraggedOrderId(null);
    setDragOverStage(null);
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 150);
  };

  const handleDragOver = (e, stageId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
    }
  };

  const handleDragLeave = (e, stageId) => {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    if (dragOverStage === stageId) {
      setDragOverStage(null);
    }
  };

  const handleDrop = async (e, targetStage) => {
    e.preventDefault();
    const orderId = e.dataTransfer.getData("text/plain") || draggedOrderId;
    setDragOverStage(null);
    setDraggedOrderId(null);

    if (!orderId) return;

    const currentOrder = orders.find((o) => String(o.id) === String(orderId));
    if (!currentOrder || currentOrder.estado === targetStage) return;

    // Actualización optimista inmediata en UI para respuesta instantánea
    setOrders((prev) =>
      prev.map((o) => (String(o.id) === String(orderId) ? { ...o, estado: targetStage } : o))
    );

    try {
      await workOrdersService.updateStatus(orderId, targetStage);
      showSuccessToast(`🚛 ${currentOrder.placa || "Mula"} movida a: [${targetStage}]`);
      await loadData();
      if (activeTruckDetail && String(activeTruckDetail.id) === String(orderId)) {
        setActiveTruckDetail((prev) => ({ ...prev, estado: targetStage }));
      }
    } catch (err) {
      showErrorToast("No se pudo actualizar el estado de la mula");
      await loadData();
    }
  };

  const handleStageChange = async (orderId, newStage) => {
    try {
      await workOrdersService.updateStatus(orderId, newStage);
      showSuccessToast(`Mula movida a fase: [${newStage}]`);
      await loadData();
      if (activeTruckDetail && activeTruckDetail.id === orderId) {
        setActiveTruckDetail((prev) => ({ ...prev, estado: newStage }));
      }
    } catch (err) {
      showErrorToast("No se pudo cambiar el estado");
    }
  };

  const handleOpenDetail = (order) => {
    setActiveTruckDetail(order);
    setEditLaborCost(String(order.costo_mano_obra || ""));
    setEditNotes(order.descripcion || "");
    setEditBeforeUrl(order.before_url || "");
    setEditAfterUrl(order.after_url || "");
  };

  const handleOpenWhatsApp = (order) => {
    setWhatsappModalOrder(order);
    setWhatsappPhone(order.telefono || "");
    setWhatsappCustomNotes("");
    if (order.estado === "Terminado" || order.estado === "Entregado") {
      setWhatsappTemplate(order.slug ? "showroom" : "fase");
    } else {
      setWhatsappTemplate("fase");
    }
  };

  const getWorkshopWhatsAppMessage = (order) => {
    if (!order) return "";
    const cliente = order.cliente || "Apreciado Cliente";
    const placa = (order.placa || "MULA").toUpperCase();
    const marca = order.marca || "Tractomula";
    const linea = order.linea || "";
    const estado = order.estado || "Taller";
    const slug = order.slug;
    const origin = typeof window !== "undefined" ? window.location.origin : "https://mellostruck.com";
    const showroomUrl = slug ? `${origin}/galeria/${slug}` : "";

    const totalRepuestos = (order.items || []).reduce((sum, it) => sum + (parseFloat(it.subtotal) || 0), 0);
    const totalLabor = parseFloat(order.costo_mano_obra) || 0;
    const grandTotal = totalLabor + totalRepuestos;

    if (whatsappTemplate === "fase") {
      let stageText = "";
      if (estado === "Ingreso") {
        stageText = `Tu mula ${marca} ${linea} (Placa *${placa}*) ya ingresó exitosamente al patio de *Mellos Truck*.\nIniciamos inspección técnica, diagnóstico y desmontaje inicial.`;
      } else if (estado === "Taller") {
        stageText = `Actualización de patio para tu mula ${marca} (Placa *${placa}*).\nEstamos en pleno proceso de pailería pesada, corte, soldadura TIG y ensamble de accesorios en acero inoxidable.`;
      } else if (estado === "Pintura") {
        stageText = `Excelente noticia sobre tu máquina (Placa *${placa}*).\nTu cabina y accesorios ya están en cabina para aplicación de pintura poliuretano automotriz y pulido brillo espejo.`;
      } else if (estado === "Terminado") {
        stageText = `🔥 ¡Tu tractomula (Placa *${placa}*) está *TERMINADA* y en control de calidad final!\nQuedó una auténtica obra de arte sobre ruedas. Ya puedes coordinar fecha y hora para el retiro en patio.`;
      } else if (estado === "Entregado") {
        stageText = `🚛💨 ¡Tu mula (Placa *${placa}*) ha sido despachada y entregada con éxito!\nGracias por confiar en *Mellos Truck* para tus proyectos de personalización artesanal. ¡Que ruede firme y seguro por todo el país!`;
      } else {
        stageText = `Actualización de tu máquina ${marca} (Placa *${placa}*) en fase *[${estado}]*.`;
      }

      return (
        `¡Hola ${cliente}! 🚛 Saludos de parte de *Mellos Truck - Personalización y Lujos Artesanales*.\n\n` +
        `${stageText}\n\n` +
        (whatsappCustomNotes ? `📝 *Nota del supervisor:* ${whatsappCustomNotes}\n\n` : "") +
        (showroomUrl ? `📸 *Pillate la ficha interactiva 4K aquí:*\n👉 ${showroomUrl}\n\n` : "") +
        `¡Seguimos comprometidos con la excelencia en cada milímetro!`
      );
    }

    if (whatsappTemplate === "liquidacion") {
      return (
        `¡Hola ${cliente}! 📋 Te compartimos el reporte financiero y liquidación de taller para tu mula ${marca} (Placa *${placa}*):\n\n` +
        `• Mano de obra artesanal: $${totalLabor.toLocaleString()} COP\n` +
        `• Repuestos & lujos de container (${order.items?.length || 0} ítems): $${totalRepuestos.toLocaleString()} COP\n` +
        `💰 *TOTAL CONSOLIDADO: $${grandTotal.toLocaleString()} COP*\n\n` +
        (whatsappCustomNotes ? `📝 *Detalle adicional:* ${whatsappCustomNotes}\n\n` : "") +
        `Puedes solicitar el soporte de factura detallado o coordinar la entrega con nosotros.\n¡Muchas gracias por tu confianza!`
      );
    }

    if (whatsappTemplate === "showroom") {
      return (
        `¡Pillate cómo quedó tu nave en Mellos Truck! 🔥🚛✨\n\n` +
        `*${marca} ${linea}* | Placa: *${placa}*\n` +
        `Propietario: *${cliente}*\n\n` +
        `Acabamos de generar tu ficha interactiva 4K con slider de transformación antes/después y planos de detalle:\n` +
        `👉 ${showroomUrl || `${origin}/galeria`}\n\n` +
        (whatsappCustomNotes ? `📝 *Nota:* ${whatsappCustomNotes}\n\n` : "") +
        `¡Presúmela con la familia y los colegas en ruta! Orgullosamente modificada por *Mellos Truck*.`
      );
    }

    // Custom
    return (
      `¡Hola ${cliente}! 🚛 Te escribimos del taller *Mellos Truck* respecto a tu mula (Placa *${placa}*):\n\n` +
      `${whatsappCustomNotes || "Te contactamos para coordinar avances de taller y detalles de tu proyecto."}\n\n` +
      (showroomUrl ? `👉 Ficha Técnica 4K: ${showroomUrl}\n\n` : "") +
      `Quedamos atentos a cualquier inquietud.`
    );
  };

  const handleSendWorkshopWhatsApp = () => {
    if (!whatsappModalOrder) return;
    const msg = getWorkshopWhatsAppMessage(whatsappModalOrder);
    let phoneClean = (whatsappPhone || whatsappModalOrder.telefono || "").replace(/[^0-9]/g, "");
    if (phoneClean && !phoneClean.startsWith("57") && phoneClean.length === 10) {
      phoneClean = "57" + phoneClean;
    }

    const waUrl = phoneClean
      ? `https://api.whatsapp.com/send?phone=${phoneClean}&text=${encodeURIComponent(msg)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;

    window.open(waUrl, "_blank");
    showSuccessToast("Abriendo WhatsApp para notificar al cliente...");
    setWhatsappModalOrder(null);
  };

  const handlePromoteToShowroom = async (order) => {
    if (!order) return;
    setPromotingToShowroom(true);
    try {
      const confirmed = await showConfirmAlert(
        "¿Promover Mula a Showroom 4K?",
        `Se creará una ficha pública interactiva con enlace mágico para la tractomula ${order.placa}. Estará disponible para compartir por WhatsApp y en la galería pública.`
      );
      if (!confirmed) {
        setPromotingToShowroom(false);
        return;
      }

      const showroomPayload = {
        brand: order.marca || "Kenworth",
        line: order.linea || "T800",
        plate: (order.placa || "").toUpperCase().trim(),
        color: order.color || "Personalizado",
        clientName: order.cliente || "Cliente Mellos Truck",
        phone: order.telefono || "",
        before_url: editBeforeUrl || order.before_url || "/images/showroom/kenworth_before.jpg",
        after_url: editAfterUrl || order.after_url || "/images/showroom/kenworth_after.jpg",
        description:
          editNotes ||
          order.descripcion ||
          `Transformación artesanal de pailería, lujos en acero inoxidable y pintura poliuretano realizada en patio Mellos Truck.`,
        model: order.linea || "2024",
        status: "completado",
      };

      const res = await showroomService.create(showroomPayload);
      if (res.success && res.project) {
        // Enlazar slug a la orden de trabajo
        await workOrdersService.update(order.id, {
          slug: res.project.slug,
          showroom_id: res.project.id,
        });

        showSuccessToast(`¡Mula publicada en Showroom 4K con enlace: /galeria/${res.project.slug}!`);
        if (activeTruckDetail && activeTruckDetail.id === order.id) {
          setActiveTruckDetail((prev) => ({
            ...prev,
            slug: res.project.slug,
            showroom_id: res.project.id,
          }));
        }
        await loadData();
      } else {
        showErrorToast("No se pudo crear la ficha en showroom");
      }
    } catch (err) {
      console.error("Error promoviendo a showroom:", err);
      showErrorToast("Error promoviendo al Showroom");
    } finally {
      setPromotingToShowroom(false);
    }
  };

  const handleSaveDetailUpdates = async () => {
    if (!activeTruckDetail) return;
    try {
      await workOrdersService.update(activeTruckDetail.id, {
        costo_mano_obra: parseFloat(editLaborCost) || 0,
        descripcion: editNotes,
        before_url: editBeforeUrl,
        after_url: editAfterUrl,
      });
      showSuccessToast("Ficha técnica actualizada");
      await loadData();
      setActiveTruckDetail(null);
    } catch (err) {
      showErrorToast("Error guardando cambios");
    }
  };

  const handleAssignItem = async (e) => {
    e.preventDefault();
    if (!assignForm.productId) {
      showErrorToast("Selecciona una pieza del Container");
      return;
    }
    try {
      const res = await workOrdersService.assignItem(
        activeTruckDetail.id,
        assignForm.productId,
        assignForm.cantidad
      );
      if (res.success) {
        showSuccessToast("Pieza asignada y descontada del stock del Container");
        setAssignForm({ productId: "", cantidad: 1 });
        await loadData();
        // refrescar detalle
        const updatedOrders = await workOrdersService.getAll({ include_archived: false });
        const updated = updatedOrders.orders.find((o) => o.id === activeTruckDetail.id);
        if (updated) setActiveTruckDetail(updated);
      }
    } catch (err) {
      showErrorToast(err.message || "Error al asignar pieza");
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await workOrdersService.removeItem(activeTruckDetail.id, itemId);
      showSuccessToast("Pieza retirada y stock devuelto al Container");
      await loadData();
      const updatedOrders = await workOrdersService.getAll({ include_archived: false });
      const updated = updatedOrders.orders.find((o) => o.id === activeTruckDetail.id);
      if (updated) setActiveTruckDetail(updated);
    } catch (err) {
      showErrorToast("Error al retirar la pieza");
    }
  };

  const handleToggleArchive = async (orderId, currentArchived) => {
    try {
      await workOrdersService.toggleArchive(orderId, !currentArchived);
      showSuccessToast(!currentArchived ? "Mula trasladada al Archivo Histórico" : "Mula devuelta al Tablero Activo");
      setActiveTruckDetail(null);
      await loadData();
    } catch (err) {
      showErrorToast("Error al archivar");
    }
  };

  const handleDeleteOrder = async (orderId) => {
    const ok = await showConfirmAlert("¿Estás seguro de eliminar esta orden?", "Esta acción reintegrará repuestos y borrará el historial.");
    if (!ok) return;
    try {
      await workOrdersService.delete(orderId);
      showSuccessToast("Orden eliminada del sistema");
      setActiveTruckDetail(null);
      await loadData();
    } catch (err) {
      showErrorToast("Error al eliminar orden");
    }
  };

  // Filtrado
  const currentList = activeView === "kanban" ? orders : archivedOrders;
  const filteredOrders = currentList.filter((o) => {
    if (stageFilter !== "all" && o.estado !== stageFilter) return false;
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      (o.placa && o.placa.toLowerCase().includes(term)) ||
      (o.cliente && o.cliente.toLowerCase().includes(term)) ||
      (o.marca && o.marca.toLowerCase().includes(term)) ||
      (o.linea && o.linea.toLowerCase().includes(term))
    );
  });

  const handleExportCsv = () => {
    const dataset = activeView === "kanban" ? orders : archivedOrders;
    if (!dataset || dataset.length === 0) {
      showErrorToast("No hay órdenes registradas para exportar en esta vista.");
      return;
    }
    const today = new Date().toISOString().split("T")[0];
    const name = activeView === "kanban"
      ? `mellos_truck_patio_activo_${today}.csv`
      : `mellos_truck_historico_taller_${today}.csv`;
    exportWorkshopOrdersToCsv(dataset, name);
    showSuccessToast(`¡Exportadas ${dataset.length} órdenes a Excel/CSV exitosamente!`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header de Taller */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">
            <Truck className="w-4 h-4" />
            <span>Trazabilidad & Línea de Producción</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Tablero de Taller & Patio de Mulas
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Flujo Kanban industrial con sincronización directa en Cloud Firestore.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {/* Switch de Vista: Kanban vs Historial */}
          <div className="bg-carbon-900 p-1 rounded-xl border border-white/10 flex gap-1">
            <button
              onClick={() => setActiveView("kanban")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeView === "kanban"
                  ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Patio Activo ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveView("history")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeView === "history"
                  ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archivo Histórico ({archivedOrders.length})</span>
            </button>
          </div>

          <button
            onClick={handleExportCsv}
            title="Exportar órdenes a archivo Excel / CSV con formato contable"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs bg-carbon-900 hover:bg-carbon-800 text-slate-200 border border-white/10 hover:border-emerald-500/50 hover:text-emerald-400 transition-all cursor-pointer shadow-md"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Exportar Excel</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Ingresar Mula</span>
          </button>
        </div>
      </div>

      {/* 2. Barra de Búsqueda y Filtros de Etapa */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por placa, transportador, marca..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          <button
            onClick={() => setStageFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              stageFilter === "all"
                ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                : "bg-carbon-900 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            Todas ({currentList.length})
          </button>
          {STAGES.map((st) => (
            <button
              key={st.id}
              onClick={() => setStageFilter(st.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                stageFilter === st.id
                  ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                  : "bg-carbon-900 text-slate-400 hover:text-white border border-white/5"
              }`}
            >
              {st.title} ({currentList.filter((o) => o.estado === st.id).length})
            </button>
          ))}
        </div>
      </div>

      {/* 3. Tablero Kanban Auténtico con Drag & Drop (5 Columnas por Etapas) */}
      {loading ? (
        <div className="py-24 text-center text-slate-500">
          <div className="inline-block w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-xs">Sincronizando mulas en taller con Firebase...</p>
        </div>
      ) : activeView === "kanban" ? (
        <div className="p-4 sm:p-6 rounded-3xl bg-[#141a24] border-2 border-slate-600/70 shadow-2xl space-y-4 shadow-black/80">
          {/* Barra Superior Informativa del Tablero */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2 pb-3 border-b border-slate-700/80">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shadow-md">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-white tracking-wide uppercase flex items-center gap-2">
                  <span>Tablero de Control de Patio & Taller</span>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-md bg-amber-500 text-carbon-950 font-black">
                    KANBAN V3
                  </span>
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Lanes operativas con soporte Drag & Drop en tiempo real para tractomulas y camiones pesados.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold self-start sm:self-auto">
              {draggedOrderId ? (
                <div className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-carbon-950 font-black flex items-center gap-2 shadow-lg animate-pulse">
                  <ArrowRightLeft className="w-4 h-4" />
                  <span>Arrastrando mula... ¡Suéltala en el carril deseado!</span>
                </div>
              ) : (
                <div className="px-3.5 py-1.5 rounded-xl bg-[#1c2333] border border-slate-600/80 text-slate-200 flex items-center gap-2 shadow-md">
                  <GripVertical className="w-4 h-4 text-amber-400" />
                  <span className="text-[11px]">
                    <strong className="text-white">Tablero Interactivo:</strong> Arrastra y suelta tarjetas entre columnas
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Carriles / Columnas del Tablero (Gris / Pizarra contrastado) */}
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
            {STAGES.map((st) => {
              const stageOrders = filteredOrders.filter((o) => o.estado === st.id);
              const StageIcon = st.icon || Layers;
              const isOver = dragOverStage === st.id;

              return (
                <div
                  key={st.id}
                  onDragOver={(e) => handleDragOver(e, st.id)}
                  onDragLeave={(e) => handleDragLeave(e, st.id)}
                  onDrop={(e) => handleDrop(e, st.id)}
                  className={`rounded-2xl border-t-[5px] ${st.accentBorder} bg-[#1f2737] border-x-2 border-b-2 border-slate-600/90 p-3.5 flex flex-col space-y-3 min-h-[560px] transition-all duration-200 shadow-xl ${
                    isOver ? st.dropHover : "shadow-black/60 hover:border-slate-500"
                  }`}
                >
                  {/* Header de Columna */}
                  <div className={`p-2.5 rounded-xl bg-[#131822] border border-slate-600 flex items-center justify-between shadow-sm`}>
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${st.badgeBg} border`}>
                        <StageIcon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${st.dotColor}`}></span>
                          <h3 className="font-black text-xs tracking-wider text-white uppercase">
                            {st.title}
                          </h3>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium block truncate max-w-[130px]">
                          {st.subtitle}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-[#1f2737] border border-slate-500 text-white shadow-inner font-mono">
                      {stageOrders.length}
                    </span>
                  </div>

                  {/* Indicador visual activo durante Drag & Drop */}
                  {isOver && (
                    <div className="py-2.5 px-3 rounded-xl bg-amber-500/20 border-2 border-dashed border-amber-400 text-amber-300 text-xs font-black text-center animate-pulse flex items-center justify-center gap-2 shadow-lg">
                      <ArrowRightLeft className="w-4 h-4 animate-bounce" />
                      <span>Soltar aquí para mover a {st.title}</span>
                    </div>
                  )}

                  {/* Lista de Mulas en esta etapa */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[72vh] pr-0.5 custom-scrollbar">
                    {stageOrders.length === 0 ? (
                      <div
                        className={`p-6 text-center text-xs rounded-xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-2 ${
                          isOver
                            ? "border-amber-400 bg-amber-500/15 text-amber-300"
                            : "border-slate-600 text-slate-400 bg-[#161d2a]"
                        }`}
                      >
                        <ArrowRightLeft className="w-5 h-5 text-slate-500 mb-1" />
                        <span className="font-bold text-slate-300">Sin mulas en esta fase</span>
                        <span className="text-[10px] text-slate-400">Arrastra una tarjeta aquí</span>
                      </div>
                    ) : (
                      stageOrders.map((order) => {
                        const nextStageIdx = STAGES.findIndex((s) => s.id === order.estado) + 1;
                        const nextStage = STAGES[nextStageIdx]?.id;
                        const prevStageIdx = STAGES.findIndex((s) => s.id === order.estado) - 1;
                        const prevStage = STAGES[prevStageIdx]?.id;
                        const isBeingDragged = String(draggedOrderId) === String(order.id);

                        return (
                          <div
                            key={order.id}
                            draggable={true}
                            onDragStart={(e) => handleDragStart(e, order.id)}
                            onDragEnd={handleDragEnd}
                            onClick={() => {
                              if (isDraggingRef.current) return;
                              handleOpenDetail(order);
                            }}
                            className={`p-3 rounded-xl bg-[#0c1017] border-2 transition-all duration-200 cursor-pointer select-none group relative shadow-lg ${
                              isBeingDragged
                                ? "opacity-35 scale-95 border-amber-400 border-dashed shadow-none"
                                : "border-slate-700/80 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-0.5"
                            }`}
                            title="Haz clic para abrir la ficha técnica completa 360°"
                          >
                            {/* Barra Superior: Grip, Placa Oficial, Color e Indicador Ficha */}
                            <div className="flex items-center justify-between gap-1.5 mb-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <div
                                  className="text-slate-500 group-hover:text-amber-400 transition-colors p-0.5 rounded cursor-grab"
                                  title="Arrastra para mover entre columnas"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <GripVertical className="w-3.5 h-3.5 flex-shrink-0" />
                                </div>
                                {/* Placa Colombiana Oficial */}
                                <span className="px-2 py-0.5 rounded bg-[#F8C100] text-black font-mono font-black text-xs border border-black/40 shadow-sm tracking-wider flex-shrink-0">
                                  {order.placa}
                                </span>
                                {order.color && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#18202d] text-amber-300/90 border border-slate-700/80 max-w-[80px] truncate">
                                    {order.color}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1 flex-shrink-0">
                                {order.slug && (
                                  <Link
                                    to={`/galeria/${order.slug}`}
                                    target="_blank"
                                    onClick={(e) => e.stopPropagation()}
                                    className="p-1 rounded-lg bg-[#18202d] border border-slate-700 text-cyan-400 hover:text-white hover:bg-slate-700"
                                    title="Ver Showroom Público 4K"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                  </Link>
                                )}
                                <div
                                  className="p-1 rounded-lg bg-[#18202d] text-slate-400 group-hover:text-amber-400 group-hover:bg-amber-400/10 transition-colors"
                                  title="Abrir ficha completa"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </div>
                              </div>
                            </div>

                            {/* Info Esencial: Modelo y Transportador */}
                            <div className="space-y-0.5 mb-2">
                              <div className="font-extrabold text-sm text-white truncate group-hover:text-amber-400 transition-colors">
                                {order.marca} {order.linea}
                              </div>
                              <div className="text-xs text-slate-400 truncate flex items-center gap-1">
                                <span className="text-slate-500 font-medium">Transp:</span>
                                <strong className="text-slate-300 font-semibold truncate">{order.cliente}</strong>
                              </div>
                            </div>

                            {/* Resumen Compacto: Repuestos y Monto Total */}
                            <div className="py-1 px-2 rounded-lg bg-[#141a24] border border-slate-800 flex items-center justify-between text-xs mb-2">
                              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                                <Package className="w-3 h-3 text-slate-500" />
                                {order.items?.length || 0} repuestos
                              </span>
                              <span className="font-extrabold text-amber-400 font-mono text-xs">
                                ${Number(order.costo_total || 0).toLocaleString()}
                              </span>
                            </div>

                            {/* Botonera de Acciones Rápidas */}
                            <div
                              className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {/* Botones de Flecha de Cambio Rápido de Fase */}
                              <div className="flex items-center gap-1">
                                {prevStage && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleStageChange(order.id, prevStage);
                                    }}
                                    className="p-1 rounded-lg bg-[#18202d] text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700"
                                    title={`Retroceder a ${prevStage}`}
                                  >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {nextStage && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleStageChange(order.id, nextStage);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500 hover:text-carbon-950 text-[10px] font-bold flex items-center gap-1 transition-colors"
                                    title={`Avanzar a ${nextStage}`}
                                  >
                                    <span>{nextStage}</span>
                                    <ChevronRight className="w-3 h-3" />
                                  </button>
                                )}
                              </div>

                              {/* Herramientas de WhatsApp, Factura y Botón Ficha */}
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenWhatsApp(order);
                                  }}
                                  className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-carbon-950 transition-colors"
                                  title="Notificar Avance por WhatsApp"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setInvoiceOrderData(order);
                                  }}
                                  className="p-1.5 rounded-lg bg-[#18202d] text-slate-300 hover:text-amber-400 hover:bg-slate-700 border border-slate-700 transition-colors"
                                  title="Generar Factura Proforma / Liquidación"
                                >
                                  <Receipt className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenDetail(order);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500 hover:text-carbon-950 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1 transition-colors"
                                  title="Abrir Ficha Técnica 360°"
                                >
                                  <span>Ficha</span>
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Vista Lista de Archivo Histórico */
        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="glass-card p-12 rounded-2xl text-center text-slate-500 space-y-2">
              <Archive className="w-10 h-10 mx-auto text-slate-600" />
              <p className="text-sm">No hay mulas archivadas en el historial.</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                className="glass-card p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <span className="font-mono font-black text-sm px-2.5 py-1 rounded bg-carbon-950 border border-white/10 text-amber-400">
                    {order.placa}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-white">
                      {order.marca} {order.linea}
                    </h4>
                    <p className="text-xs text-slate-400">{order.cliente} • Entregada</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-amber-400 mr-2">
                    ${Number(order.costo_total || 0).toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleToggleArchive(order.id, true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-carbon-800 text-slate-300 hover:text-white flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Reactivar en Patio</span>
                  </button>
                  <button
                    onClick={() => handleOpenDetail(order)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-carbon-950"
                  >
                    Ver Ficha
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* MODAL 1: Ingreso de Mula al Taller */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card max-w-xl w-full rounded-2xl p-6 space-y-4 border border-white/15 my-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Ingreso de Mula al Patio de Modificación</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre Transportador *</label>
                  <input
                    type="text"
                    required
                    value={createForm.cliente}
                    onChange={(e) => setCreateForm({ ...createForm, cliente: e.target.value })}
                    placeholder="Don Carlos Rodríguez"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Teléfono / WhatsApp</label>
                  <input
                    type="text"
                    value={createForm.telefono}
                    onChange={(e) => setCreateForm({ ...createForm, telefono: e.target.value })}
                    placeholder="573104567890"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Placa *</label>
                  <input
                    type="text"
                    required
                    value={createForm.placa}
                    onChange={(e) => setCreateForm({ ...createForm, placa: e.target.value })}
                    placeholder="WTL-892"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white uppercase font-mono focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Marca</label>
                  <select
                    value={createForm.marca}
                    onChange={(e) => setCreateForm({ ...createForm, marca: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="Kenworth">Kenworth</option>
                    <option value="Mack">Mack</option>
                    <option value="Peterbilt">Peterbilt</option>
                    <option value="Freightliner">Freightliner</option>
                    <option value="International">International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Línea</label>
                  <input
                    type="text"
                    value={createForm.linea}
                    onChange={(e) => setCreateForm({ ...createForm, linea: e.target.value })}
                    placeholder="T800 Aerocab"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Color de Cabina</label>
                  <input
                    type="text"
                    value={createForm.color}
                    onChange={(e) => setCreateForm({ ...createForm, color: e.target.value })}
                    placeholder="Azul Medianoche & Cromo"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Costo Mano de Obra ($COP)</label>
                  <input
                    type="number"
                    value={createForm.costo_mano_obra}
                    onChange={(e) => setCreateForm({ ...createForm, costo_mano_obra: e.target.value })}
                    placeholder="2500000"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Descripción del Trabajo</label>
                <textarea
                  rows="2"
                  value={createForm.descripcion}
                  onChange={(e) => setCreateForm({ ...createForm, descripcion: e.target.value })}
                  placeholder='Fabricación de bomper de 20", visera gangsta espejo, cornetas Hadley...'
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Foto de Ingreso (Antes)</label>
                <ImageUploader
                  label="Foto de Ingreso (Antes)"
                  value={createForm.before_url}
                  onChange={(url) => setCreateForm({ ...createForm, before_url: url })}
                  category="workshop"
                  mockupTitle={createForm.placa ? `${createForm.modelo || 'Mula'} - Placa ${createForm.placa}` : "Ingreso al Taller"}
                  mockupBadge="INGRESO A TALLER"
                  mockupSubtitle={createForm.descripcion || "Fabricación de accesorios y modificación pesada"}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110"
                >
                  Confirmar Ingreso al Patio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Ficha Técnica 360° / Consola de Control de la Mula */}
      {activeTruckDetail && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card max-w-4xl w-full rounded-2xl p-6 space-y-6 border border-white/20 my-6 max-h-[90vh] overflow-y-auto">
            {/* Header del Modal */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="font-mono font-black text-base px-3 py-1 rounded-lg bg-carbon-950 border border-white/15 text-amber-400">
                  {activeTruckDetail.placa}
                </span>
                <div>
                  <h2 className="text-xl font-extrabold text-white">
                    {activeTruckDetail.marca} {activeTruckDetail.linea}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Transportador: <strong>{activeTruckDetail.cliente}</strong> • Tel: {activeTruckDetail.telefono || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setInvoiceOrderData(activeTruckDetail)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-carbon-800 text-slate-200 border border-white/10 hover:text-amber-400 flex items-center gap-1.5"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Liquidación</span>
                </button>

                <button
                  onClick={() => setActiveTruckDetail(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Slider de Antes y Después en la Ficha Técnica */}
            {(activeTruckDetail.before_url || activeTruckDetail.after_url) && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Inspección Visual: Antes vs. Después
                </h4>
                <div className="max-w-2xl mx-auto rounded-xl overflow-hidden border border-white/10">
                  <BeforeAfterSlider
                    beforeImage={activeTruckDetail.before_url || "/images/showroom/kenworth_before.jpg"}
                    afterImage={activeTruckDetail.after_url || "/images/showroom/kenworth_after.jpg"}
                    aspectRatio="16/9"
                  />
                </div>
              </div>
            )}

            {/* Selector de Etapas Rápido */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Fase Actual en Patio
              </h4>
              <div className="grid grid-cols-5 gap-2">
                {STAGES.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => handleStageChange(activeTruckDetail.id, st.id)}
                    className={`py-2 px-1 rounded-xl text-xs font-black transition-all ${
                      activeTruckDetail.estado === st.id
                        ? "bg-amber-500 text-carbon-950 shadow-lg shadow-amber-500/20"
                        : "bg-carbon-900 text-slate-400 hover:text-white border border-white/5"
                    }`}
                  >
                    {st.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Desglose de Piezas Asignadas y Formulario de Agregar Repuesto */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Package className="w-4 h-4 text-amber-400" />
                  <span>Repuestos y Lujos Asignados desde el Container</span>
                </h4>
                <span className="text-xs text-slate-400">
                  Subtotal Repuestos: <strong className="text-amber-400">${Number(activeTruckDetail.costo_repuestos || 0).toLocaleString()}</strong>
                </span>
              </div>

              {/* Formulario para Asignar Pieza */}
              <form onSubmit={handleAssignItem} className="p-3.5 rounded-xl bg-carbon-900 border border-white/10 flex flex-col sm:flex-row gap-2 items-center">
                <select
                  value={assignForm.productId}
                  onChange={(e) => setAssignForm({ ...assignForm, productId: e.target.value })}
                  className="flex-1 w-full px-3 py-2 rounded-lg bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                >
                  <option value="">-- Seleccionar pieza del Container --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                      {p.nombre} ({p.sku}) - Stock: {p.stock} - ${Number(p.precio).toLocaleString()}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="number"
                    min="1"
                    value={assignForm.cantidad}
                    onChange={(e) => setAssignForm({ ...assignForm, cantidad: parseInt(e.target.value, 10) || 1 })}
                    className="w-20 px-2.5 py-2 rounded-lg bg-carbon-950 border border-white/10 text-xs text-white text-center focus:outline-none"
                    placeholder="Cant."
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-carbon-950 hover:brightness-110 whitespace-nowrap"
                  >
                    + Asignar
                  </button>
                </div>
              </form>

              {/* Lista de Piezas Asignadas */}
              {(!activeTruckDetail.items || activeTruckDetail.items.length === 0) ? (
                <div className="p-4 rounded-xl bg-carbon-950/60 border border-white/5 text-center text-xs text-slate-500">
                  No hay repuestos asignados a esta orden todavía.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeTruckDetail.items.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-carbon-950 border border-white/5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">{item.nombre}</span>
                        <span className="text-slate-500 ml-2">SKU: {item.sku}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400">{item.cantidad} x ${Number(item.precio_unitario).toLocaleString()}</span>
                        <span className="font-extrabold text-amber-400">${Number(item.subtotal).toLocaleString()}</span>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/20"
                          title="Retirar pieza y devolver stock al Container"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Edición de Costos y Enlaces Fotográficos */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mano de Obra Taller ($COP)</label>
                <input
                  type="number"
                  value={editLaborCost}
                  onChange={(e) => setEditLaborCost(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notas de Pailería / Trabajo</label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Foto de Ingreso (Antes)</label>
                <ImageUploader
                  label="Foto de Ingreso (Antes)"
                  value={editBeforeUrl}
                  onChange={(url) => setEditBeforeUrl(url)}
                  category="workshop"
                  mockupTitle={`${activeTruckDetail?.modelo || 'Mula'} - Placa ${activeTruckDetail?.placa || ''}`}
                  mockupBadge="ESTADO INICIAL"
                  mockupSubtitle="Ingreso al área de pailería / taller"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Foto de Entrega (Después)</label>
                <ImageUploader
                  label="Foto de Entrega (Después)"
                  value={editAfterUrl}
                  onChange={(url) => setEditAfterUrl(url)}
                  category="workshop"
                  mockupTitle={`${activeTruckDetail?.modelo || 'Mula'} - Placa ${activeTruckDetail?.placa || ''}`}
                  mockupBadge="ENTREGA FINAL"
                  mockupSubtitle="Modificación artesanal y pulido espejo concluido"
                />
              </div>

              {/* Previsualización Interactiva de Transformación en Vivo */}
              {editBeforeUrl && editAfterUrl && (
                <div className="rounded-2xl border border-amber-500/30 bg-carbon-950 p-4 space-y-3 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                      <span className="text-xs font-black text-white uppercase tracking-wider">
                        Previsualización de Transformación (Antes vs Después)
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                      Slider Interactivo
                    </span>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-white/10 shadow-inner">
                    <BeforeAfterSlider
                      beforeImage={editBeforeUrl}
                      afterImage={editAfterUrl}
                      beforeLabel="ESTADO INICIAL"
                      afterLabel="ACABADO MELLOS TRUCK"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Footer de Acciones del Modal */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleArchive(activeTruckDetail.id, activeTruckDetail.archivado)}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:text-white flex items-center gap-1.5"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{activeTruckDetail.archivado ? "Reactivar en Tablero" : "Archivar Mula"}</span>
                </button>

                <button
                  onClick={() => handleDeleteOrder(activeTruckDetail.id)}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenWhatsApp(activeTruckDetail)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-carbon-950 flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Notificar WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePromoteToShowroom(activeTruckDetail)}
                  disabled={promotingToShowroom}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 hover:brightness-110 flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
                  title="Crear o actualizar publicación en Showroom 4K"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{activeTruckDetail.slug ? "Actualizar Showroom 4K" : "Publicar en Showroom 4K"}</span>
                </button>

                {activeTruckDetail.slug && (
                  <Link
                    to={`/galeria/${activeTruckDetail.slug}`}
                    target="_blank"
                    className="p-2 rounded-xl text-xs font-bold bg-carbon-800 text-cyan-400 hover:text-white border border-cyan-500/30 flex items-center gap-1"
                    title="Abrir Showroom Público"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}

                <button
                  onClick={() => setActiveTruckDetail(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700"
                >
                  Cerrar
                </button>
                <button
                  onClick={handleSaveDetailUpdates}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Notificación Profesional de Taller por WhatsApp */}
      {whatsappModalOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setWhatsappModalOrder(null)}
        >
          <div
            className="glass-card max-w-xl w-full rounded-2xl p-6 space-y-4 border border-emerald-500/30 bg-carbon-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <MessageCircle className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Notificar Avance de Taller por WhatsApp</h3>
                  <p className="text-xs text-slate-400">
                    Mula: <strong className="text-amber-400 font-mono">{whatsappModalOrder.placa}</strong> • {whatsappModalOrder.marca} {whatsappModalOrder.linea}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappModalOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ficha rápida del cliente y teléfono */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-carbon-950/80 border border-white/5 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Cliente Destinatario</span>
                <strong className="text-white text-sm">{whatsappModalOrder.cliente || "Particular"}</strong>
                <span className="block text-[11px] text-amber-400 font-mono mt-0.5">
                  Fase: [{whatsappModalOrder.estado || "Taller"}]
                </span>
              </div>
              <div>
                <label className="text-slate-400 block text-[11px] mb-1">Teléfono WhatsApp (+57)</label>
                <input
                  type="text"
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  placeholder="300 123 4567"
                  className="w-full px-3 py-1.5 rounded-lg bg-carbon-900 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>

            {/* Selector de Plantilla */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Tipo de Notificación</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setWhatsappTemplate("fase")}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    whatsappTemplate === "fase"
                      ? "bg-emerald-500 text-carbon-950 border-emerald-400 shadow-md shadow-emerald-500/20"
                      : "bg-carbon-950 text-slate-400 border-white/10 hover:text-white"
                  }`}
                >
                  🚀 Fase Actual
                </button>
                <button
                  type="button"
                  onClick={() => setWhatsappTemplate("liquidacion")}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    whatsappTemplate === "liquidacion"
                      ? "bg-emerald-500 text-carbon-950 border-emerald-400 shadow-md shadow-emerald-500/20"
                      : "bg-carbon-950 text-slate-400 border-white/10 hover:text-white"
                  }`}
                >
                  📋 Liquidación
                </button>
                <button
                  type="button"
                  onClick={() => setWhatsappTemplate("showroom")}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    whatsappTemplate === "showroom"
                      ? "bg-emerald-500 text-carbon-950 border-emerald-400 shadow-md shadow-emerald-500/20"
                      : "bg-carbon-950 text-slate-400 border-white/10 hover:text-white"
                  }`}
                >
                  ✨ Enlace Mágico
                </button>
                <button
                  type="button"
                  onClick={() => setWhatsappTemplate("custom")}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    whatsappTemplate === "custom"
                      ? "bg-emerald-500 text-carbon-950 border-emerald-400 shadow-md shadow-emerald-500/20"
                      : "bg-carbon-950 text-slate-400 border-white/10 hover:text-white"
                  }`}
                >
                  💬 Personalizado
                </button>
              </div>
            </div>

            {/* Campo de nota o texto complementario */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                {whatsappTemplate === "custom" ? "Mensaje para el Cliente:" : "Nota Opcional del Taller:"}
              </label>
              <textarea
                rows="2"
                value={whatsappCustomNotes}
                onChange={(e) => setWhatsappCustomNotes(e.target.value)}
                placeholder={
                  whatsappTemplate === "custom"
                    ? "Escribe el mensaje libre que deseas enviar al cliente..."
                    : "Ej: Ya iniciamos corte láser de soportes y calibración..."
                }
                className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* Vista Previa del Mensaje en Burbuja de WhatsApp */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-400">
                  Vista Previa del Mensaje (WhatsApp Oficial):
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const txt = getWorkshopWhatsAppMessage(whatsappModalOrder);
                    navigator.clipboard.writeText(txt);
                    showSuccessToast("Mensaje copiado al portapapeles");
                  }}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copiar texto</span>
                </button>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0b141a] border border-emerald-500/30 text-xs text-emerald-100 whitespace-pre-line leading-relaxed font-sans shadow-inner max-h-48 overflow-y-auto custom-scrollbar">
                {getWorkshopWhatsAppMessage(whatsappModalOrder)}
              </div>
            </div>

            {/* Acciones */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setWhatsappModalOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSendWorkshopWhatsApp}
                className="px-5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-emerald-600 text-carbon-950 shadow-lg shadow-emerald-500/30 hover:brightness-110 flex items-center gap-1.5 transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Abrir en WhatsApp y Notificar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Factura / Liquidación */}
      {invoiceOrderData && (
        <InvoiceModal
          order={invoiceOrderData}
          onClose={() => setInvoiceOrderData(null)}
        />
      )}
    </div>
  );
}
