/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Database, Key, TableProperties, ArrowRight, CornerDownRight } from 'lucide-react';
import { TaqueriaData } from '../types';

interface SchemaInspectorProps {
  data: TaqueriaData;
}

export default function SchemaInspector({ data }: SchemaInspectorProps) {
  const [activeTab, setActiveTab ] = useState<'diagramType' | 'usuariosData' | 'platillosData' | 'pedidosData' | 'detalleData'>('diagramType');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  return (
    <div className="bg-natural-cream rounded-2xl border border-natural-border shadow-xs overflow-hidden" id="schema-inspector-container">
      {/* Header */}
      <div className="bg-[#5c6344] p-6 text-[#fbfaf6] flex items-center justify-between border-b border-natural-border">
        <div className="flex items-center gap-3">
          <Database className="w-6 h-6 text-natural-amber" />
          <div>
            <h3 className="font-serif font-bold text-lg tracking-tight">Estructura Relacional & Google Sheets</h3>
            <p className="text-xs text-[#a3a391]">Esquema dinámico con relaciones de Llave Primaria (PK) y Llave Foránea (FK)</p>
          </div>
        </div>
        <span className="bg-white/10 text-white text-xs px-3 py-1 rounded-full font-mono font-bold border border-white/25">
          4 Tablas
        </span>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-natural-border bg-[#f1efe6] overflow-x-auto">
        <button
          onClick={() => setActiveTab('diagramType')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'diagramType'
              ? 'border-natural-green text-natural-green bg-natural-cream font-black'
              : 'border-transparent text-stone-500 hover:text-natural-green hover:bg-natural-sage/20'
          }`}
        >
          Relaciones (E-R)
        </button>
        <button
          onClick={() => setActiveTab('usuariosData')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'usuariosData'
              ? 'border-natural-green text-natural-green bg-natural-cream font-black'
              : 'border-transparent text-stone-500 hover:text-natural-green hover:bg-natural-sage/20'
          }`}
        >
          Usuarios ({data.usuarios.length})
        </button>
        <button
          onClick={() => setActiveTab('platillosData')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'platillosData'
              ? 'border-natural-green text-natural-green bg-natural-cream font-black'
              : 'border-transparent text-stone-500 hover:text-natural-green hover:bg-natural-sage/20'
          }`}
        >
          Platillos ({data.platillos.length})
        </button>
        <button
          onClick={() => setActiveTab('pedidosData')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'pedidosData'
              ? 'border-natural-green text-natural-green bg-natural-cream font-black'
              : 'border-transparent text-stone-500 hover:text-natural-green hover:bg-natural-sage/20'
          }`}
        >
          Pedidos ({data.pedidos.length})
        </button>
        <button
          onClick={() => setActiveTab('detalleData')}
          className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'detalleData'
              ? 'border-natural-green text-natural-green bg-natural-cream font-black'
              : 'border-transparent text-stone-500 hover:text-natural-green hover:bg-natural-sage/20'
          }`}
        >
          Detalle_Pedidos ({data.detallePedidos.length})
        </button>
      </div>

      <div className="p-6">
        {/* DIAGRAM PANEL */}
        {activeTab === 'diagramType' && (
          <div>
            <p className="text-sm text-stone-600 mb-6">
              Pasa el cursor sobre los conectores o llaves para ver las conexiones relacionales principales. Los datos se sincronizan directamente con las hojas individuales de tu Google Sheet.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
              {/* Table User Card */}
              <div
                className={`p-5 rounded-xl border-2 transition-all ${
                  hoveredKey === 'user' ? 'border-natural-green bg-natural-sage/30 scale-[1.01]' : 'border-natural-border bg-white'
                }`}
                onMouseEnter={() => setHoveredKey('user')}
                onMouseLeave={() => setHoveredKey(null)}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-natural-border">
                  <div className="flex items-center gap-2">
                    <TableProperties className="w-4 h-4 text-natural-green" />
                    <span className="font-serif font-bold text-natural-green text-sm">Usuarios</span>
                  </div>
                  <span className="text-xs bg-[#f1efe6] text-[#7c7c6a] px-2 py-0.5 rounded font-bold">Google Sheets: "Usuarios"</span>
                </div>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between bg-natural-sage/40 text-natural-green px-2 py-1.5 rounded border border-natural-border">
                    <span className="flex items-center gap-1 font-semibold">
                      <Key className="w-3 h-3 text-natural-amber shrink-0" />
                      username
                    </span>
                    <span className="text-[10px] uppercase font-bold text-natural-amber">PK (Text)</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>password_hash</span>
                    <span className="text-[10px] text-stone-400">text</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>role</span>
                    <span className="text-[10px] text-stone-400">"admin" | "mesero"</span>
                  </div>
                </div>
              </div>

              {/* Table Menu Card */}
              <div
                className={`p-5 rounded-xl border-2 transition-all ${
                  hoveredKey === 'platillo' ? 'border-natural-amber bg-[#fcfbf7] scale-[1.01]' : 'border-natural-border bg-white'
                }`}
                onMouseEnter={() => setHoveredKey('platillo')}
                onMouseLeave={() => setHoveredKey(null)}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-natural-border">
                  <div className="flex items-center gap-2">
                    <TableProperties className="w-4 h-4 text-natural-amber" />
                    <span className="font-serif font-bold text-natural-green text-sm">Platillos (Menú)</span>
                  </div>
                  <span className="text-xs bg-[#f1efe6] text-[#7c7c6a] px-2 py-0.5 rounded font-bold">Google Sheets: "Platillos"</span>
                </div>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between bg-natural-sage/40 text-natural-green px-2 py-1.5 rounded border border-natural-border">
                    <span className="flex items-center gap-1 font-semibold">
                      <Key className="w-3 h-3 text-natural-amber shrink-0" />
                      platillo_id
                    </span>
                    <span className="text-[10px] uppercase font-bold text-natural-amber">PK (Text)</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>nombre</span>
                    <span className="text-[10px] text-stone-400">text</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>descripcion</span>
                    <span className="text-[10px] text-stone-400">text</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>precio</span>
                    <span className="text-[10px] text-stone-400">number</span>
                  </div>
                </div>
              </div>

              {/* Table Order Card */}
              <div
                className={`p-5 rounded-xl border-2 transition-all ${
                  hoveredKey === 'user' || hoveredKey === 'pedido' ? 'border-indigo-650 bg-indigo-50/50 scale-[1.01]' : 'border-natural-border bg-white'
                }`}
                onMouseEnter={() => setHoveredKey('user')}
                onMouseLeave={() => setHoveredKey(null)}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-natural-border">
                  <div className="flex items-center gap-2">
                    <TableProperties className="w-4 h-4 text-indigo-600" />
                    <span className="font-serif font-bold text-indigo-700 text-sm">Pedidos (Ventas)</span>
                  </div>
                  <span className="text-xs bg-[#f1efe6] text-[#7c7c6a] px-2 py-0.5 rounded font-bold">Google Sheets: "Pedidos"</span>
                </div>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between bg-natural-sage/40 text-natural-green px-2 py-1.5 rounded border border-natural-border">
                    <span className="flex items-center gap-1 font-semibold">
                      <Key className="w-3 h-3 text-natural-amber shrink-0" />
                      pedido_id
                    </span>
                    <span className="text-[10px] uppercase font-bold text-natural-amber">PK (Text)</span>
                  </div>
                  <div className={`flex items-center justify-between px-2 py-1.5 rounded transition-colors ${hoveredKey === 'user' ? 'bg-natural-sage border border-natural-border text-natural-green font-semibold' : 'bg-stone-50 text-stone-600'}`}>
                    <span className="flex items-center gap-1">
                      <CornerDownRight className="w-3 h-3 text-natural-green shrink-0" />
                      username_fk
                    </span>
                    <span className="text-[10px] uppercase font-bold text-natural-green">FK → Usuarios</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>fecha_hora</span>
                    <span className="text-[10px] text-stone-400">datetime</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>tipo_pago</span>
                    <span className="text-[10px] text-stone-400">"efectivo" | "tarjeta" | "transferencia"</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between font-bold">
                    <span>total</span>
                    <span className="text-[10px] text-stone-400">number</span>
                  </div>
                </div>
              </div>

              {/* Table Order Details Card */}
              <div
                className={`p-5 rounded-xl border-2 transition-all ${
                  hoveredKey === 'pedido' || hoveredKey === 'platillo' ? 'border-[#5c6344] bg-natural-sage/15 scale-[1.01]' : 'border-natural-border bg-white'
                }`}
                onMouseEnter={() => setHoveredKey('platillo')}
                onMouseLeave={() => setHoveredKey(null)}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-natural-border">
                  <div className="flex items-center gap-2">
                    <TableProperties className="w-4 h-4 text-[#5c6344]" />
                    <span className="font-serif font-bold text-natural-green text-sm">Detalle_Pedidos</span>
                  </div>
                  <span className="text-xs bg-[#f1efe6] text-[#7c7c6a] px-2 py-0.5 rounded font-bold">Google Sheets: "Detalle_Pedidos"</span>
                </div>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between bg-natural-sage/40 text-natural-green px-2 py-1.5 rounded border border-natural-border">
                    <span className="flex items-center gap-1 font-semibold">
                      <Key className="w-3 h-3 text-natural-amber shrink-0" />
                      detalle_id
                    </span>
                    <span className="text-[10px] uppercase font-bold text-natural-amber">PK (Text)</span>
                  </div>

                  <div className="flex items-center justify-between px-2 py-1.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-950 font-medium font-bold">
                    <span className="flex items-center gap-1">
                      <CornerDownRight className="w-3 h-3 text-indigo-500 shrink-0" />
                      pedido_id_fk
                    </span>
                    <span className="text-[10px] uppercase font-bold text-indigo-600">FK → Pedidos</span>
                  </div>

                  <div className={`flex items-center justify-between px-2 py-1.5 rounded transition-colors ${hoveredKey === 'platillo' ? 'bg-[#fcfcf0] border border-natural-amber text-natural-amber font-semibold' : 'bg-stone-50 text-stone-600 font-bold'}`}>
                    <span className="flex items-center gap-1">
                      <CornerDownRight className="w-3 h-3 text-natural-amber shrink-0" />
                      platillo_id_fk
                    </span>
                    <span className="text-[10px] uppercase font-bold text-[#b45309]">FK → Platillos</span>
                  </div>

                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>cantidad</span>
                    <span className="text-[10px] text-stone-400">number</span>
                  </div>
                  <div className="px-2 py-1 text-stone-600 flex justify-between">
                    <span>subtotal</span>
                    <span className="text-[10px] text-stone-400">number</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Explanatory arrows representation */}
            <div className="mt-6 p-4 rounded-xl bg-white border border-natural-border text-xs text-stone-600 space-y-2 shadow-2xs">
              <div className="flex items-center gap-2">
                <span className="inline-block w-4 h-2 bg-natural-green rounded"></span>
                <span><strong>Relación de Empleados</strong>: Un <code>Pedido</code> registra qué mesero o administrador cobró la venta mediante la llave foránea <code>username_fk</code> que apunta a <code>Usuarios.username</code>.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-4 h-2 bg-indigo-600 rounded"></span>
                <span><strong>Relación pedido-detalle</strong>: Un único <code>Pedido</code> se desglosa en varios renglones en <code>Detalle_Pedidos</code> usando <code>pedido_id_fk</code>.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-4 h-2 bg-natural-amber rounded"></span>
                <span><strong>Relación platillo-detalle</strong>: Cada renglón de detalle conoce qué taco se vendió mediante <code>platillo_id_fk</code> que apunta a <code>Platillos.platillo_id</code>.</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB RAW DATA: USUARIOS */}
        {activeTab === 'usuariosData' && (
          <div className="overflow-x-auto relative">
            <table className="w-full text-left text-sm text-[#5c6344]">
              <thead className="text-xs uppercase bg-[#f1efe6] text-natural-green border-b border-natural-border">
                <tr>
                  <th className="px-4 py-3 font-mono font-bold text-natural-amber">★ username (PK)</th>
                  <th className="px-4 py-3 font-mono">password_hash</th>
                  <th className="px-4 py-3 font-mono">role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-natural-border bg-white text-stone-800">
                {data.usuarios.map((usr) => (
                  <tr key={usr.username} className="hover:bg-[#fbf9f4] transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-natural-green">{usr.username}</td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-500">{usr.password_hash}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase border ${usr.role === 'admin' ? 'bg-natural-sage/50 text-[#5c6344] border-[#a3a391]' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}`}>
                        {usr.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB RAW DATA: PLATILLOS */}
        {activeTab === 'platillosData' && (
          <div className="overflow-x-auto relative">
            <table className="w-full text-left text-sm text-[#5c6344]">
              <thead className="text-xs uppercase bg-[#f1efe6] text-natural-green border-b border-natural-border">
                <tr>
                  <th className="px-4 py-3 font-mono font-bold text-natural-amber">★ platillo_id (PK)</th>
                  <th className="px-4 py-3 font-semibold font-serif">nombre</th>
                  <th className="px-4 py-3 font-serif">descripcion</th>
                  <th className="px-4 py-3 font-mono text-right">precio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-natural-border bg-white text-stone-800">
                {data.platillos.map((p) => (
                  <tr key={p.platillo_id} className="hover:bg-[#fbf9f4] transition-colors">
                    <td className="px-4 py-3 font-mono text-natural-amber font-medium">{p.platillo_id}</td>
                    <td className="px-4 py-3 font-serif font-bold text-natural-green">{p.nombre}</td>
                    <td className="px-4 py-3 text-stone-500 text-xs max-w-xs truncate">{p.descripcion}</td>
                    <td className="px-4 py-3 font-mono font-bold text-natural-charcoal text-right">${p.precio.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB RAW DATA: PEDIDOS */}
        {activeTab === 'pedidosData' && (
          <div className="overflow-x-auto relative">
            {data.pedidos.length === 0 ? (
              <p className="text-center text-sm text-stone-400 py-6">No hay pedidos registrados en la hoja de cálculo todavía.</p>
            ) : (
              <table className="w-full text-left text-sm text-[#5c6344]">
                <thead className="text-xs uppercase bg-[#f1efe6] text-natural-green border-b border-natural-border font-serif">
                  <tr>
                    <th className="px-4 py-3 font-mono font-bold text-natural-amber">★ pedido_id (PK)</th>
                    <th className="px-4 py-3 font-mono text-natural-green">☞ username_fk (FK)</th>
                    <th className="px-4 py-3">fecha_hora</th>
                    <th className="px-4 py-3 font-semibold">tipo_pago</th>
                    <th className="px-4 py-3 font-mono text-right">total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-natural-border bg-white text-stone-800">
                  {data.pedidos.map((o) => (
                    <tr key={o.pedido_id} className="hover:bg-[#fbf9f4] transition-colors">
                      <td className="px-4 py-3 font-mono text-natural-green font-medium">{o.pedido_id}</td>
                      <td className="px-4 py-3 font-mono text-[#5c6344] font-bold">{o.username_fk}</td>
                      <td className="px-4 py-3 text-xs text-stone-500">{o.fecha_hora}</td>
                      <td className="px-4 py-3">
                        <span className="capitalize text-stone-700 font-bold text-xs bg-natural-sage/40 border border-natural-border px-2 py-0.5 rounded">
                          {o.tipo_pago}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-natural-green text-right">${o.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB RAW DATA: DETALLE PEDIDOS */}
        {activeTab === 'detalleData' && (
          <div className="overflow-x-auto relative">
            {data.detallePedidos.length === 0 ? (
              <p className="text-center text-sm text-stone-400 py-6">No hay renglones de detalles registrados todavía.</p>
            ) : (
              <table className="w-full text-left text-sm text-[#5c6344]">
                <thead className="text-xs uppercase bg-[#f1efe6] text-natural-green border-b border-natural-border font-serif">
                  <tr>
                    <th className="px-4 py-3 font-mono font-bold text-natural-amber">★ detalle_id (PK)</th>
                    <th className="px-4 py-3 font-mono text-indigo-600">☞ pedido_id_fk (FK)</th>
                    <th className="px-4 py-3 font-mono text-[#7c7c6a]">☞ platillo_id_fk (FK)</th>
                    <th className="px-4 py-3 text-center">cantidad</th>
                    <th className="px-4 py-3 font-mono text-right">subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-natural-border bg-white text-stone-800">
                  {data.detallePedidos.map((d) => (
                    <tr key={d.detalle_id} className="hover:bg-[#fbf9f4] transition-colors">
                      <td className="px-4 py-3 font-mono text-natural-green font-medium">{d.detalle_id}</td>
                      <td className="px-4 py-3 font-mono text-indigo-700">{d.pedido_id_fk}</td>
                      <td className="px-4 py-3 font-mono text-[#7c7c6a]">{d.platillo_id_fk}</td>
                      <td className="px-4 py-3 text-center font-bold text-natural-green">{d.cantidad}</td>
                      <td className="px-4 py-3 font-mono text-stone-950 font-semibold text-right">${d.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
