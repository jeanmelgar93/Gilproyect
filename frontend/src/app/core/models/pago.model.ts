import { Pedido } from './pedido.model';

export type MetodoPago = 'tarjeta' | 'transferencia' | 'efectivo';
export type EstadoPago = 'Pendiente' | 'Completado' | 'Rechazado';

export const METODOS_PAGO: MetodoPago[] = ['tarjeta', 'transferencia', 'efectivo'];
export const ESTADOS_PAGO: EstadoPago[] = ['Pendiente', 'Completado', 'Rechazado'];

export interface Pago {
  _id: string;
  pedido: Pedido | string;
  metodo: MetodoPago;
  monto: number;
  estado: EstadoPago;
  createdAt?: string;
  updatedAt?: string;
}
