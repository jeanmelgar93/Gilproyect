import { Producto } from './producto.model';

export interface ItemCarrito {
  producto: Producto | string;
  cantidad: number;
}

export interface Carrito {
  _id: string;
  usuario: string;
  productos: ItemCarrito[];
  createdAt?: string;
  updatedAt?: string;
}
