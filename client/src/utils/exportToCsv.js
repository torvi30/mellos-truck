/**
 * Utilidad de exportación estructurada a Excel / CSV para Mellos Truck
 * Incluye Byte Order Mark (UTF-8 BOM) para compatibilidad nativa en Microsoft Excel en español.
 */

function escapeCsvCell(cell) {
  if (cell === null || cell === undefined) return '""';
  const str = String(cell);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

export function downloadCsv(headers, rows, filename = "reporte_mellos_truck.csv") {
  const bom = "\uFEFF";
  const headerLine = headers.map(escapeCsvCell).join(";");
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(";")).join("\r\n");
  const csvContent = bom + headerLine + "\r\n" + dataLines;

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exportar órdenes de taller y patio a CSV
 */
export function exportWorkshopOrdersToCsv(orders, filename = null) {
  const today = new Date().toISOString().split("T")[0];
  const finalName = filename || `reporte_taller_mellos_truck_${today}.csv`;

  const headers = [
    "Número de Orden",
    "Fecha de Ingreso",
    "Transportador / Cliente",
    "Teléfono",
    "Marca Camión",
    "Línea / Modelo",
    "Placa",
    "Etapa de Patio",
    "Mano de Obra Pailería/TIG (COP)",
    "Total Repuestos Container (COP)",
    "Total Liquidado (COP)",
    "Notas de Taller",
  ];

  const rows = orders.map((o) => {
    const labor = Number(o.laborCost || o.costo_mano_obra || 0);
    const partsList = o.partsUsed || o.repuestos || [];
    const parts = Array.isArray(partsList)
      ? partsList.reduce((acc, p) => acc + (Number(p.price || p.precio || 0) * Number(p.quantity || p.cantidad || 1)), 0)
      : 0;
    const total = Number(o.totalCost || o.total || (labor + parts));

    return [
      o.orderNumber || o.numero_orden || o.id?.slice(0, 8) || "N/A",
      o.entryDate || o.fecha_ingreso || o.createdAt?.slice(0, 10) || "N/A",
      o.clientName || o.cliente || "Sin registrar",
      o.clientPhone || o.telefono || "N/A",
      o.vehicleBrand || o.marca || "Pesado",
      o.vehicleModel || o.linea || "Personalizado",
      o.plate || o.placa || "S/P",
      o.stage || o.estado || "En Taller",
      labor.toLocaleString("es-CO"),
      parts.toLocaleString("es-CO"),
      total.toLocaleString("es-CO"),
      (o.notes || o.notas || "").replace(/\n/g, " "),
    ];
  });

  downloadCsv(headers, rows, finalName);
}

/**
 * Exportar inventario y Kardex del Container a CSV
 */
export function exportInventoryToCsv(products, filename = null) {
  const today = new Date().toISOString().split("T")[0];
  const finalName = filename || `kardex_inventario_mellos_truck_${today}.csv`;

  const headers = [
    "SKU / Código",
    "Nombre del Repuesto / Accesorio",
    "Categoría",
    "Stock Físico",
    "Stock Mínimo Alerta",
    "Precio Unitario (COP)",
    "Valor Total en Stock (COP)",
    "Estado de Inventario",
  ];

  const rows = products.map((p) => {
    const stock = Number(p.stock || 0);
    const minAlert = Number(p.min_stock_alert || 3);
    const price = Number(p.precio || 0);
    const totalVal = stock * price;
    const estado = stock <= 0 ? "AGOTADO" : stock <= minAlert ? "STOCK CRÍTICO" : "ÓPTIMO";

    return [
      p.sku || "N/A",
      p.nombre || "Sin nombre",
      p.categoria || "Acero Inoxidable",
      stock,
      minAlert,
      price.toLocaleString("es-CO"),
      totalVal.toLocaleString("es-CO"),
      estado,
    ];
  });

  downloadCsv(headers, rows, finalName);
}

/**
 * Exportar cotizaciones de clientes a CSV
 */
export function exportQuotesToCsv(quotes, filename = null) {
  const today = new Date().toISOString().split("T")[0];
  const finalName = filename || `cotizaciones_mellos_truck_${today}.csv`;

  const headers = [
    "ID Cotización",
    "Fecha",
    "Cliente",
    "Teléfono",
    "Ciudad",
    "Vehículo",
    "Placa",
    "Servicio / Accesorios Solicitados",
    "Detalles",
    "Estado Comercial",
  ];

  const rows = quotes.map((q) => [
    q.id?.slice(0, 8) || "N/A",
    q.created_at?.slice(0, 10) || today,
    q.client_name || "Sin nombre",
    q.phone || "N/A",
    q.city || "Colombia",
    q.vehicle_type || "Tractomula",
    q.plate || "S/P",
    q.service || "Personalización Acero",
    (q.details || "").replace(/\n/g, " "),
    (q.status || "nueva").toUpperCase(),
  ]);

  downloadCsv(headers, rows, finalName);
}
