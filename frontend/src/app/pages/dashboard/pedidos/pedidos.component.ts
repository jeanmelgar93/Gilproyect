import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../../core/services/pedido.service';
import { PagoService } from '../../../core/services/pago.service';
import { AuthService } from '../../../core/services/auth.service';
import { EstadoPedido, ESTADOS_PEDIDO, Pedido } from '../../../core/models/pedido.model';
import { MetodoPago, METODOS_PAGO } from '../../../core/models/pago.model';
import { Usuario } from '../../../core/models/usuario.model';
import { ToastService } from '../../../shared/services/toast.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { mensajeDeError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [DecimalPipe, DatePipe, FormsModule],
  templateUrl: './pedidos.component.html',
})
export class PedidosComponent implements OnInit {
  private readonly pedidoService = inject(PedidoService);
  private readonly pagoService = inject(PagoService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly estados = ESTADOS_PEDIDO;
  protected readonly metodos = METODOS_PAGO;

  protected readonly pedidos = signal<Pedido[]>([]);
  protected readonly cargando = signal(false);
  protected readonly modalPagoAbierto = signal(false);
  protected readonly pedidoAPagar = signal<Pedido | null>(null);
  protected readonly metodoSeleccionado = signal<MetodoPago>('tarjeta');
  protected readonly pagando = signal(false);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.pedidoService.listar().subscribe({
      next: (res) => {
        this.pedidos.set(res.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudieron cargar los pedidos'));
      },
    });
  }

  nombreCliente(pedido: Pedido): string {
    const usuario = pedido.usuario as Usuario;
    return typeof usuario === 'object' ? usuario?.nombre : '—';
  }

  cambiarEstado(pedido: Pedido, estado: EstadoPedido): void {
    this.pedidoService.actualizarEstado(pedido._id, estado).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo actualizar el pedido')),
    });
  }

  async eliminar(pedido: Pedido): Promise<void> {
    const confirmado = await this.confirm.pedir('¿Eliminar este pedido? Esta acción no se puede deshacer.');
    if (!confirmado) return;

    this.pedidoService.eliminar(pedido._id).subscribe({
      next: (res) => {
        this.toast.exito(res.mensaje);
        this.cargar();
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo eliminar el pedido')),
    });
  }

  abrirPago(pedido: Pedido): void {
    this.pedidoAPagar.set(pedido);
    this.metodoSeleccionado.set('tarjeta');
    this.modalPagoAbierto.set(true);
  }

  cerrarPago(): void {
    this.modalPagoAbierto.set(false);
  }

  confirmarPago(): void {
    const pedido = this.pedidoAPagar();
    if (!pedido) return;

    this.pagando.set(true);
    this.pagoService.registrarPago(pedido._id, this.metodoSeleccionado()).subscribe({
      next: (res) => {
        this.pagando.set(false);
        this.toast.exito(res.mensaje);
        this.modalPagoAbierto.set(false);
        this.cargar();
      },
      error: (err) => {
        this.pagando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo registrar el pago'));
      },
    });
  }
}
