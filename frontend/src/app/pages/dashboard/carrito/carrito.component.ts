import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CarritoService } from '../../../core/services/carrito.service';
import { PedidoService } from '../../../core/services/pedido.service';
import { Carrito, ItemCarrito } from '../../../core/models/carrito.model';
import { Producto } from '../../../core/models/producto.model';
import { ToastService } from '../../../shared/services/toast.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { mensajeDeError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  templateUrl: './carrito.component.html',
})
export class CarritoComponent implements OnInit {
  private readonly carritoService = inject(CarritoService);
  private readonly pedidoService = inject(PedidoService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  protected readonly carrito = signal<Carrito | null>(null);
  protected readonly cargando = signal(true);
  protected readonly confirmando = signal(false);

  protected readonly total = computed(() => {
    const items = this.carrito()?.productos ?? [];
    return items.reduce((acc, item) => acc + this.precio(item) * item.cantidad, 0);
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.carritoService.obtener().subscribe({
      next: (res) => {
        this.carrito.set(res.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo cargar el carrito'));
      },
    });
  }

  producto(item: ItemCarrito): Producto {
    return item.producto as Producto;
  }

  precio(item: ItemCarrito): number {
    return this.producto(item)?.precio ?? 0;
  }

  cambiarCantidad(item: ItemCarrito, cantidad: number): void {
    if (cantidad < 1) return;
    const id = this.producto(item)._id;

    this.carritoService.actualizarCantidad(id, cantidad).subscribe({
      next: (res) => this.carrito.set(res.data),
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo actualizar la cantidad')),
    });
  }

  quitar(item: ItemCarrito): void {
    const id = this.producto(item)._id;
    this.carritoService.quitar(id).subscribe({
      next: (res) => {
        this.carrito.set(res.data);
        this.toast.info('Producto quitado del carrito');
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo quitar el producto')),
    });
  }

  async vaciar(): Promise<void> {
    const confirmado = await this.confirm.pedir('¿Vaciar todo el carrito?');
    if (!confirmado) return;

    this.carritoService.vaciar().subscribe({
      next: (res) => {
        this.carrito.set(res.data);
        this.toast.info('Carrito vaciado');
      },
      error: (err) => this.toast.error(mensajeDeError(err, 'No se pudo vaciar el carrito')),
    });
  }

  async confirmarCompra(): Promise<void> {
    const confirmado = await this.confirm.pedir('¿Confirmar la compra de estos productos?', 'Confirmar compra');
    if (!confirmado) return;

    this.confirmando.set(true);
    this.pedidoService.confirmarCompra().subscribe({
      next: (res) => {
        this.confirmando.set(false);
        this.toast.exito(res.mensaje);
        this.router.navigate(['/dashboard/pedidos']);
      },
      error: (err) => {
        this.confirmando.set(false);
        this.toast.error(mensajeDeError(err, 'No se pudo confirmar la compra'));
        this.cargar();
      },
    });
  }
}
