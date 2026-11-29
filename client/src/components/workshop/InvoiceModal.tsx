import React from 'react';
import { Printer, X, ShieldCheck } from 'lucide-react';
import type { WorkOrder } from '@/types/workshop';
import type { Company } from '@/types/company';

export interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: WorkOrder | null;
  company: Company | null;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  order,
  company,
}) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNumber = `FAC-${order.id.replace(/\D/g, '').slice(-6) || '1001'}`;
  const currentDate = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const partsTotal = order.costo_repuestos || 0;
  const laborTotal = order.costo_mano_obra || 0;
  const total = order.costo_total || partsTotal + laborTotal;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl my-8 rounded-2xl bg-white text-slate-900 shadow-2xl overflow-hidden print:m-0 print:p-0 print:shadow-none print:w-full">
        {/* Modal Controls Bar (hidden during print) */}
        <div className="flex items-center justify-between p-4 bg-slate-900 text-white print-hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Vista Previa de Factura Proforma
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 sm:p-12 space-y-8 bg-white print:p-6">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-slate-950 flex items-center justify-center text-amber-500 font-black text-2xl border border-amber-500/30 overflow-hidden">
                {company?.logoUrl ? (
                  <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
                ) : (
                  <span>MT</span>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-950 tracking-tight">
                  {company?.name || 'Mellos Truck S.A.S.'}
                </h1>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                  Taller de Modificaciones & Tienda Container • Pesados
                </p>
                <p className="text-[11px] text-slate-400">
                  {company?.address || 'Fontibón Zona Industrial, Bogotá D.C.'} • Tel: {company?.phone || '573104567890'}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="px-3 py-1 rounded bg-amber-100 text-amber-900 font-bold text-xs font-mono">
                {invoiceNumber}
              </span>
              <p className="text-xs text-slate-500 mt-2 font-medium">Fecha: {currentDate}</p>
              <p className="text-xs font-mono font-bold text-slate-700">Estado: {order.estado}</p>
            </div>
          </div>

          {/* Customer & Vehicle Info */}
          <div className="grid grid-cols-2 gap-6 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
            <div>
              <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                Datos del Cliente
              </p>
              <p className="font-bold text-slate-900 text-sm">{order.cliente}</p>
              <p className="text-slate-600 font-mono mt-0.5">Teléfono: {order.telefono}</p>
            </div>
            <div>
              <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                Datos del Vehículo
              </p>
              <p className="font-bold text-slate-900 text-sm">
                {order.marca} {order.linea}
              </p>
              <p className="text-slate-700 font-mono mt-0.5">
                Placa: <strong className="text-slate-950">{order.placa}</strong> • {order.color}
              </p>
            </div>
          </div>

          {/* Itemized Parts & Work Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Detalle de Repuestos, Lujos & Pailería
            </h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Descripción / Ítem</th>
                    <th className="py-2.5 px-4 font-mono">SKU</th>
                    <th className="py-2.5 px-4 text-center">Cant</th>
                    <th className="py-2.5 px-4 text-right">Precio Unitario</th>
                    <th className="py-2.5 px-4 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((it, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-medium text-slate-900">{it.nombre}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-500 text-[11px]">
                          {it.sku || '-'}
                        </td>
                        <td className="py-2.5 px-4 text-center font-bold">{it.cantidad}</td>
                        <td className="py-2.5 px-4 text-right font-mono">
                          {formatMoney(it.precio_unitario)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                          {formatMoney(it.subtotal)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-3 px-4 text-slate-400 italic text-center">
                        No se registraron repuestos del container (solo mano de obra de taller).
                      </td>
                    </tr>
                  )}
                  {/* Labor row */}
                  <tr className="bg-slate-50/70 font-medium">
                    <td colSpan={3} className="py-2.5 px-4 text-slate-800">
                      Mano de Obra Especializada (Pailería, Ajuste & Pintura Poliuretano)
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono">1</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                      {formatMoney(laborTotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Summary */}
          <div className="flex justify-end pt-2">
            <div className="w-full max-w-xs space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Repuestos:</span>
                <span className="font-mono">{formatMoney(partsTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Mano de Obra Taller:</span>
                <span className="font-mono">{formatMoney(laborTotal)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-950 pt-2 border-t-2 border-slate-900">
                <span>TOTAL A PAGAR:</span>
                <span className="font-mono text-amber-600">{formatMoney(total)}</span>
              </div>
            </div>
          </div>

          {/* Warranty & Footer */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Garantía de por vida en soldadura TIG y contra desprendimiento estructural.</span>
            </div>
            <div className="font-mono">Documento Proforma Sin Validez Tributaria Oficial</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
