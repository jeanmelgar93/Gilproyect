import { Categoria } from './categoria.model';

export interface Producto {
  _id: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria: Categoria | string;
  imagen?: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductoForm {
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria: string;
  imagen?: string;
  activo?: boolean;
}
