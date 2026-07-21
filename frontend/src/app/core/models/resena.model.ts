import { Usuario } from './usuario.model';
import { Producto } from './producto.model';

export interface Resena {
  _id: string;
  producto: Producto | string;
  usuario: Usuario | string;
  calificacion: number;
  comentario: string;
  fecha?: string;
  createdAt?: string;
  updatedAt?: string;
}
