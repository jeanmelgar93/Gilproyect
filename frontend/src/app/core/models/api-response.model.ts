// Formato de respuesta estándar de la API ShopSmart: { ok, mensaje, data }
export interface ApiResponse<T> {
  ok: boolean;
  mensaje: string;
  data: T;
}
