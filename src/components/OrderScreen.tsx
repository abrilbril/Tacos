/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ShoppingCart, CreditCard, Banknote, Landmark, ChevronUp, ChevronDown, Trash, Clock, DollarSign, Receipt, Info, Plus, Minus } from 'lucide-react';
import { Platillo, TipoPago, Pedido, DetallePedido } from '../types';

export interface CartItem {
  platillo: Platillo;
  cantidad: number;
}

interface OrderScreenProps {
  cart: CartItem[];
  pedidos: Pedido[];
  detallePedidos: DetallePedido[];
  platillos: Platillo[];
  onUpdateCartItemQty: (platillo_id: string, delta: number) => void;
  onRemoveCartItem: (platillo_id: string) => void;
  onClearCart: () => void;
  onRegisterSale: (tipoPago: TipoPago) => Promise<{ pedido: Pedido; detalles: DetallePedido[] }>;
  onShowHistoricTicket: (pedido: Pedido, detalles: DetallePedido[]) => void;
}

export default function OrderScreen({
  cart,
  pedidos,
  detallePedidos,
  platillos,
  onUpdateCartItemQty,
  onRemoveCartItem,
  onClearCart,
  onRegisterSale,
  onShowHistoricTicket,
}: OrderScreenProps) {
  const [selectedPayment, setSelectedPayment] = useState<TipoPago>('efectivo');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const cartSubtotal = cart.reduce((sum, item) => sum + item.platillo.precio * item.cantidad, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setErrorMsg('No hay tacos agregados a la orden.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await onRegisterSale(selectedPayment);
    } catch (err: any) {
      setErrorMsg(err.message || 'Ocurrió un error al registrar la venta en Google Sheets.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShowTicket = (pedido: Pedido) => {
    // Filter out the detail lines associated with this specific order (PK/FK)
    const matchingDetails = detallePedidos.filter(d => d.pedido_id_fk === pedido.pedido_id);
    onShowHistoricTicket(pedido, matchingDetails);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="orders-screen-root">
      
      {/* LEFT: CART BUILDER & PAYMENT SELECTOR (7 Cols) */}
      <div className="lg:col-span-7 space-y-6 text-natural-charcoal">
        
        {/* Cart Listing */}
        <div className="bg-natural-cream rounded-2xl border border-natural-border p-6 shadow-xs overflow-hidden flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-natural-border mb-4">
            <h3 className="font-serif font-bold text-natural-green text-base flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-natural-amber" />
              Orden Actual
            </h3>
            {cart.length > 0 && (
              <button
                onClick={onClearCart}
                className="text-stone-400 hover:text-red-500 text-xs font-bold hover:bg-natural-sage px-2.5 py-1 rounded-lg transition-colors"
              >
                Limpiar todo
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="text-center py-10 text-stone-400 font-medium space-y-2">
              <p className="text-sm">No hay tacos en la orden actual.</p>
              <p className="text-xs text-[#7c7c6a] font-normal">Ve a la pestaña "Menú de Tacos" y añade algunos.</p>
            </div>
          ) : (
            <div className="divide-y divide-natural-border max-h-[30rem] overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item.platillo.platillo_id} className="py-4 flex items-center justify-between">
                  {/* Name and unit price */}
                  <div className="space-y-1 pr-4">
                    <h4 className="font-serif font-bold text-natural-green text-sm">{item.platillo.nombre}</h4>
                    <span className="font-mono text-xs text-stone-400">${item.platillo.precio.toFixed(2)} c/u</span>
                  </div>

                  {/* Quantity controls and subtotals */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-natural-sage rounded-lg overflow-hidden border border-natural-border">
                      <button
                        onClick={() => onUpdateCartItemQty(item.platillo.platillo_id, -1)}
                        className="p-1 px-2.5 hover:bg-natural-border/60 text-natural-green transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-sm font-mono font-bold text-natural-charcoal">{item.cantidad}</span>
                      <button
                        onClick={() => onUpdateCartItemQty(item.platillo.platillo_id, 1)}
                        className="p-1 px-2.5 hover:bg-natural-border/60 text-natural-green transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right min-w-[5rem]">
                      <span className="font-mono font-bold text-natural-charcoal text-sm">
                        ${(item.platillo.precio * item.cantidad).toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => onRemoveCartItem(item.platillo.platillo_id)}
                      className="text-[#7c7c6a] hover:text-red-500 p-1 rounded transition-colors"
                      title="Quitar"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Total Summary */}
              <div className="pt-4 border-t border-natural-border flex justify-between items-center mt-4">
                <span className="text-xs font-bold text-stone-450 uppercase tracking-widest">MIAU TOTAL:</span>
                <span className="font-serif font-bold text-natural-amber text-2xl">
                  ${cartSubtotal.toFixed(2)} <span className="text-xs font-sans text-stone-400 font-normal">MXN</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Payment Methods Selection Block */}
        <div className="bg-natural-cream rounded-2xl border border-natural-border p-6 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-natural-green text-base leading-snug">Selecciona Método de Pago</h3>
          <p className="text-[#7c7c6a] text-xs">Escoge el tipo de cobro requerido para esta transacción:</p>

          <div className="grid grid-cols-3 gap-3">
            {/* Efectivo */}
            <button
              onClick={() => setSelectedPayment('efectivo')}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                selectedPayment === 'efectivo'
                  ? 'border-natural-green bg-natural-sage text-natural-green shadow-xs ring-1 ring-natural-green font-bold'
                  : 'border-natural-border text-stone-500 hover:bg-natural-sage/30 hover:border-[#a3a391] bg-white'
              }`}
            >
              <Banknote className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">Efectivo</span>
            </button>

            {/* Tarjeta */}
            <button
              onClick={() => setSelectedPayment('tarjeta')}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                selectedPayment === 'tarjeta'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs ring-1 ring-indigo-500'
                  : 'border-natural-border text-stone-500 hover:bg-natural-sage/30 hover:border-[#a3a391] bg-white'
              }`}
            >
              <CreditCard className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">Tarjeta</span>
            </button>

            {/* Transferencia */}
            <button
              onClick={() => setSelectedPayment('transferencia')}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                selectedPayment === 'transferencia'
                  ? 'border-natural-amber bg-[#fcfbf5] text-natural-amber shadow-xs ring-1 ring-natural-amber font-bold'
                  : 'border-natural-border text-stone-500 hover:bg-natural-sage/30 hover:border-[#a3a391] bg-white'
              }`}
            >
              <Landmark className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">Transf.</span>
            </button>
          </div>

          {errorMsg && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 p-3 rounded-lg font-semibold">{errorMsg}</p>
          )}

          {/* Action buttons */}
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || isSubmitting}
            className="w-full bg-natural-green hover:bg-[#4d5339] disabled:opacity-50 text-white font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow transition-all active:scale-95 duration-100 cursor-pointer uppercase tracking-widest"
          >
            {isSubmitting ? (
              <span>Registrando venta en Google Sheets...</span>
            ) : (
              <>
                <Receipt className="w-4 h-4" />
                Registrar Venta & Generar Ticket
              </>
            )}
          </button>
        </div>

      </div>

      {/* RIGHT: SALES HISTORY (5 Cols) */}
      <div className="lg:col-span-5 space-y-6 text-natural-charcoal">
        <div className="bg-natural-cream rounded-2xl border border-natural-border p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-natural-border mb-4">
            <h3 className="font-serif font-bold text-natural-green text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-natural-green" />
              Historial de Ventas
            </h3>
            <span className="bg-natural-sage text-[#5c6344] text-[11px] px-2 py-0.5 rounded-full font-mono font-bold border border-natural-border">
              {pedidos.length} ventas
            </span>
          </div>

          {pedidos.length === 0 ? (
            <div className="text-center py-12 text-stone-400">
              <Receipt className="w-10 h-10 text-stone-300 mx-auto mb-2" />
              <p className="text-xs font-bold font-serif">No hay ventas registradas todavía.</p>
              <p className="text-[11px] text-[#7c7c6a] font-normal leading-relaxed mt-1">Las ventas cobrarán vida en esta sección con sus respectivos tickets.</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[35rem] pr-2">
              {/* Show most recent orders first */}
              {pedidos.slice().reverse().map((pedido) => {
                const dateString = new Date(pedido.fecha_hora).toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit'
                }) + " - " + new Date(pedido.fecha_hora).toLocaleDateString('es-MX', {
                  day: 'numeric',
                  month: 'short'
                });

                return (
                  <div
                    key={pedido.pedido_id}
                    onClick={() => handleShowTicket(pedido)}
                    className="p-3.5 bg-[#fbfaf6] border border-natural-border rounded-xl hover:bg-natural-sage/30 hover:border-natural-amber transition-all cursor-pointer flex justify-between items-center group shadow-2xs"
                    title="Ver ticket de esta venta"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-natural-green">{pedido.pedido_id}</span>
                        <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded font-semibold text-white ${
                          pedido.tipo_pago === 'efectivo' ? 'bg-natural-green' :
                          pedido.tipo_pago === 'tarjeta' ? 'bg-indigo-600' : 'bg-natural-amber'
                        }`}>
                          {pedido.tipo_pago}
                        </span>
                      </div>
                      <p className="text-[10px] text-stone-400 font-mono">Mesero: <strong className="text-stone-600 font-bold">{pedido.username_fk}</strong></p>
                      <p className="text-[10px] text-[#7c7c6a] flex items-center gap-1">
                        <Clock className="w-3 h-3 text-stone-400" />
                        {dateString}
                      </p>
                    </div>

                    <div className="text-right flex items-center gap-2">
                      <div>
                        <span className="font-mono font-black text-sm text-natural-charcoal block">${pedido.total.toFixed(2)}</span>
                        <span className="text-[9px] text-[#d97706] font-bold opacity-0 group-hover:opacity-100 transition-opacity">Ver Ticket</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
