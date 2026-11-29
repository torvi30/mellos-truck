import React, { useState } from 'react';
import {
  X,
  QrCode,
  Copy,
  ExternalLink,
  Printer,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface TableQRGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  companyName: string;
  companyTag?: string;
  initialTableCount?: number;
}

export const TableQRGeneratorModal: React.FC<TableQRGeneratorModalProps> = ({
  isOpen,
  onClose,
  companyId,
  companyName,
  companyTag,
  initialTableCount = 10,
}) => {
  const [tableCount, setTableCount] = useState<number>(Math.max(1, initialTableCount));
  const [selectedTable, setSelectedTable] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const tag = companyTag || companyId;
  const getTableUrl = (tableNum: number) => {
    return `${baseUrl}/${tag}/landing?mesa=${tableNum}`;
  };

  const getQRImageUrl = (url: string) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=${encodeURIComponent(url)}`;
  };

  const handleCopyLink = () => {
    const url = getTableUrl(selectedTable);
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const tablesHtml = Array.from({ length: tableCount }, (_, i) => i + 1)
      .map((num) => {
        const url = getTableUrl(num);
        const qrImg = getQRImageUrl(url);
        return `
          <div style="border: 2px dashed #94a3b8; border-radius: 16px; padding: 24px; text-align: center; width: 260px; margin: 12px; display: inline-block; page-break-inside: avoid; font-family: system-ui, -apple-system, sans-serif; background: #ffffff; box-sizing: border-box;">
            <div style="font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 6px;">${companyName}</div>
            <div style="font-size: 24px; font-weight: 900; color: #0f172a; margin-bottom: 14px;">🍽️ MESA #${num}</div>
            <div style="background: #ffffff; padding: 8px; border-radius: 12px; display: inline-block; border: 1px solid #e2e8f0; margin-bottom: 12px;">
              <img src="${qrImg}" alt="QR Mesa ${num}" style="width: 170px; height: 170px; display: block;" />
            </div>
            <div style="font-size: 12px; font-weight: 600; color: #334155; margin-bottom: 6px;">Escanea para ver la carta y ordenar</div>
            <div style="font-size: 9px; color: #94a3b8; word-break: break-all; font-family: monospace;">${url}</div>
          </div>
        `;
      })
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Códigos QR de Mesas - ${companyName}</title>
          <style>
            @media print {
              body { margin: 0; padding: 10px; background: #ffffff; }
              @page { margin: 1cm; size: auto; }
            }
          </style>
        </head>
        <body style="margin: 0; padding: 20px; text-align: center; background: #f8fafc; font-family: system-ui, sans-serif;">
          <h2 style="margin-bottom: 8px; color: #0f172a;">Códigos QR para Mesas</h2>
          <p style="margin-top: 0; margin-bottom: 24px; color: #64748b; font-size: 14px;">${companyName} • Total: ${tableCount} mesas listas para recortar</p>
          <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px;">
            ${tablesHtml}
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const currentUrl = getTableUrl(selectedTable);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Generador de QR para Mesas
              </h3>
              <p className="text-xs text-slate-400">
                Genera e imprime códigos QR para que los clientes ordenen desde su mesa
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Total de Mesas en el Local
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={tableCount}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(100, parseInt(e.target.value) || 1));
                  setTableCount(val);
                  if (selectedTable > val) setSelectedTable(val);
                }}
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-medium focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Mesa a Previsualizar
              </label>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(parseInt(e.target.value))}
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-medium focus:outline-none focus:border-indigo-500 text-sm"
              >
                {Array.from({ length: tableCount }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    Mesa #{num}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preview Card */}
          <div className="flex flex-col items-center justify-center p-6 bg-slate-950/40 rounded-2xl border-2 border-dashed border-slate-700/80 shadow-inner text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
              {companyName || 'Establecimiento'}
            </span>
            <span className="text-2xl font-black text-white mb-3">
              🍽️ Mesa #{selectedTable}
            </span>

            <div className="p-3 bg-white rounded-xl shadow-lg border border-slate-200 mb-3">
              <img
                src={getQRImageUrl(currentUrl)}
                alt={`QR Mesa ${selectedTable}`}
                className="w-44 h-44 object-contain"
              />
            </div>

            <p className="text-xs text-slate-400 max-w-sm mb-4">
              Escanea para abrir el menú digital configurado directamente para la Mesa #{selectedTable}
            </p>

            <div className="flex items-center gap-2 w-full max-w-md bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 text-xs text-slate-300">
              <span className="truncate flex-1 font-mono text-slate-400">{currentUrl}</span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg border border-slate-700 transition-colors shrink-0 text-[11px]"
                title="Copiar enlace"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-slate-400 hover:text-indigo-400 transition-colors"
                title="Probar enlace"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-slate-400 text-center sm:text-left">
            Imprime todas las {tableCount} mesas en formato tarjeta listas para recortar.
          </p>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 sm:flex-none justify-center"
            >
              Cerrar
            </Button>
            <Button
              type="button"
              onClick={handlePrint}
              icon={<Printer className="w-4 h-4" />}
              className="flex-1 sm:flex-none justify-center shadow-lg shadow-indigo-600/20"
            >
              Imprimir todas ({tableCount} mesas)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
