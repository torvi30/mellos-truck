import React, { useState } from 'react';
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  Search,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import { useWorkOrders, useShowroomProjects } from '@/hooks/useWorkshop';

export const WorkshopMagicLinksView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const { data: company } = useCompany(companyId);

  const { data: orders = [] } = useWorkOrders(companyId);
  const { data: projects = [] } = useShowroomProjects(companyId);

  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const companyTag = company?.companyTag || company?.slug || '';

  // Consolidate links from orders with slugs and showroom projects
  const itemsWithLinks = [
    ...orders
      .filter((o) => o.slug)
      .map((o) => ({
        id: o.id,
        title: `${o.marca} ${o.linea}`,
        plate: o.placa,
        client: o.cliente,
        phone: o.telefono,
        slug: o.slug!,
        type: 'Orden de Patio' as const,
        status: o.estado,
        image: o.after_url || o.before_url || '/images/showroom/kenworth_after.jpg',
      })),
    ...projects
      .filter((p) => p.slug)
      .map((p) => ({
        id: p.id,
        title: `${p.brand} ${p.line}`,
        plate: p.plate,
        client: p.clientName || 'Showroom Oficial',
        phone: p.phone || '',
        slug: p.slug,
        type: 'Showroom 4K' as const,
        status: p.status || 'Entregado',
        image: p.after_url,
      })),
  ];

  const filteredItems = itemsWithLinks.filter((it) => {
    const q = searchQuery.toLowerCase();
    return (
      it.title.toLowerCase().includes(q) ||
      it.plate.toLowerCase().includes(q) ||
      it.client.toLowerCase().includes(q) ||
      it.slug.toLowerCase().includes(q)
    );
  });

  const handleCopy = (slug: string) => {
    const fullUrl = `${window.location.origin}/${companyTag}/galeria/${slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Link2 className="w-4 h-4" />
            <span>Viralización & Fichas Comerciales</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Gestor de Magic Links</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Enlaces públicos exclusivos para cada mula modificada. Compártelos con los propietarios por WhatsApp para viralizar el trabajo del taller.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Buscar por placa, cliente o vehículo..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      {/* Magic Links List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => {
            const publicPath = `/${companyTag}/galeria/${item.slug}`;
            const fullUrl = `${window.location.origin}${publicPath}`;
            const cleanPhone = item.phone.replace(/\D/g, '');

            return (
              <div
                key={`${item.id}-${item.slug}`}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-md flex flex-col justify-between hover:border-amber-500/40 transition group"
              >
                <div>
                  <div className="relative h-36 bg-slate-950 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/85 text-amber-400 font-mono font-bold text-xs">
                      {item.plate}
                    </div>
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-amber-500/90 text-slate-950 font-black text-[10px] uppercase">
                      {item.type}
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {item.client} {item.phone ? `• ${item.phone}` : ''}
                    </p>

                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate">
                      /{companyTag}/galeria/{item.slug}
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleCopy(item.slug)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      {copiedSlug === item.slug ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-500" />}
                      <span>{copiedSlug === item.slug ? '¡Copiado!' : 'Copiar Enlace'}</span>
                    </button>

                    <a
                      href={publicPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white transition"
                      title="Abrir Ficha 4K"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {cleanPhone && (
                    <a
                      href={`https://wa.me/${cleanPhone}?text=Hola%20${encodeURIComponent(
                        item.client
                      )},%20te%20compartimos%20la%20ficha%20en%20alta%20definici%C3%B3n%20de%20tu%20mula%20modificada%20en%20Mellos%20Truck:%20${encodeURIComponent(
                        fullUrl
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 border border-emerald-500/30 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Enviar al Dueño por WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No hay vehículos con Magic Links creados todavía.
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkshopMagicLinksView;
