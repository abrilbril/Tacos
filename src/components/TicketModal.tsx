/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Ticket, X, Printer, CheckCircle2 } from 'lucide-react';
import { Pedido, DetallePedido, Platillo } from '../types';

interface TicketModalProps {
  pedido: Pedido;
  detalles: DetallePedido[];
  platillos: Platillo[];
  onClose: () => void;
}

export default function TicketModal({ pedido, detalles, platillos, onClose }: TicketModalProps) {
  // Map details to display readable names and rates
  const itemsWithNames = detalles.map(det => {
    const platilloEl = platillos.find(p => p.platillo_id === det.platillo_id_fk);
    return {
      nombre: platilloEl ? platilloEl.nombre : 'Taco Especial',
      precioUnitario: platilloEl ? platilloEl.precio : 0,
      cantidad: det.cantidad,
      subtotal: det.subtotal
    };
  });

  const formattedDate = new Date(pedido.fecha_hora).toLocaleString('es-MX', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const executePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="ticket-modal-overlay">
      <div className="bg-natural-cream rounded-2xl w-full max-w-sm overflow-hidden shadow-xl border border-natural-border flex flex-col my-8 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Toolbar (hidden on print) */}
        <div className="bg-natural-sage border-b border-natural-border px-5 py-3 flex items-center justify-between print:hidden">
          <span className="text-natural-green font-bold flex items-center gap-2 text-sm">
            <Ticket className="w-4 h-4 text-natural-amber" />
            Ticket de Venta Generado
          </span>
          <button 
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 p-1 rounded-full hover:bg-natural-border/30 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Successful Notification Banner (hidden on print) */}
        <div className="bg-emerald-50 border-b border-emerald-100 px-5 py-3 flex items-center gap-2 text-emerald-800 text-xs print:hidden">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
          <span>¡Pedido guardado con éxito en tu Google Sheet!</span>
        </div>

        {/* Ticket Paper Representation */}
        <div className="p-6 bg-[#fcfbf7] font-mono text-natural-charcoal flex-1" id="printable-ticket-area">
          <div className="text-center space-y-1 mb-4">
            {/* ASCII Mascot */}
            <pre className="text-[9px] leading-3 text-natural-amber font-bold whitespace-pre bg-natural-sage/50 p-2 rounded-lg border border-natural-border inline-block mb-1">
{`   /\\_/\\
  ( o.o )  TAQUERÍA
   > ^ <   CAT-COS`}
            </pre>
            <h2 className="text-lg font-serif font-black tracking-tight text-natural-green uppercase">TAQUERÍA CAT-COS</h2>
            <p className="text-[10px] text-[#7c7c6a]">Miau-buenos tacos y miau-baja grasa</p>
            <p className="text-[10px] text-[#7c7c6a]">Calle del Sabor #101, CDMX</p>
            <p className="text-[11px] text-[#7c7c6a] font-bold">RFC: CCOS-940721-TC1</p>
          </div>

          <div className="border-t border-dashed border-stone-400 my-3"></div>

          {/* Metadata of transaction */}
          <div className="text-xs space-y-1.5 text-stone-700 my-2">
            <div className="flex justify-between">
              <span>TICKET ID (PK):</span>
              <span className="font-bold text-natural-charcoal">{pedido.pedido_id}</span>
            </div>
            <div className="flex justify-between">
              <span>MESERO (FK):</span>
              <span className="font-bold text-natural-charcoal">{pedido.username_fk}</span>
            </div>
            <div className="flex justify-between">
              <span>FECHA:</span>
              <span>{formattedDate}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-stone-400 my-3"></div>

          {/* Ticket Items Grid */}
          <table className="w-full text-xs text-left text-stone-700">
            <thead>
              <tr className="text-natural-charcoal border-b border-stone-300 font-bold">
                <th className="pb-1.5">CONCEPTO</th>
                <th className="pb-1.5 text-center">CANT.</th>
                <th className="pb-1.5 text-right font-mono">P. UNIT</th>
                <th className="pb-1.5 text-right font-mono">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/50">
              {itemsWithNames.map((item, idx) => (
                <tr key={idx} className="align-top py-2">
                  <td className="py-2 pr-1 font-sans font-medium text-stone-850">{item.nombre}</td>
                  <td className="py-2 text-center font-bold font-mono">{item.cantidad}</td>
                  <td className="py-2 text-right font-mono">${item.precioUnitario.toFixed(2)}</td>
                  <td className="py-2 text-right font-bold font-mono text-stone-900">${item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-dashed border-stone-400 my-4"></div>

          {/* Totals */}
          <div className="space-y-1.5 text-xs text-stone-855">
            <div className="flex justify-between text-stone-700">
              <span>MÉTODO DE PAGO:</span>
              <span className="font-bold tracking-wider uppercase text-stone-900">{pedido.tipo_pago}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-stone-900 border-t border-stone-105 pt-2">
              <span>TOTAL DE LA VENTA:</span>
              <span className="text-lg font-serif font-black text-natural-amber">${pedido.total.toFixed(2)} MXN</span>
            </div>
          </div>

          <div className="border-t border-dashed border-stone-400 my-4"></div>

          {/* Whimsical footer */}
          <div className="text-center text-[10px] text-stone-500 space-y-1 my-2">
            <p className="font-bold text-[#5c6344] font-serif">¡MEOW-CHAS GRACIAS POR TU VISITA!</p>
            <p>Los tacos que te hacen ronronear de antojo.</p>
            <p className="font-mono text-[9px] mt-2 text-stone-400">--- Factura Simplificada ---</p>
          </div>
        </div>

        {/* Action button panel (hidden on print) */}
        <div className="bg-natural-sage border-t border-natural-border p-4 flex gap-3 print:hidden">
          <button
            onClick={executePrint}
            className="flex-1 bg-natural-green hover:bg-[#4d5339] text-white font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow transition-colors cursor-pointer uppercase tracking-wider"
          >
            <Printer className="w-4 h-4" />
            Imprimir Ticket
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-white hover:bg-natural-sage/50 border border-natural-border text-stone-705 font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer uppercase tracking-wider"
          >
            Cerrar Ventana
          </button>
        </div>

      </div>
    </div>
  );
}
