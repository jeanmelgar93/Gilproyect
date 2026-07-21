import { Injectable, signal } from '@angular/core';

interface ConfirmState {
  visible: boolean;
  titulo: string;
  mensaje: string;
  resolver: ((valor: boolean) => void) | null;
}

// Diálogo de confirmación reutilizable (p. ej. antes de eliminar un registro).
// Uso: const confirmado = await this.confirmService.pedir('¿Eliminar este producto?');
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly estadoSignal = signal<ConfirmState>({
    visible: false,
    titulo: 'Confirmar acción',
    mensaje: '',
    resolver: null,
  });

  readonly estado = this.estadoSignal.asReadonly();

  pedir(mensaje: string, titulo = 'Confirmar acción'): Promise<boolean> {
    return new Promise((resolve) => {
      this.estadoSignal.set({ visible: true, titulo, mensaje, resolver: resolve });
    });
  }

  responder(valor: boolean): void {
    this.estadoSignal().resolver?.(valor);
    this.estadoSignal.update((s) => ({ ...s, visible: false, resolver: null }));
  }
}
