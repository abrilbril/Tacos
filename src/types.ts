/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Primary & Foreign Key structure matching the relational model requested

export interface Usuario {
  username: string; // Primary Key
  password_hash: string; // Encrypted or plain password in sheet
  role: 'admin' | 'mesero';
}

export interface Platillo {
  platillo_id: string; // Primary Key
  nombre: string;
  descripcion: string;
  precio: number;
}

export type TipoPago = 'efectivo' | 'tarjeta' | 'transferencia';

export interface Pedido {
  pedido_id: string; // Primary Key
  username_fk: string; // Foreign Key pointing to Usuario.username
  fecha_hora: string;
  tipo_pago: TipoPago;
  total: number;
}

export interface DetallePedido {
  detalle_id: string; // Primary Key
  pedido_id_fk: string; // Foreign Key pointing to Pedido.pedido_id
  platillo_id_fk: string; // Foreign Key pointing to Platillo.platillo_id
  cantidad: number;
  subtotal: number;
}

// Memory structure holding synced client data
export interface TaqueriaData {
  usuarios: Usuario[];
  platillos: Platillo[];
  pedidos: Pedido[];
  detallePedidos: DetallePedido[];
}
