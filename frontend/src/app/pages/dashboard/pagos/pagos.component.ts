import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PagoService } from '../../../core/services/pago.service';
import { AuthService } from '../../../core/services/auth.service';
import { EstadoPago, ESTADOS_PAGO, Pago } from '../../../core/models/pago.model';
import { Pedido } from '../../../core/models/pedido.model';
import { ToastService } from '../../../shared/services/toast.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { mensajeDeError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [DecimalPipe, DatePipe, FormsModule],
  templateUrl: './pagos.component.html',
})
export class PagosComponent implements OnInit {
  private readonly pagoService = inject(PagoService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly estados = ESTADOS_PAGO;
  protected readonly pagos = signal<Pago[]>([]);
  protected readonly cargando = signal(false);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.pagoService.listar().subscribe({
      next: (res) => {
        this.pagos.set(res.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudieron cargar los pagos'));
      },
    });
  }

  idPedido(pago: Pago): string {
    const pedido = pago.pedido as Pedido;
    return typeof pedido === 'object' ? pedido._id.slice(-6).toUpperCase() : '—';
  }

  cambiarEstado(pago: Pago, estado: EstadoPago): void {
    this.pagoService.actualizarEstado(pago._id, estado).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo actualizar el pago')),
    });
  }

  async eliminar(pago: Pago): Promise<void> {
    const confirmado = await this.confirm.pedir('¿Eliminar este registro de pago?');
    if (!confirmado) return;

    this.pagoService.eliminar(pago._id).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo eliminar el pago')),
    });
  }
}
