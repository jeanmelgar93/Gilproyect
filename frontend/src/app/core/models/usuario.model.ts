export type Rol = 'guest' | 'user' | 'admin';

export interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  rol: Rol;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UsuarioForm {
  nombre: string;
  email: string;
  password?: string;
  rol?: Rol;
  activo?: boolean;
}
