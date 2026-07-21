import { HttpErrorResponse } from '@angular/common/http';

// Extrae el mensaje legible de un error HTTP. El backend siempre responde
// { ok: false, mensaje, data } incluso en los códigos de error (400/401/403/404/500).
export function mensajeDeError(err: unknown, fallback = 'Ocurrió un error inesperado'): string {
  if (err instanceof HttpErrorResponse) {
    return err.error?.mensaje || err.message || fallback;
  }
  return fallback;
}
