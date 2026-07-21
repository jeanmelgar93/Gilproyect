import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'exito' | 'error' | 'info';

export interface ToastMensaje {
  id: number;
  tipo: ToastTipo;
  texto: string;
}

let contador = 0;

// Mensajes de confirmación / error visibles en toda la app (toasts autodesaparecen a los 4s).
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly mensajesSignal = signal<ToastMensaje[]>([]);
  readonly mensajes = this.mensajesSignal.asReadonly();

  exito(texto: string): void {
    this.mostrar('exito', texto);
  }

  error(texto: string): void {
    this.mostrar('error', texto);
  }

  info(texto: string): void {
    this.mostrar('info', texto);
  }

  cerrar(id: number): void {
    this.mensajesSignal.update((lista) => lista.filter((m) => m.id !== id));
  }

  private mostrar(tipo: ToastTipo, texto: string): void {
    const id = ++contador;
    this.mensajesSignal.update((lista) => [...lista, { id, tipo, texto }]);
    setTimeout(() => this.cerrar(id), 4000);
  }
}
