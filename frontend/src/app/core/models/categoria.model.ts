export interface Categoria {
  _id: string;
  nombre: string;
  descripcion?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriaForm {
  nombre: string;
  descripcion?: string;
}
