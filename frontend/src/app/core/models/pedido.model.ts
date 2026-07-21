import { Usuario } from './usuario.model';

export type EstadoPedido = 'Pendiente' | 'Pagado' | 'Enviado' | 'Entregado' | 'Cancelado';

export const ESTADOS_PEDIDO: EstadoPedido[] = ['Pendiente', 'Pagado', 'Enviado', 'Entregado', 'Cancelado'];

export interface ItemPedido {
  producto: string;
  nombre: string;
  cantidad: number;
  precio: number;
}

export interface Pedido {
  _id: string;
  usuario: Usuario | string;
  productos: ItemPedido[];
  total: number;
  estado: EstadoPedido;
  createdAt?: string;
  updatedAt?: string;
}
