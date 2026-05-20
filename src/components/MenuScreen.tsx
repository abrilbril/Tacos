/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Edit2, Trash2, ShoppingCart, Info, Search, DollarSign, TextQuote, X } from 'lucide-react';
import { Platillo } from '../types';

interface MenuScreenProps {
  platillos: Platillo[];
  role: 'admin' | 'mesero';
  onAddPlatillo: (nombre: string, descripcion: string, precio: number) => Promise<void>;
  onEditPlatillo: (platillo_id: string, nombre: string, descripcion: string, precio: number) => Promise<void>;
  onDeletePlatillo: (platillo_id: string) => Promise<void>;
  onAddToCart: (platillo: Platillo) => void;
}

export default function MenuScreen({
  platillos,
  role,
  onAddPlatillo,
  onEditPlatillo,
  onDeletePlatillo,
  onAddToCart,
}: MenuScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // States of the modali / form editors
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlatillo, setEditingPlatillo] = useState<Platillo | null>(null);
  const [formNombre, setFormNombre] = useState('');
  const [formDescripcion, setFormDescripcion] = useState('');
  const [formPrecio, setFormPrecio] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const filteredPlatillos = platillos.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddForm = () => {
    setEditingPlatillo(null);
    setFormNombre('');
    setFormDescripcion('');
    setFormPrecio('');
    setErrorMsg('');
    setIsFormOpen(true);
  };

  const openEditForm = (platillo: Platillo) => {
    setEditingPlatillo(platillo);
    setFormNombre(platillo.nombre);
    setFormDescripcion(platillo.descripcion);
    setFormPrecio(platillo.precio.toString());
    setErrorMsg('');
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNombre.trim()) {
      setErrorMsg('El nombre es requerido.');
      return;
    }
    const priceNum = parseFloat(formPrecio);
    if (isNaN(priceNum) || priceNum <= 0) {
      setErrorMsg('El precio debe ser un número válido mayor a 0.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      if (editingPlatillo) {
        await onEditPlatillo(editingPlatillo.platillo_id, formNombre.trim(), formDescripcion.trim(), priceNum);
      } else {
        await onAddPlatillo(formNombre.trim(), formDescripcion.trim(), priceNum);
      }
      setIsFormOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar la información.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (platillo_id: string, nombre: string) => {
    const confirmation = window.confirm(`¿Estás seguro de que deseas eliminar "${nombre}" del menú? Esta acción se sincronizará con Google Sheets.`);
    if (!confirmation) return;

    try {
      await onDeletePlatillo(platillo_id);
    } catch (err: any) {
      alert(`Error al eliminar platillo del menú: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6" id="menu-screen-component">
      
      {/* Search and Commands Ribbon */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6a]" />
          <input
            type="text"
            placeholder="Buscar tacos, pastor, bistec, descripciones..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-natural-cream border border-natural-border pl-11 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-natural-green/20 focus:border-natural-green shadow-xs transition-all text-natural-charcoal"
          />
        </div>

        {role === 'admin' && (
          <button
            onClick={openAddForm}
            className="w-full sm:w-auto bg-natural-green hover:bg-[#4d5339] text-white font-medium py-2.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 shadow transition-all active:scale-95 duration-100 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Agregar Taco al Menú
          </button>
        )}
      </div>

      {/* Grid of Taco Platillos */}
      {filteredPlatillos.length === 0 ? (
        <div className="bg-natural-sage/50 border border-dashed border-natural-border text-center py-12 px-6 rounded-2xl">
          <Info className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h3 className="text-natural-charcoal font-bold mb-1 font-serif">No se encontraron tacos</h3>
          <p className="text-[#7c7c6a] text-sm">Prueba buscando con palabras clave como "Pastor", "Carnitas" o "Bistec".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlatillos.map((p) => (
            <div 
              key={p.platillo_id} 
              className="bg-natural-cream rounded-2xl border border-natural-border p-6 flex flex-col justify-between shadow-xs hover:border-natural-amber transition-all group relative overflow-hidden"
              id={`taco-card-${p.platillo_id}`}
            >
              {/* Subtle visual tag */}
              <div className="absolute top-0 right-0 w-12 h-12 bg-natural-sage rounded-bl-3xl flex items-center justify-center font-mono font-bold text-xs text-natural-amber group-hover:bg-natural-border/30 transition-colors">
                🌮
              </div>

              <div className="space-y-2 pr-6">
                <span className="font-mono text-[10px] text-stone-400 tracking-wider">ID: {p.platillo_id}</span>
                <h4 className="font-serif font-bold text-natural-green text-lg leading-snug">{p.nombre}</h4>
                <p className="text-[#7c7c6a] text-xs leading-relaxed min-h-[3rem]">
                  {p.descripcion}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-natural-border flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-450 uppercase tracking-widest block font-bold">Precio</span>
                  <span className="font-mono font-black text-natural-amber text-lg">
                    ${p.precio.toFixed(2)} <span className="text-[10.5px] font-normal text-stone-400">MXN</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Waiter Add to Cart */}
                  <button
                    onClick={() => onAddToCart(p)}
                    className="bg-natural-sage hover:bg-natural-border/60 text-natural-green font-bold text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer group/btn"
                    title="Añadir a la orden actual"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-natural-amber group-hover/btn:scale-110 transition-transform" />
                    + Orden
                  </button>

                  {/* Admin Tools If Role Is Admin */}
                  {role === 'admin' && (
                    <>
                      <button
                        onClick={() => openEditForm(p)}
                        className="p-2 border border-natural-border rounded-lg text-stone-500 hover:text-natural-green hover:bg-natural-sage transition-colors"
                        title="Editar taco"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.platillo_id, p.nombre)}
                        className="p-2 border border-red-100 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                        title="Eliminar taco del menú"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL POPUP FORM (ADD / EDIT TACO) */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-natural-cream rounded-2xl w-full max-w-md overflow-hidden shadow-xl border border-natural-border animate-in fade-in zoom-in-95 duration-150 text-natural-charcoal">
            <div className="bg-natural-sage px-6 py-4 border-b border-natural-border flex items-center justify-between">
              <h3 className="font-serif font-bold text-natural-green text-base">
                {editingPlatillo ? `Editar Taco: ${editingPlatillo.nombre}` : 'Agregar Nuevo Taco al Menú'}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="text-stone-400 hover:text-stone-600 p-1 rounded-full hover:bg-stone-205 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-natural-green uppercase tracking-wider block">Nombre del Taco</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Taco de Suadero Extra Jugoso"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  className="w-full bg-[#f8f7f2] border border-natural-border px-3.5 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-natural-green/20 focus:border-natural-green text-natural-charcoal"
                />
              </div>

              {/* Price */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-natural-green uppercase tracking-wider block">Precio Individual (MXN)</label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7c7c6a]" />
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Ej: 24.50"
                    value={formPrecio}
                    onChange={(e) => setFormPrecio(e.target.value)}
                    className="w-full bg-[#f8f7f2] border border-natural-border pl-8 pr-3.5 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-natural-green/20 focus:border-natural-green text-natural-charcoal font-mono"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-natural-green uppercase tracking-wider block">Descripción y Salsa Recomendada</label>
                <div className="relative">
                  <TextQuote className="w-4 h-4 absolute left-3.5 top-3.5 text-[#7c7c6a]" />
                  <textarea
                    rows={3}
                    placeholder="Describe los ingredientes, la tortilla utilizada, y la salsa con la que se sirve..."
                    value={formDescripcion}
                    onChange={(e) => setFormDescripcion(e.target.value)}
                    className="w-full bg-[#f8f7f2] border border-natural-border pl-10 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-natural-green/20 focus:border-natural-green text-natural-charcoal"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs text-red-600 font-bold bg-red-50 border border-red-100 p-2.5 rounded-lg">
                  {errorMsg}
                </p>
              )}

              {/* Dialog Actions */}
              <div className="pt-3 border-t border-natural-border flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 bg-white hover:bg-natural-sage border border-natural-border text-stone-705 font-bold py-2 px-4 rounded-xl text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-natural-green hover:bg-[#4d5339] disabled:opacity-50 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow transition-all"
                >
                  {isSubmitting ? 'Guardando en Sheets...' : (editingPlatillo ? 'Actualizar Taco' : 'Guardar Taco')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
